import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Flame,
  ListChecks,
  MessageCircle,
  Pencil,
  PlayCircle,
  Target,
} from 'lucide-react';
import { TopicCheckModal } from '../components/TopicCheckModal';
import { TopicTestModal } from '../components/TopicTestModal';
import { EmptyState, SubjectChip } from '../components/ui';
import { BANK_BY_TOPIC, TOPIC_TEST_LENGTH, subjectQuestionCount } from '../data/questions';
import { SUBJECTS } from '../data/subjects';
import { getTopicVideo, youtubeEmbedUrl } from '../data/videos';
import { activeDaysFromState, todayMission, weekActivity } from '../lib/stats';
import { calcStreak, dayKey, humanDay, parseDayKey } from '../lib/date';
import { useApp } from '../store/AppStore';
import type { LearningLog, SubjectId } from '../types';

const CONFIDENCE = [
  { id: 'shaky', label: 'Still shaky', color: '#ff9a8f' },
  { id: 'okay', label: 'Getting there', color: '#ffd34e' },
  { id: 'solid', label: 'I have got this', color: '#7fdb8f' },
] as const;

const CONFIDENCE_LABEL: Record<LearningLog['confidence'], string> = {
  shaky: 'Feeling: still shaky',
  okay: 'Feeling: getting there',
  solid: 'Feeling: I have got this',
};

const PLACEHOLDERS: Record<SubjectId, string> = {
  english: "I learned that 'neither...nor' takes the verb that agrees with the nearer subject.",
  mathematics: 'I learned how to find the LCM of two numbers using prime factors.',
  physics: 'I learned that parallel resistors always give a smaller total resistance than the smallest one.',
  chemistry: 'I learned how to calculate the number of moles from mass and molar mass.',
  biology: 'I learned how oxygen moves from the alveoli into the blood.',
  economics: 'I learned the difference between a movement along a demand curve and a shift of the curve.',
  government: 'I learned the difference between exclusive, concurrent and residual legislative lists.',
  literature: 'I learned to tell a simile from a metaphor using the words like and as.',
};

export function Learn() {
  const { state, addLearningLog } = useApp();
  const profile = state.profile!;
  const [searchParams, setSearchParams] = useSearchParams();
  const today = dayKey();

  const paramSubject = searchParams.get('subject') as SubjectId | null;
  const startSubject =
    paramSubject && profile.subjects.includes(paramSubject) ? paramSubject : profile.subjects[0];

  const [subject, setSubject] = useState<SubjectId>(startSubject);
  const [topic, setTopic] = useState<string>(SUBJECTS[startSubject].topics[0]);
  const [learned, setLearned] = useState('');
  const [confidence, setConfidence] = useState<LearningLog['confidence']>('okay');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [activeLog, setActiveLog] = useState<LearningLog | null>(null);
  const [testTopic, setTestTopic] = useState<string | null>(null);
  const autoOpenedRef = useRef(false);

  // If the profile subjects change while this page is open, keep the form valid.
  useEffect(() => {
    if (!profile.subjects.includes(subject)) {
      const next = profile.subjects[0];
      setSubject(next);
      setTopic(SUBJECTS[next].topics[0]);
    }
  }, [profile.subjects, subject]);

  // Open a topic check from a deep link such as /learn?check=<logId>.
  useEffect(() => {
    if (autoOpenedRef.current) return;
    const checkId = searchParams.get('check');
    if (!checkId) return;
    autoOpenedRef.current = true;
    const log = state.learningLogs.find((item) => item.id === checkId && item.date === today);
    if (log && !state.topicAttempts.some((attempt) => attempt.logId === log.id)) {
      setActiveLog(log);
    }
    const next = new URLSearchParams(searchParams);
    next.delete('check');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams, state.learningLogs, state.topicAttempts, today]);

  const mission = useMemo(() => todayMission(state), [state]);
  const streak = useMemo(() => calcStreak(activeDaysFromState(state)), [state]);
  const week = useMemo(() => weekActivity(state, 7), [state]);

  const logsToday = [...state.learningLogs].filter((log) => log.date === today).reverse();
  const journal = [...state.learningLogs].reverse().slice(0, 16);
  const meta = SUBJECTS[subject];
  const topicQuestionCount = BANK_BY_TOPIC.get(`${subject}::${topic}`)?.length ?? 0;
  const topicTestSize = Math.min(topicQuestionCount, TOPIC_TEST_LENGTH);
  const embedUrl = youtubeEmbedUrl(getTopicVideo(subject, topic));

  const attemptForLog = (logId: string) => state.topicAttempts.find((attempt) => attempt.logId === logId);

  const chooseSubject = (id: SubjectId) => {
    setSubject(id);
    setTopic(SUBJECTS[id].topics[0]);
    setError('');
  };

  const scrollToTutorial = () => {
    document.getElementById('learn-tutorial')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => document.getElementById('learn-topic')?.focus(), 350);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const text = learned.trim();
    if (text.length < 10) {
      setError('Tell us at least 10 characters about what you learned.');
      return;
    }
    if (!SUBJECTS[subject].topics.includes(topic)) {
      setError('Choose a topic from the list.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const log = await addLearningLog({ subject, topic, learned: text, confidence });
      setLearned('');
      setConfidence('okay');
      setActiveLog(log);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not save your note. Try again.');
    } finally {
      setSaving(false);
    }
  };

  const missionDone = (mission.logDone ? 1 : 0) + (mission.checkDone ? 1 : 0);

  return (
    <div className="page learn-page">
      <header className="page-header">
        <div>
          <span className="eyebrow">Daily streak</span>
          <h1>My Learning</h1>
          <p>Watch a tutorial, test yourself, then explain what you learned to Mimi in your own words.</p>
        </div>
      </header>

      <div className={`day-banner ${mission.complete ? 'is-complete' : ''}`}>
        <span className="day-banner-icon">
          {mission.complete ? <CheckCircle2 size={26} /> : mission.logDone ? <Target size={26} /> : <Pencil size={24} />}
        </span>
        <div className="day-banner-text">
          <strong>
            {mission.complete
              ? "Today's mission is complete!"
              : mission.logDone
                ? 'Halfway there. Take your topic check.'
                : 'Today starts with one thing you learned.'}
          </strong>
          <p>
            {mission.complete
              ? 'Your streak is safe for today. Keep the note as a memory hook for later revision.'
              : mission.logDone
                ? 'Your log is saved. Finish the 5-question check and today counts.'
                : 'A day counts toward your streak when you log learning and complete its topic check.'}
          </p>
        </div>
        <span className={`progress-pill ${missionDone === 2 ? 'is-complete' : ''}`}>{missionDone}/2</span>
      </div>

      {subject === 'english' ? (
        <section className="card recommended-text-card">
          <div className="section-head">
            <div>
              <span className="mini-kicker">Recommended text</span>
              <h2>Read Recommended Text</h2>
              <p className="topic-tests-intro">Wounds to Wings. 66 pages.</p>
            </div>
          </div>
          <Link to="/read-recommended" className="btn btn-primary">
            Read now
          </Link>
        </section>
      ) : null}

      <section className="card learn-tutorial-card" id="learn-tutorial">
        <div className="section-head">
          <div>
            <span className="mini-kicker">
              <PlayCircle size={15} /> Learn a topic
            </span>
            <h2>Watch a tutorial, then test yourself</h2>
            <p className="topic-tests-intro">
              Pick a subject, pick a topic, watch the video and take a topic test of up to {TOPIC_TEST_LENGTH} questions.
            </p>
          </div>
          <span className="how-time">{meta.topics.length} topics · {subjectQuestionCount(subject)} questions</span>
        </div>

        <div className="form-row">
          <span className="field-label">Subject</span>
          <div className="subject-tabs" role="group" aria-label="Subject">
            {profile.subjects.map((id) => {
              const item = SUBJECTS[id];
              const selected = subject === id;
              return (
                <button
                  key={id}
                  type="button"
                  className={`subject-tab ${selected ? 'selected' : ''}`}
                  style={selected ? { background: item.soft } : undefined}
                  onClick={() => chooseSubject(id)}
                  aria-pressed={selected}
                >
                  <img src={`/mascots/${item.mascot}.webp`} alt="" loading="lazy" />
                  <span>{item.shortName}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="form-row tutorial-topic-row">
          <label htmlFor="learn-topic" className="field-label">
            Topic
          </label>
          <div className="select-wrap">
            <select
              id="learn-topic"
              className="input select-input"
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
            >
              {meta.topics.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <ChevronDown size={18} aria-hidden="true" />
          </div>
          <span className="field-hint">{topicQuestionCount} practice questions on this topic in the bank.</span>
        </div>

        {embedUrl ? (
          <div className="video-frame">
            <iframe
              src={embedUrl}
              title={`${meta.name} tutorial: ${topic}`}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            />
          </div>
        ) : (
          <div className="video-empty">
            <PlayCircle size={30} />
            <strong>No tutorial video for this topic yet.</strong>
            <span>Pick another topic while we add more videos.</span>
          </div>
        )}

        <div className="tutorial-actions">
          <div className="tutorial-actions-text">
            <strong>{topic}</strong>
            <span>
              {topicQuestionCount === 0
                ? 'No questions yet'
                : `${topicTestSize} question${topicTestSize === 1 ? '' : 's'} in this test`}
            </span>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setTestTopic(topic)}
            disabled={topicQuestionCount === 0}
          >
            Take topic test <ArrowRight size={17} />
          </button>
        </div>
      </section>

      <div className="learn-overview">
        <section className="card streak-mini-card">
          <div className="streak-mini-head">
            <div>
              <span className="mini-kicker">
                <Flame size={15} /> Current streak
              </span>
              <div className="streak-mini-number">
                {streak.current} <span>{streak.current === 1 ? 'day' : 'days'}</span>
              </div>
            </div>
            <span className="streak-mini-flame">
              <Flame size={27} fill="#ff8a4c" />
            </span>
          </div>
          <div className="week-dots on-paper" aria-label="Last seven days">
            {week.map((day) => (
              <div className="week-day" key={day.date}>
                <span
                  className={`week-dot ${day.active ? 'active' : ''} ${day.date === today ? 'today' : ''}`}
                  title={humanDay(day.date)}
                >
                  {day.active ? <Check size={16} strokeWidth={3} /> : parseDayKey(day.date).getDate()}
                </span>
                <span className="week-name">
                  {parseDayKey(day.date).toLocaleDateString('en-NG', { weekday: 'narrow' })}
                </span>
              </div>
            ))}
          </div>
          <div className="streak-mini-foot">
            <span>Longest streak</span>
            <strong>
              {streak.longest} {streak.longest === 1 ? 'day' : 'days'}
            </strong>
          </div>
        </section>

        <section className="card today-card">
          <div className="side-card-head">
            <div>
              <span className="mini-kicker">Today&apos;s log</span>
              <h3>{logsToday.length === 0 ? 'Nothing yet' : `${logsToday.length} note${logsToday.length === 1 ? '' : 's'} saved`}</h3>
            </div>
            <span className="count-badge">{logsToday.length}</span>
          </div>

          {logsToday.length === 0 ? (
            <div className="side-empty">
              <img src="/mascots/numi.webp" alt="" loading="lazy" />
              <p>Your first note today unlocks a topic check. Write a few lines and see what you remember.</p>
            </div>
          ) : (
            <div className="today-list">
              {logsToday.map((log) => {
                const attempt = attemptForLog(log.id);
                return (
                  <div className={`log-entry ${attempt ? 'checked' : ''}`} key={log.id}>
                    <div className="log-entry-head">
                      <SubjectChip subject={log.subject} />
                      <span className={`badge ${attempt ? 'badge-checked' : 'badge-pending'}`}>
                        {attempt ? (
                          <>
                            <CheckCircle2 size={13} /> Checked {attempt.score}/{attempt.total}
                          </>
                        ) : (
                          'Check pending'
                        )}
                      </span>
                    </div>
                    <h4>{log.topic}</h4>
                    <p>{log.learned}</p>
                    {!attempt ? (
                      <button type="button" className="btn btn-sm btn-primary btn-block" onClick={() => setActiveLog(log)}>
                        Take topic check <ArrowRight size={16} />
                      </button>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <section className="card topic-tests-card">
        <div className="section-head">
          <div>
            <span className="mini-kicker">
              <ListChecks size={15} /> Topic tests
            </span>
            <h2>{meta.name} topic tests</h2>
            <p className="topic-tests-intro">
              Pick a topic and answer up to {TOPIC_TEST_LENGTH} questions on it. Your score shows as a percentage out of 100%.
            </p>
          </div>
          <span className="how-time">{meta.topics.length} topics · {subjectQuestionCount(subject)} questions</span>
        </div>

        <div className="topic-test-grid">
          {meta.topics.map((item) => {
            const count = BANK_BY_TOPIC.get(`${subject}::${item}`)?.length ?? 0;
            const size = Math.min(count, TOPIC_TEST_LENGTH);
            return (
              <div className="topic-test-row" key={item}>
                <div className="topic-test-text">
                  <h3>{item}</h3>
                  <span>{count === 0 ? 'No questions yet' : `${size} question${size === 1 ? '' : 's'}`}</span>
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() => setTestTopic(item)}
                  disabled={count === 0}
                >
                  Start test <ArrowRight size={15} />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <section className="card journal-card">
        <div className="section-head">
          <div>
            <span className="mini-kicker">Your notes</span>
            <h2>Learning journal</h2>
          </div>
          <span className="how-time">
            {state.learningLogs.length} {state.learningLogs.length === 1 ? 'note' : 'notes'} in total
          </span>
        </div>

        {journal.length === 0 ? (
          <EmptyState
            image="/mascots/koko.webp"
            title="Your journal is waiting for its first entry."
            text="Log one small idea below. Koko will help you turn it into a topic check and lock in your streak."
          />
        ) : (
          <div className="journal-list">
            {journal.map((log) => {
              const attempt = attemptForLog(log.id);
              return (
                <article className="journal-item" key={log.id}>
                  <div className="journal-date">
                    <strong>{humanDay(log.date)}</strong>
                    <span>
                      {new Date(log.createdAt).toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="journal-body">
                    <div className="journal-top">
                      <SubjectChip subject={log.subject} />
                      <span className="journal-topic">{log.topic}</span>
                      <span className={`badge ${attempt ? 'badge-checked' : 'badge-pending'}`}>
                        {attempt
                          ? `Checked ${attempt.score}/${attempt.total}`
                          : log.date === today
                            ? 'Check pending'
                            : 'Not checked'}
                      </span>
                    </div>
                    <p className="journal-note">{log.learned}</p>
                    <span className="confidence-tag">{CONFIDENCE_LABEL[log.confidence]}</span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="card log-card daily-log-card" id="daily-log">
        <div className="card-heading mimi-heading">
          <span className="mini-kicker">
            <Pencil size={15} /> Daily log
          </span>
          <div className="mimi-title-row">
            <span className="mimi-badge" aria-hidden="true">
              <MessageCircle size={24} />
            </span>
            <div>
              <h2>Explain what you learned to Mimi in your own words</h2>
              <p>Mimi is listening. If you can say it simply, you understand it.</p>
            </div>
          </div>
        </div>

        <form onSubmit={(event) => void handleSubmit(event)} className="log-form" noValidate>
          <div className="log-context">
            <span className="field-label">Logging about</span>
            <div className="log-context-chips">
              <SubjectChip subject={subject} />
              <span className="topic-chip">{topic}</span>
              <button type="button" className="text-link as-button" onClick={scrollToTutorial}>
                Change
              </button>
            </div>
          </div>

          <div className="form-row">
            <div className="label-row">
              <label htmlFor="learn-note" className="field-label">
                What did you learn?
              </label>
              <span className="field-hint">{learned.trim().length}/500</span>
            </div>
            <textarea
              id="learn-note"
              className="input textarea"
              placeholder={`e.g. ${PLACEHOLDERS[subject]}`}
              value={learned}
              onChange={(event) => {
                setLearned(event.target.value);
                if (error) setError('');
              }}
              maxLength={500}
              rows={5}
            />
          </div>

          <div className="form-row">
            <span className="field-label">How confident do you feel?</span>
            <div className="confidence-row" role="group" aria-label="Confidence">
              {CONFIDENCE.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`confidence-btn ${confidence === item.id ? 'selected' : ''}`}
                  style={confidence === item.id ? { background: item.color } : undefined}
                  onClick={() => setConfidence(item.id)}
                  aria-pressed={confidence === item.id}
                >
                  <span className="confidence-dot" style={{ background: item.color }} />
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {error ? <p className="form-error" role="alert">{error}</p> : null}

          <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={saving}>
            {saving ? 'Saving…' : <>Save &amp; take topic check <ArrowRight size={20} /></>}
          </button>
          <p className="form-note">
            <Flame size={15} /> One log + one topic check = today counts toward your streak.
          </p>
        </form>
      </section>

      <TopicCheckModal log={activeLog} onClose={() => setActiveLog(null)} />
      <TopicTestModal subject={subject} topic={testTopic} onClose={() => setTestTopic(null)} />
    </div>
  );
}
