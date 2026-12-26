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
} from 'lucide-react';
import { TopicCheckModal } from '../components/TopicCheckModal';
import { TopicTestModal } from '../components/TopicTestModal';
import { EmptyState, SubjectChip } from '../components/ui';
import { BANK_BY_TOPIC, TOPIC_TEST_LENGTH, subjectQuestionCount } from '../data/questions';
import { SUBJECTS } from '../data/subjects';
import { getTopicVideo, youtubeEmbedUrl } from '../data/videos';
import { activeDaysFromState, weekActivity } from '../lib/stats';
import { calcStreak, dayKey, humanDay, parseDayKey } from '../lib/date';
import {
  badgeChecked,
  badgePending,
  btn,
  card,
  eyebrow,
  field,
  fieldHint,
  fieldLabel,
  formError,
  formNote,
  howTime,
  input,
  labelRow,
  miniKicker,
  page,
  pageHeader,
  pageSub,
  pageTitle,
  sectionHead,
  sectionTitle,
  textLink,
  textarea,
  topicChip,
  topicIntro,
} from '../lib/ui';
import { useApp } from '../store/AppStore';
import type { LearningLog, SubjectId } from '../types';

const CONFIDENCE = [
  { id: 'shaky', label: 'Still shaky', color: '#ffb3a8' },
  { id: 'okay', label: 'Getting there', color: '#ffd34e' },
  { id: 'solid', label: 'I have got this', color: '#8fe6a0' },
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
  literature: 'I learned to tell a simile from a metaphor using the words like and as.',  'commerce': "I learned the difference between home trade and foreign trade.",
  'principles-of-accounts': "I learned how to post a transaction from the journal to the ledger.",
  'christian-religious-studies': "I learned the main events in the ministry of Jesus.",
  'islamic-studies': "I learned the meaning and conditions of Zakah.",
  'geography': "I learned how to calculate the distance between two places on a map.",
  'history': "I learned one cause of the Nigerian Civil War.",
  'agricultural-science': "I learned how soil texture affects crop growth.",
  'fine-arts': "I learned the difference between a line and a shape in design.",
  'computer-studies': "I learned the difference between RAM and ROM.",
  'french': "I learned how to greet someone in French.",
  'hausa': "I learned five common Hausa greetings.",
  'igbo': "I learned five common Igbo greetings.",
  'yoruba': "I learned five common Yoruba greetings.",
  'arabic': "I learned how to read a short Arabic sentence.",
  'music': "I learned how to read the notes of a treble clef.",
  'home-economics': "I learned the functions of protein in the body.",
  'physical-health-education': "I learned three benefits of regular exercise.",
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

  return (
    <div className={page}>
      <header className={pageHeader}>
        <div>
          <span className={eyebrow}>Daily streak</span>
          <h1 className={pageTitle}>My Learning</h1>
          <p className={pageSub}>
            Watch a tutorial, test yourself, then explain what you learned to Mimi in your own words.
          </p>
        </div>
      </header>

      {subject === 'english' ? (
        <section className={`${card} mb-5 flex flex-wrap items-center justify-between gap-4 p-5`}>
          <div>
            <span className={miniKicker}>Recommended Novel - 2027</span>
            <h2 className={sectionTitle}>Wounds To Wings</h2>
            <p className={topicIntro}>Read the recommended text as approved by the official exam body.</p>
          </div>
          <Link to="/read-recommended" className={btn('primary')}>
            Read now
          </Link>
        </section>
      ) : null}

      <section className={`${card} p-5 sm:p-6`} id="learn-tutorial">
        <div className={sectionHead}>
          <div>
            <span className={miniKicker}>
              <PlayCircle size={15} /> Learn a topic
            </span>
            <h2 className={sectionTitle}>Watch a tutorial, then test yourself</h2>
            <p className={topicIntro}>
              Pick a subject, pick a topic, watch the video and take a topic test of up to {TOPIC_TEST_LENGTH} questions.
            </p>
          </div>
          <span className={howTime}>
            {meta.topics.length} topics · {subjectQuestionCount(subject)} questions
          </span>
        </div>

        <div className="flex flex-col gap-2.5">
          <span className={fieldLabel}>Subject</span>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4" role="group" aria-label="Subject">
            {profile.subjects.map((id) => {
              const item = SUBJECTS[id];
              const selected = subject === id;
              return (
                <button
                  key={id}
                  type="button"
                  className={`flex items-center gap-2 rounded-2xl border-2 px-3 py-2.5 font-display text-[0.95rem] font-semibold transition-[transform,box-shadow] duration-150 ${
                    selected
                      ? 'border-ink bg-primary-soft text-ink shadow-hard-sm'
                      : 'border-line bg-surface-soft text-ink hover:-translate-y-0.5 hover:border-ink'
                  }`}
                  onClick={() => chooseSubject(id)}
                  aria-pressed={selected}
                >
                  <img
                    src={`/mascots/${item.mascot}.webp`}
                    alt=""
                    loading="lazy"
                    className="size-8 rounded-lg border-2 border-ink bg-paper object-cover"
                  />
                  <span>{item.shortName}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2.5">
          <label htmlFor="learn-topic" className={fieldLabel}>
            Topic
          </label>
          <div className="relative flex items-center">
            <select
              id="learn-topic"
              className={`${input} cursor-pointer appearance-none pr-11`}
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
            >
              {meta.topics.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <ChevronDown size={18} aria-hidden="true" className="pointer-events-none absolute right-3.5 text-ink-soft" />
          </div>
          <span className={fieldHint}>{topicQuestionCount} practice questions on this topic in the bank.</span>
        </div>

        {embedUrl ? (
          <div className="mt-4 aspect-video w-full overflow-hidden rounded-2xl border-2 border-ink bg-black">
            <iframe
              src={embedUrl}
              title={`${meta.name} tutorial: ${topic}`}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              className="size-full"
            />
          </div>
        ) : (
          <div className="mt-4 flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-line bg-surface-soft p-8 text-center text-ink-soft">
            <PlayCircle size={30} />
            <strong className="font-display text-base font-semibold text-ink">
              No tutorial video for this topic yet.
            </strong>
            <span className="text-sm font-semibold">Pick another topic while we add more videos.</span>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t-2 border-line pt-4">
          <div className="flex flex-col">
            <strong className="font-display text-base font-semibold text-ink">{topic}</strong>
            <span className="text-sm font-semibold text-ink-soft">
              {topicQuestionCount === 0
                ? 'No questions yet'
                : `${topicTestSize} question${topicTestSize === 1 ? '' : 's'} in this test`}
            </span>
          </div>
          <button
            type="button"
            className={btn('primary')}
            onClick={() => setTestTopic(topic)}
            disabled={topicQuestionCount === 0}
          >
            Take topic test <ArrowRight size={17} />
          </button>
        </div>
      </section>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <section className={`${card} p-5`}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className={miniKicker}>
                <Flame size={15} /> Current streak
              </span>
              <div className="mt-1 font-display text-4xl font-bold leading-none text-ink">
                {streak.current} <span className="text-lg font-semibold text-ink-soft">{streak.current === 1 ? 'day' : 'days'}</span>
              </div>
            </div>
            <span className="inline-flex size-12 items-center justify-center rounded-2xl border-2 border-ink bg-orange-soft">
              <Flame size={27} fill="#ff8a4c" />
            </span>
          </div>
          <div className="mt-4 grid grid-cols-7 gap-1 sm:gap-1.5" aria-label="Last seven days">
            {week.map((day) => {
              const active = day.active;
              const isToday = day.date === today;
              return (
                <div className="flex min-w-0 flex-col items-center gap-1" key={day.date}>
                  <span
                    className={`inline-flex size-7 items-center justify-center rounded-full border-2 text-xs font-extrabold sm:size-9 sm:text-sm ${
                      active
                        ? 'border-ink bg-success text-on-success'
                        : isToday
                          ? 'border-primary bg-primary-soft text-ink'
                          : 'border-line bg-surface-soft text-ink-soft'
                    }`}
                    title={humanDay(day.date)}
                  >
                    {active ? <Check size={16} strokeWidth={3} /> : parseDayKey(day.date).getDate()}
                  </span>
                  <span className="text-xs font-extrabold text-ink-soft">
                    {parseDayKey(day.date).toLocaleDateString('en-NG', { weekday: 'narrow' })}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex items-center justify-between border-t-2 border-line pt-3 text-sm font-bold text-ink-soft">
            <span>Longest streak</span>
            <strong className="text-ink">
              {streak.longest} {streak.longest === 1 ? 'day' : 'days'}
            </strong>
          </div>
        </section>

        <section className={`${card} p-5`}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className={miniKicker}>Today&apos;s log</span>
              <h3 className="mt-1 font-display text-xl font-semibold text-ink">
                {logsToday.length === 0 ? 'Nothing yet' : `${logsToday.length} note${logsToday.length === 1 ? '' : 's'} saved`}
              </h3>
            </div>
            <span className="inline-flex min-w-9 items-center justify-center rounded-full border-2 border-ink bg-yellow px-2.5 py-1 font-display text-sm font-bold text-on-accent">
              {logsToday.length}
            </span>
          </div>

          {logsToday.length === 0 ? (
            <div className="mt-3 flex items-center gap-3 rounded-2xl border-2 border-dashed border-line bg-surface-soft p-3.5">
              <img src="/mascots/numi.webp" alt="" loading="lazy" className="size-16 shrink-0 rounded-2xl border-2 border-ink object-cover" />
              <p className="text-sm font-semibold leading-snug text-ink-soft">
                Your first note today unlocks a topic check. Write a few lines and see what you remember.
              </p>
            </div>
          ) : (
            <div className="mt-3 flex flex-col gap-2.5">
              {logsToday.map((log) => {
                const attempt = attemptForLog(log.id);
                return (
                  <div className="rounded-2xl border-2 border-line bg-surface-soft p-3.5" key={log.id}>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <SubjectChip subject={log.subject} />
                      <span className={attempt ? badgeChecked : badgePending}>
                        {attempt ? (
                          <>
                            <CheckCircle2 size={13} /> Checked {attempt.score}/{attempt.total}
                          </>
                        ) : (
                          'Check pending'
                        )}
                      </span>
                    </div>
                    <h4 className="mt-2 font-display text-base font-semibold text-ink">{log.topic}</h4>
                    <p className="mt-1 text-sm font-semibold leading-snug text-ink-soft">{log.learned}</p>
                    {!attempt ? (
                      <button type="button" className={`${btn('primary', 'sm', true)} mt-3`} onClick={() => setActiveLog(log)}>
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

      <section className={`${card} mt-5 p-5 sm:p-6`}>
        <div className={sectionHead}>
          <div>
            <span className={miniKicker}>
              <ListChecks size={15} /> Topic tests
            </span>
            <h2 className={sectionTitle}>{meta.name} topic tests</h2>
            <p className={topicIntro}>
              Pick a topic and answer up to {TOPIC_TEST_LENGTH} questions on it. Your score shows as a percentage out of 100%.
            </p>
          </div>
          <span className={howTime}>
            {meta.topics.length} topics · {subjectQuestionCount(subject)} questions
          </span>
        </div>

        <div className="grid gap-2.5 md:grid-cols-2">
          {meta.topics.map((item) => {
            const count = BANK_BY_TOPIC.get(`${subject}::${item}`)?.length ?? 0;
            const size = Math.min(count, TOPIC_TEST_LENGTH);
            return (
              <div
                className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border-2 border-line bg-surface-soft p-3"
                key={item}
              >
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-base font-semibold leading-snug text-ink">{item}</h3>
                  <span className="text-xs font-bold text-ink-soft">
                    {count === 0 ? 'No questions yet' : `${size} question${size === 1 ? '' : 's'}`}
                  </span>
                </div>
                <button
                  type="button"
                  className={btn('primary', 'sm')}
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

      <section className={`${card} mt-5 p-5 sm:p-6`}>
        <div className={sectionHead}>
          <div>
            <span className={miniKicker}>Your notes</span>
            <h2 className={sectionTitle}>Learning journal</h2>
          </div>
          <span className={howTime}>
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
          <div className="flex flex-col gap-2.5">
            {journal.map((log) => {
              const attempt = attemptForLog(log.id);
              return (
                <article
                  className="flex flex-wrap gap-3 rounded-2xl border-2 border-line bg-surface-soft p-3.5 sm:flex-nowrap"
                  key={log.id}
                >
                  <div className="min-w-[84px] shrink-0 sm:border-r-2 sm:border-line sm:pr-3">
                    <strong className="block font-display text-sm font-semibold text-ink">{humanDay(log.date)}</strong>
                    <span className="text-xs font-bold text-ink-soft">
                      {new Date(log.createdAt).toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <SubjectChip subject={log.subject} />
                      <span className={topicChip}>{log.topic}</span>
                      <span className={attempt ? badgeChecked : badgePending}>
                        {attempt
                          ? `Checked ${attempt.score}/${attempt.total}`
                          : log.date === today
                            ? 'Check pending'
                            : 'Not checked'}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-semibold leading-normal text-ink">{log.learned}</p>
                    <span className="mt-1.5 inline-block text-xs font-bold text-ink-soft">
                      {CONFIDENCE_LABEL[log.confidence]}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className={`${card} mt-5 p-5 sm:p-6`} id="daily-log">
        <span className={miniKicker}>
          <Pencil size={15} /> Daily log
        </span>
        <div className="mt-2 flex items-start gap-3">
          <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl border-2 border-ink bg-primary text-on-primary">
            <MessageCircle size={24} />
          </span>
          <div>
            <h2 className="font-display text-xl font-semibold leading-snug text-ink sm:text-2xl">
              Explain what you learned to Mimi in your own words
            </h2>
            <p className="mt-1 text-sm font-semibold text-ink-soft">
              Mimi is listening. If you can say it simply, you understand it.
            </p>
          </div>
        </div>

        <form onSubmit={(event) => void handleSubmit(event)} className="mt-4 flex flex-col gap-4" noValidate>
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-line bg-surface-soft p-3">
            <span className={fieldLabel}>Logging about</span>
            <SubjectChip subject={subject} />
            <span className={topicChip}>{topic}</span>
            <button type="button" className={`${textLink} border-0 bg-transparent p-0`} onClick={scrollToTutorial}>
              Change
            </button>
          </div>

          <div className={field}>
            <div className={labelRow}>
              <label htmlFor="learn-note" className={fieldLabel}>
                What did you learn?
              </label>
              <span className={fieldHint}>{learned.trim().length}/500</span>
            </div>
            <textarea
              id="learn-note"
              className={textarea}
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

          <div className={field}>
            <span className={fieldLabel}>How confident do you feel?</span>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Confidence">
              {CONFIDENCE.map((item) => {
                const selected = confidence === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`inline-flex items-center gap-2 rounded-2xl border-2 px-3.5 py-2 font-display text-sm font-semibold transition-[transform,box-shadow] duration-150 ${
                      selected
                        ? 'border-ink text-on-accent shadow-hard-sm'
                        : 'border-line bg-surface-soft text-ink hover:border-ink'
                    }`}
                    style={selected ? { background: item.color } : undefined}
                    onClick={() => setConfidence(item.id)}
                    aria-pressed={selected}
                  >
                    <span className="size-3 rounded-full border-[1.5px] border-ink" style={{ background: item.color }} />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {error ? <p className={formError} role="alert">{error}</p> : null}

          <button type="submit" className={btn('primary', 'lg', true)} disabled={saving}>
            {saving ? 'Saving…' : <>Save &amp; take topic check <ArrowRight size={20} /></>}
          </button>
          <p className={formNote}>
            <Flame size={15} /> One log + one topic check = today counts toward your streak.
          </p>
        </form>
      </section>

      <TopicCheckModal log={activeLog} onClose={() => setActiveLog(null)} />
      <TopicTestModal subject={subject} topic={testTopic} onClose={() => setTestTopic(null)} />
    </div>
  );
}
