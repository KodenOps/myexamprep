import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  PlayCircle,
  Sparkles,
  Target,
} from 'lucide-react';
import { AOC_PLAYLIST_URL, AOC_SUBJECT_MAP } from '../data/aoc';
import type { AocSubject, AocSubjectId } from '../data/aoc';
import { SUBJECTS } from '../data/subjects';
import { btn, card, page, topicChip } from '../lib/ui';
import { useApp } from '../store/AppStore';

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
  const { state, trackEvent } = useApp();
  const profile = state.profile!;
  const availableSubjects = useMemo<AocSubject[]>(
    () =>
      profile.subjects.map((id) => {
        const existing = AOC_SUBJECT_MAP[id];
        if (existing && existing.id !== 'general') return existing;
        const meta = SUBJECTS[id];
        return {
          id,
          name: meta.name,
          shortName: meta.shortName,
          color: meta.color,
          deep: meta.deep,
          focus: meta.blurb,
          tips: [],
          expectedQuestions: [],
          videos: [],
        };
      }),
    [profile.subjects],
  );
  const [activeId, setActiveId] = useState<AocSubjectId>(() => profile.subjects[0] ?? 'english');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [listOpen, setListOpen] = useState(false);
  const [watched, setWatched] = useState<Record<string, boolean>>(loadWatched);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(watched));
    } catch {
      // Ignore storage quota or privacy mode errors.
    }
  }, [watched]);

  const subject = useMemo(
    () => availableSubjects.find((item) => item.id === activeId) ?? availableSubjects[0],
    [activeId, availableSubjects],
  );
  const totalVideos = useMemo(
    () => availableSubjects.reduce((sum, item) => sum + item.videos.length, 0),
    [availableSubjects],
  );

  useEffect(() => {
    if (!availableSubjects.some((item) => item.id === activeId)) {
      setActiveId(availableSubjects[0]?.id ?? 'english');
    }
  }, [activeId, availableSubjects]);

  useEffect(() => {
    setCurrentIndex(0);
    setListOpen(false);
  }, [subject.id]);

  const video = subject.videos[currentIndex] ?? subject.videos[0];
  const watchedKey = video ? `${subject.id}:${video.id}` : '';
  const isWatched = watchedKey ? Boolean(watched[watchedKey]) : false;
  const subjectWatched = subject.videos.filter((item) => watched[`${subject.id}:${item.id}`]).length;
  const progress = subject.videos.length > 0 ? Math.round((subjectWatched / subject.videos.length) * 100) : 0;
  const totalWatched = availableSubjects.reduce(
    (sum, item) => sum + item.videos.filter((entry) => watched[`${item.id}:${entry.id}`]).length,
    0,
  );

  function selectSubject(id: AocSubjectId) {
    setActiveId(id);
    setCurrentIndex(0);
    setListOpen(false);
  }

  function selectLesson(index: number) {
    if (subject.videos.length === 0) return;
    setCurrentIndex(Math.min(Math.max(index, 0), subject.videos.length - 1));
    setListOpen(false);
  }

  function toggleWatched() {
    if (!watchedKey || !video) return;
    const next = !watched[watchedKey];
    setWatched((previous) => ({ ...previous, [watchedKey]: next }));
    void trackEvent(
      next ? 'video_watched' : 'video_unwatched',
      `${subject.name}: ${video.title}`,
      { subject: subject.id, videoId: video.id, videoTitle: video.title },
    );
  }

  return (
    <div className={page}>
      <header className="relative overflow-hidden rounded-[26px] border-2 border-ink bg-primary p-5 text-on-primary shadow-hard-lg sm:p-7">
        <span className="pointer-events-none absolute -top-16 -right-12 size-52 rounded-full border-[18px] border-on-primary/20" aria-hidden="true" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-6">
          <div className="min-w-0 w-full sm:flex-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-[0.13em] text-on-primary">
              <PlayCircle size={16} /> AOC Hub
            </span>
            <h1 className="mt-2 font-display text-[clamp(2rem,4.2vw,3.2rem)] font-bold leading-[1.04] tracking-[-0.03em] text-on-primary">
              Areas of Concentration
            </h1>
            <p className="mt-2.5 max-w-[640px] text-[1.02rem] font-semibold leading-normal text-on-primary">
              Watch the best AOC videos for each subject, arranged like a course playlist. Get the key topics, quick
              explanations, study tips and expected questions before you practice.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <a
                className="inline-flex items-center gap-2 rounded-2xl border-2 border-ink bg-lime px-4 py-2.5 font-display text-sm font-semibold text-on-accent shadow-[0_3px_0_var(--c-shadow)] transition-transform hover:-translate-y-0.5"
                href={AOC_PLAYLIST_URL}
                target="_blank"
                rel="noreferrer"
                onClick={() =>
                  void trackEvent('playlist_opened', 'Opened the full AOC YouTube playlist', {
                    url: AOC_PLAYLIST_URL,
                  })
                }
              >
                Open full YouTube playlist <ExternalLink size={15} />
              </a>
              <span className="inline-flex items-center rounded-full border-2 border-on-primary/50 bg-primary-hover px-3 py-1.5 text-xs font-extrabold text-on-primary">
                {availableSubjects.length} subjects · {totalVideos} videos
              </span>
            </div>
          </div>
          <div className="w-full rounded-3xl border-2 border-ink bg-paper p-4 text-ink shadow-hard sm:max-w-[230px]">
            <strong className="block font-display text-4xl font-bold leading-none text-ink">{totalWatched}</strong>
            <span className="mt-1 block text-sm font-extrabold text-ink">videos marked as watched</span>
            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full border-2 border-ink bg-surface-muted" aria-hidden="true">
              <span
                className="block h-full rounded-full bg-primary"
                style={{ width: `${totalVideos > 0 ? Math.min(100, Math.round((totalWatched / totalVideos) * 100)) : 0}%` }}
              />
            </div>
            <small className="mt-2 block text-xs font-bold text-ink-soft">Progress is saved on this device.</small>
          </div>
        </div>
      </header>

      <div
        className="mt-5 grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 sm:flex sm:flex-wrap"
        role="tablist"
        aria-label="AOC subject playlists"
      >
        {availableSubjects.map((item) => {
          const count = item.videos.filter((entry) => watched[`${item.id}:${entry.id}`]).length;
          const active = item.id === subject.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`flex h-full min-w-0 items-center gap-2.5 rounded-2xl border-2 px-3 py-2.5 text-left transition-[transform,box-shadow] duration-150 ${
                active
                  ? 'border-ink bg-primary-soft shadow-hard-sm'
                  : 'border-ink bg-paper hover:-translate-y-0.5 hover:bg-surface-muted'
              }`}
              onClick={() => selectSubject(item.id)}
            >
              <span
                className="size-3 shrink-0 rounded-full border-2 border-ink"
                style={{ background: item.color }}
                aria-hidden="true"
              />
              <span className="flex min-w-0 flex-col">
                <strong className="font-display text-sm font-semibold leading-tight text-ink">{item.name}</strong>
                <small className="text-[0.68rem] font-bold leading-snug text-ink-soft min-[360px]:text-[0.7rem]">
                  {item.videos.length === 0 ? 'Videos coming soon' : `${item.videos.length} videos · ${count} watched`}
                </small>
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid items-start gap-4 lg:grid-cols-[330px_minmax(0,1fr)]">
        <aside className={`${card} p-4 lg:sticky lg:top-5`} aria-label={`${subject.name} playlist`}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[0.7rem] font-black uppercase tracking-[0.1em] text-ink-soft">Course playlist</span>
              <h2 className="font-display text-xl font-semibold leading-tight text-ink">{subject.name}</h2>
            </div>
            <span className="rounded-full border-2 border-ink bg-surface-muted px-2.5 py-1 font-display text-xs font-bold text-ink">
              {subject.videos.length > 0 ? `${subjectWatched}/${subject.videos.length}` : 'Soon'}
            </span>
          </div>
          <p className="mt-2 text-sm font-semibold leading-snug text-ink-soft">{subject.focus}</p>
          <div
            className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full border-2 border-ink bg-surface-soft"
            aria-label={`${progress}% watched`}
          >
            <span className="block h-full rounded-full bg-primary" style={{ width: `${progress}%` }} />
          </div>

          {subject.videos.length > 0 ? (
            <>
              <button
                type="button"
                className="mt-3 flex w-full items-center justify-between gap-2 rounded-2xl border-2 border-ink bg-surface-soft px-3 py-2.5 text-left transition-colors hover:bg-primary-soft"
                onClick={() => setListOpen((value) => !value)}
                aria-expanded={listOpen}
                aria-controls="aoc-lesson-list"
              >
                <span className="inline-flex min-w-0 items-center gap-2 font-display text-sm font-semibold text-ink">
                  <PlayCircle size={16} className="shrink-0" /> Video list
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-extrabold text-ink-soft">
                  {listOpen ? 'Hide' : 'Show'} {subject.videos.length}
                  <ChevronDown
                    size={16}
                    className={`transition-transform duration-150 ${listOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </span>
              </button>

              {listOpen ? (
            <ol
              id="aoc-lesson-list"
              className="mt-3 flex max-h-[min(55vh,420px)] flex-col gap-2 overflow-y-auto pr-1"
            >
              {subject.videos.map((item, index) => {
                const done = Boolean(watched[`${subject.id}:${item.id}`]);
                const active = index === currentIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`flex w-full items-start gap-2.5 rounded-2xl border-2 p-2.5 text-left transition-colors ${
                        active
                          ? 'border-ink bg-primary-soft'
                          : 'border-line bg-surface-soft hover:border-ink'
                      }`}
                      aria-current={active ? 'true' : undefined}
                      onClick={() => selectLesson(index)}
                    >
                      <span
                        className={`inline-flex size-7 shrink-0 items-center justify-center rounded-full border-2 border-ink font-display text-xs font-bold ${
                          done ? 'bg-success text-on-success' : 'bg-paper text-ink'
                        }`}
                        aria-hidden="true"
                      >
                        {done ? <Check size={15} strokeWidth={3} /> : index + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <strong className="block text-[0.86rem] font-extrabold leading-snug text-ink">{item.title}</strong>
                        <small className="mt-0.5 flex items-center gap-1 text-[0.72rem] font-bold text-ink-soft">
                          <Clock size={12} /> {item.duration}
                          {done ? ' · Watched' : ''}
                        </small>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
              ) : null}
            </>
          ) : null}
        </aside>

        <section className="min-w-0">
          {video ? (
          <div className={`${card} overflow-hidden`}>
            <div className="aspect-video w-full border-b-2 border-ink bg-black">
              <iframe
                key={video.id}
                src={`https://www.youtube-nocookie.com/embed/${video.id}?rel=0`}
                title={video.title}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="size-full"
              />
            </div>
            <div className="p-4 sm:p-5">
              <span className="text-[0.7rem] font-black uppercase tracking-[0.1em] text-ink-soft">
                Lesson {currentIndex + 1} of {subject.videos.length} · {subject.name}
              </span>
              <h2 className="mt-1 font-display text-xl font-semibold leading-snug text-ink">{video.title}</h2>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className={topicChip}>
                  <Clock size={14} className="mr-1" /> {video.duration}
                </span>
                {isWatched ? (
                  <span className="inline-flex items-center gap-1 rounded-full border-2 border-success bg-success-soft px-2.5 py-1 text-xs font-extrabold text-success">
                    <Check size={13} strokeWidth={3} /> Watched
                  </span>
                ) : null}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
                <button type="button" className={btn(isWatched ? 'ghost' : 'primary', 'sm')} onClick={toggleWatched}>
                  <Check size={16} /> {isWatched ? 'Mark as not watched' : 'Mark as watched'}
                </button>
                <a
                  className="inline-flex size-10 items-center justify-center rounded-[13px] border-2 border-ink bg-paper text-ink shadow-hard-sm transition-transform hover:-translate-y-0.5"
                  href={`https://www.youtube.com/watch?v=${video.id}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open this video on YouTube"
                  onClick={() =>
                    void trackEvent('video_opened', `${subject.name}: ${video.title}`, {
                      subject: subject.id,
                      videoId: video.id,
                      videoTitle: video.title,
                    })
                  }
                >
                  <ExternalLink size={18} />
                </a>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t-2 border-line pt-3">
                <button
                  type="button"
                  className={btn('paper', 'sm')}
                  onClick={() => selectLesson(currentIndex - 1)}
                  disabled={currentIndex === 0}
                >
                  <ChevronLeft size={16} /> Previous
                </button>
                <button
                  type="button"
                  className={btn('paper', 'sm')}
                  onClick={() => selectLesson(currentIndex + 1)}
                  disabled={currentIndex >= subject.videos.length - 1}
                >
                  Next lesson <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>
          ) : (
            <div className={`${card} flex flex-col items-center gap-2 p-8 text-center text-ink-soft`}>
              <PlayCircle size={34} />
              <h2 className="font-display text-xl font-semibold text-ink">
                AOC videos for {subject.name} are coming soon.
              </h2>
              <p className="max-w-[460px] text-sm font-semibold leading-normal">{subject.focus}</p>
              <Link to={`/learn?subject=${subject.id}`} className={`${btn('primary', 'sm')} mt-2`}>
                Study this subject <ChevronRight size={16} />
              </Link>
            </div>
          )}

          {subject.tips.length > 0 || subject.expectedQuestions.length > 0 ? (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <article className={`${card} p-5`}>
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-ink">
                <span className="inline-flex size-9 items-center justify-center rounded-xl border-2 border-ink bg-yellow text-on-accent">
                  <Sparkles size={17} />
                </span>
                AOC tips &amp; explanations
              </h2>
              <ul className="mt-3 flex flex-col gap-2">
                {subject.tips.map((tip) => (
                  <li className="flex items-start gap-2 text-[0.9rem] font-semibold leading-snug text-ink-soft" key={tip}>
                    <span className="mt-1.5 size-2 shrink-0 rounded-full border border-ink bg-orange" aria-hidden="true" />
                    {tip}
                  </li>
                ))}
              </ul>
            </article>
            <article className={`${card} p-5`}>
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-ink">
                <span className="inline-flex size-9 items-center justify-center rounded-xl border-2 border-ink bg-lime text-on-accent">
                  <Target size={17} />
                </span>
                Expected questions
              </h2>
              <ul className="mt-3 flex flex-col gap-2">
                {subject.expectedQuestions.map((question) => (
                  <li className="flex items-start gap-2 text-[0.9rem] font-semibold leading-snug text-ink-soft" key={question}>
                    <span className="mt-1.5 size-2 shrink-0 rounded-full border border-ink bg-primary" aria-hidden="true" />
                    {question}
                  </li>
                ))}
              </ul>
            </article>
          </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
