import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  PlayCircle,
  Sparkles,
  Target,
} from 'lucide-react';
import { AOC_PLAYLIST_URL, AOC_SUBJECTS, AOC_TOTAL_VIDEOS } from '../data/aoc';
import type { AocSubjectId } from '../data/aoc';

const STORAGE_KEY = 'myexamprep.aoc.watched.v1';

function loadWatched(): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

export function Aoc() {
  const [activeId, setActiveId] = useState<AocSubjectId>('english');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [watched, setWatched] = useState<Record<string, boolean>>(loadWatched);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(watched));
    } catch {
      // Ignore storage quota or privacy mode errors.
    }
  }, [watched]);

  const subject = useMemo(
    () => AOC_SUBJECTS.find((item) => item.id === activeId) ?? AOC_SUBJECTS[0],
    [activeId],
  );
  const video = subject.videos[currentIndex] ?? subject.videos[0];
  const watchedKey = `${subject.id}:${video.id}`;
  const isWatched = Boolean(watched[watchedKey]);
  const subjectWatched = subject.videos.filter((item) => watched[`${subject.id}:${item.id}`]).length;
  const progress = Math.round((subjectWatched / subject.videos.length) * 100);
  const totalWatched = Object.keys(watched).filter((key) => watched[key]).length;

  function selectSubject(id: AocSubjectId) {
    setActiveId(id);
    setCurrentIndex(0);
  }

  function selectLesson(index: number) {
    setCurrentIndex(Math.min(Math.max(index, 0), subject.videos.length - 1));
  }

  function toggleWatched() {
    setWatched((previous) => ({ ...previous, [watchedKey]: !previous[watchedKey] }));
  }

  const tabStyle = (color: string, deep: string) =>
    ({ '--aoc-color': color, '--aoc-deep': deep }) as CSSProperties;

  return (
    <div className="aoc-page" style={tabStyle(subject.color, subject.deep)}>
      <header className="aoc-hero">
        <div className="aoc-hero-copy">
          <span className="aoc-eyebrow">
            <PlayCircle size={16} /> AOC Hub
          </span>
          <h1>Areas of Concentration</h1>
          <p>
            Watch the best AOC videos for each subject, arranged like a course playlist. Get the
            key topics, quick explanations, study tips and expected questions before you practice.
          </p>
          <div className="aoc-hero-actions">
            <a className="aoc-link-btn" href={AOC_PLAYLIST_URL} target="_blank" rel="noreferrer">
              Open full YouTube playlist <ExternalLink size={15} />
            </a>
            <span className="aoc-hero-stat">
              {AOC_SUBJECTS.length} playlists · {AOC_TOTAL_VIDEOS} videos
            </span>
          </div>
        </div>
        <div className="aoc-hero-card" aria-label="Your AOC progress">
          <strong>{totalWatched}</strong>
          <span>videos marked as watched</span>
          <div className="aoc-hero-bar" aria-hidden="true">
            <span style={{ width: `${Math.min(100, Math.round((totalWatched / AOC_TOTAL_VIDEOS) * 100))}%` }} />
          </div>
          <small>Progress is saved on this device.</small>
        </div>
      </header>

      <div className="aoc-subject-tabs" role="tablist" aria-label="AOC subject playlists">
        {AOC_SUBJECTS.map((item) => {
          const count = item.videos.filter((entry) => watched[`${item.id}:${entry.id}`]).length;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === subject.id}
              className={`aoc-subject-tab ${item.id === subject.id ? 'is-active' : ''}`}
              style={tabStyle(item.color, item.deep)}
              onClick={() => selectSubject(item.id)}
            >
              <span className="aoc-tab-dot" aria-hidden="true" />
              <span className="aoc-tab-text">
                <strong>{item.name}</strong>
                <small>
                  {item.videos.length} videos · {count} watched
                </small>
              </span>
            </button>
          );
        })}
      </div>

      <div className="aoc-layout">
        <aside className="aoc-playlist" aria-label={`${subject.name} playlist`}>
          <div className="aoc-playlist-head">
            <div>
              <span className="aoc-kicker">Course playlist</span>
              <h2>{subject.name}</h2>
            </div>
            <span className="aoc-playlist-count">
              {subjectWatched}/{subject.videos.length}
            </span>
          </div>
          <p className="aoc-focus">{subject.focus}</p>
          <div className="aoc-progress" aria-label={`${progress}% watched`}>
            <span style={{ width: `${progress}%` }} />
          </div>

          <ol className="aoc-lesson-list">
            {subject.videos.map((item, index) => {
              const done = Boolean(watched[`${subject.id}:${item.id}`]);
              const active = index === currentIndex;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`aoc-lesson ${active ? 'is-active' : ''} ${done ? 'is-done' : ''}`}
                    aria-current={active ? 'true' : undefined}
                    onClick={() => selectLesson(index)}
                  >
                    <span className="aoc-lesson-num" aria-hidden="true">
                      {done ? <Check size={15} strokeWidth={3} /> : index + 1}
                    </span>
                    <span className="aoc-lesson-text">
                      <strong>{item.title}</strong>
                      <small>
                        <Clock size={12} /> {item.duration}
                        {done ? ' · Watched' : ''}
                      </small>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </aside>

        <section className="aoc-main">
          <div className="aoc-player-card">
            <div className="aoc-player-frame">
              <iframe
                key={video.id}
                src={`https://www.youtube-nocookie.com/embed/${video.id}?rel=0`}
                title={video.title}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
            <div className="aoc-player-meta">
              <div className="aoc-player-title">
                <span className="aoc-kicker">
                  Lesson {currentIndex + 1} of {subject.videos.length} · {subject.name}
                </span>
                <h2>{video.title}</h2>
                <div className="aoc-player-sub">
                  <span>
                    <Clock size={14} /> {video.duration}
                  </span>
                  {isWatched ? (
                    <span className="aoc-watched-chip">
                      <Check size={13} strokeWidth={3} /> Watched
                    </span>
                  ) : null}
                </div>
              </div>
              <div className="aoc-player-actions">
                <button
                  type="button"
                  className={`btn ${isWatched ? 'btn-ghost' : 'btn-primary'} aoc-btn`}
                  onClick={toggleWatched}
                >
                  <Check size={16} /> {isWatched ? 'Mark as not watched' : 'Mark as watched'}
                </button>
                <a
                  className="aoc-icon-btn"
                  href={`https://www.youtube.com/watch?v=${video.id}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open this video on YouTube"
                >
                  <ExternalLink size={18} />
                </a>
              </div>
              <div className="aoc-pager">
                <button
                  type="button"
                  className="btn btn-ghost aoc-btn"
                  onClick={() => selectLesson(currentIndex - 1)}
                  disabled={currentIndex === 0}
                >
                  <ChevronLeft size={16} /> Previous
                </button>
                <button
                  type="button"
                  className="btn btn-ghost aoc-btn"
                  onClick={() => selectLesson(currentIndex + 1)}
                  disabled={currentIndex >= subject.videos.length - 1}
                >
                  Next lesson <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>

          <div className="aoc-guide-grid">
            <article className="aoc-guide-card">
              <h2>
                <span className="aoc-guide-icon aoc-guide-icon-tips">
                  <Sparkles size={17} />
                </span>
                AOC tips & explanations
              </h2>
              <ul>
                {subject.tips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </article>
            <article className="aoc-guide-card">
              <h2>
                <span className="aoc-guide-icon aoc-guide-icon-questions">
                  <Target size={17} />
                </span>
                Expected questions
              </h2>
              <ul>
                {subject.expectedQuestions.map((question) => (
                  <li key={question}>{question}</li>
                ))}
              </ul>
            </article>
          </div>
        </section>
      </div>
    </div>
  );
}
