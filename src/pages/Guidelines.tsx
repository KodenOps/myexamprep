import { useEffect, useState } from 'react';
import { ArrowRight, BookMarked, ChevronDown, Download, FileCheck2, Info, Sparkles } from 'lucide-react';
import { Avatar, Modal, ModalHead } from '../components/ui';
import {
  EXAM_DURATION_SECONDS,
  EXAM_QUESTIONS_BY_SUBJECT,
  EXAM_TOTAL_QUESTIONS,
  SUBJECTS,
} from '../data/subjects';
import { subjectQuestionCount } from '../data/questions';
import { SYLLABUS_MAP, type Syllabus } from '../data/syllabus';
import {
  btn,
  card,
  eyebrow,
  footHint,
  howTime,
  miniKicker,
  modalBody,
  modalFoot,
  page,
  pageHeader,
  pageSub,
  pageTitle,
} from '../lib/ui';
import { useApp } from '../store/AppStore';
import type { SubjectId } from '../types';

const EXAM_MINUTES = Math.round(EXAM_DURATION_SECONDS / 60);

function topicCount(entry: Syllabus) {
  return entry.sections.reduce((count, section) => count + section.topics.length, 0);
}

export function Guidelines() {
  const { state, trackEvent } = useApp();
  const profile = state.profile!;
  const mySyllabus = profile.subjects
    .map((subject) => SYLLABUS_MAP[subject])
    .filter((entry): entry is Syllabus => Boolean(entry));
  const [filter, setFilter] = useState<SubjectId | 'all'>('all');
  const [openEntry, setOpenEntry] = useState<Syllabus | null>(null);

  // Keep the page in sync when the profile subjects change.
  useEffect(() => {
    setFilter('all');
    setOpenEntry((current) =>
      current && profile.subjects.includes(current.subject) ? current : null,
    );
  }, [profile.subjects]);

  const activeFilter = filter !== 'all' && mySyllabus.some((entry) => entry.subject === filter) ? filter : 'all';
  const shown = activeFilter === 'all' ? mySyllabus : mySyllabus.filter((entry) => entry.subject === activeFilter);
  const myTopicCount = mySyllabus.reduce((sum, entry) => sum + topicCount(entry), 0);

  return (
    <div className={page}>
      <header className={pageHeader}>
        <div>
          <span className={eyebrow}>Official topics</span>
          <h1 className={pageTitle}>Guidelines &amp; Syllabus</h1>
          <p className={pageSub}>
            The exam rules and the 2027 JAMB topics for your four profile subjects. Pick a subject to see every topic.
          </p>
        </div>
      </header>

      <section className="relative overflow-hidden rounded-[26px] border-2 border-ink bg-primary p-5 text-on-primary shadow-hard-lg sm:p-7">
        <span className="pointer-events-none absolute -top-16 -right-10 size-52 rounded-full border-[18px] border-on-primary/20" aria-hidden="true" />
        <div className="relative max-w-[680px]">
          <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-[0.12em] text-on-primary">
            <Sparkles size={15} /> 2027 syllabus
          </span>
          <h2 className="mt-2 font-display text-[clamp(1.8rem,3.5vw,2.6rem)] font-bold leading-[1.08] text-on-primary">
            Know what the examiner can ask.
          </h2>
          <p className="mt-2.5 text-[0.98rem] font-semibold leading-normal text-on-primary">
            These lists follow the JAMB UTME syllabi for your four subjects. Use them with the question bank: every
            topic below has practice questions in Learn.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-on-primary/50 bg-primary-hover px-3 py-1.5 text-xs font-extrabold text-on-primary">
              <BookMarked size={15} /> {mySyllabus.length} syllabi
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-on-primary/50 bg-primary-hover px-3 py-1.5 text-xs font-extrabold text-on-primary">
              <FileCheck2 size={15} /> {myTopicCount} topic areas
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-on-primary/50 bg-primary-hover px-3 py-1.5 text-xs font-extrabold text-on-primary">
              <Info size={15} /> {EXAM_TOTAL_QUESTIONS} questions total
            </span>
          </div>
          <a href="#guidelines-grid" className={`${btn('lime')} mt-4`}>
            See the topics <ArrowRight size={17} />
          </a>
        </div>
      </section>

      <section className="mt-5">
        <h2 className="font-display text-xl font-semibold text-ink">How the exam works</h2>
        <div className="mt-3 grid gap-3.5 md:grid-cols-3">
          {[
            { n: '01', title: 'English is compulsory', text: 'Use of English is on every paper. You also pick three other subjects.' },
            { n: '02', title: `${EXAM_QUESTIONS_BY_SUBJECT.english} English questions`, text: `Each of your three other subjects has ${EXAM_QUESTIONS_BY_SUBJECT.mathematics} questions, for ${EXAM_TOTAL_QUESTIONS} total.` },
            { n: '03', title: `${EXAM_MINUTES} minutes`, text: 'The clock starts as soon as the exam starts, and the app submits your answers at zero.' },
          ].map((rule) => (
            <div className={`${card} p-4`} key={rule.n}>
              <span className="font-display text-sm font-bold text-link">{rule.n}</span>
              <h3 className="mt-1 font-display text-lg font-semibold text-ink">{rule.title}</h3>
              <p className="mt-1 text-sm font-semibold leading-snug text-ink-soft">{rule.text}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-5 flex flex-wrap gap-2" id="guidelines-grid" role="group" aria-label="Filter syllabus by subject">
        <button
          type="button"
          className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-sm font-extrabold transition-colors ${
            activeFilter === 'all' ? 'border-ink bg-primary text-on-primary' : 'border-ink bg-paper text-ink hover:bg-surface-muted'
          }`}
          onClick={() => setFilter('all')}
          aria-pressed={activeFilter === 'all'}
        >
          Your subjects <span>{mySyllabus.length}</span>
        </button>
        {mySyllabus.map((entry) => {
          const meta = SUBJECTS[entry.subject];
          const active = activeFilter === entry.subject;
          return (
            <button
              key={entry.subject}
              type="button"
              className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-sm font-extrabold transition-colors ${
                active ? 'border-ink bg-primary text-on-primary' : 'border-ink bg-paper text-ink hover:bg-surface-muted'
              }`}
              onClick={() => setFilter(entry.subject)}
              aria-pressed={active}
            >
              <i
                className="size-2.5 rounded-full border border-ink"
                style={{ background: meta.color }}
                aria-hidden="true"
              />
              {meta.shortName}
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {shown.map((entry) => {
          const meta = SUBJECTS[entry.subject];
          return (
            <article className={`${card} flex flex-col p-5`} key={entry.subject}>
              <div className="flex items-center gap-3">
                <Avatar id={meta.mascot} size={54} />
                <div>
                  <span className={miniKicker}>{entry.year} JAMB syllabus</span>
                  <h2 className="font-display text-xl font-semibold text-ink">{meta.name}</h2>
                </div>
              </div>
              <p className="mt-3 text-sm font-semibold leading-normal text-ink-soft">{entry.intro}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className={howTime}>{entry.sections.length} sections</span>
                <span className={howTime}>{topicCount(entry)} topics</span>
                <span className={howTime}>{subjectQuestionCount(entry.subject)} questions</span>
              </div>
              <ul className="mt-3 grid flex-1 gap-1.5 text-sm font-bold text-ink">
                {entry.sections.map((section) => (
                  <li key={section.title} className="flex items-start gap-2">
                    <span className="mt-1.5 size-2 shrink-0 rounded-full border border-ink" style={{ background: meta.color }} aria-hidden="true" />
                    {section.title}
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  className={btn('ink', 'sm')}
                  onClick={() => {
                    setOpenEntry(entry);
                    void trackEvent('syllabus_opened', `Opened ${meta.name} syllabus`, {
                      subject: entry.subject,
                      file: entry.file,
                    });
                  }}
                >
                  Open syllabus <ChevronDown size={16} />
                </button>
                <a
                  className={btn('paper', 'sm')}
                  href={`/syllabus/${entry.file}`}
                  download={entry.file}
                  onClick={() =>
                    void trackEvent('syllabus_downloaded', `Downloaded ${meta.name} syllabus PDF`, {
                      subject: entry.subject,
                      file: entry.file,
                    })
                  }
                >
                  <Download size={16} /> Download
                </a>
              </div>
            </article>
          );
        })}
      </div>

      <p className="mt-4 flex items-start gap-2 text-sm font-bold leading-snug text-ink-soft">
        <Info size={17} className="mt-0.5 shrink-0" />
        <span>
          The download button gives you the exact official JAMB IBASS PDF, unchanged. Always check the current JAMB
          brochure and reading list for the final word.
        </span>
      </p>

      <Modal
        open={Boolean(openEntry)}
        onClose={() => setOpenEntry(null)}
        size="xl"
        label={openEntry ? `${SUBJECTS[openEntry.subject].name} syllabus` : 'Syllabus'}
      >
        {openEntry ? (
          <>
            <ModalHead
              title={`${SUBJECTS[openEntry.subject].name} syllabus`}
              subtitle={`${openEntry.official} · ${openEntry.year}`}
              onClose={() => setOpenEntry(null)}
              leading={<Avatar id={SUBJECTS[openEntry.subject].mascot} size={44} />}
            />
            <div className={`${modalBody} max-h-[65vh] overflow-y-auto`}>
              {openEntry.paper ? (
                <section className="rounded-2xl border-2 border-line bg-surface-soft p-4">
                  <h3 className="font-display text-lg font-semibold text-ink">Structure of the paper</h3>
                  <ul className="mt-2 flex flex-col gap-1.5">
                    {openEntry.paper.map((part) => (
                      <li
                        className="flex items-center justify-between gap-3 rounded-xl border-2 border-line bg-paper px-3 py-2 text-sm font-bold text-ink"
                        key={part.component}
                      >
                        <span>{part.component}</span>
                        <strong>{part.questions}</strong>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-sm font-bold text-ink-soft">
                    Total <strong className="text-ink">{openEntry.paperTotal} questions</strong>
                  </p>
                </section>
              ) : null}

              {openEntry.sections.map((section) => (
                <section key={section.title}>
                  <h3 className="font-display text-lg font-semibold text-ink">{section.title}</h3>
                  <ul className="mt-2 flex flex-col gap-2">
                    {section.topics.map((topic) => (
                      <li className="rounded-2xl border-2 border-line bg-surface-soft p-3" key={topic.title}>
                        <h4 className="font-display text-base font-semibold text-ink">{topic.title}</h4>
                        <p className="mt-1 text-sm font-semibold leading-normal text-ink-soft">{topic.detail}</p>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
            <div className={modalFoot}>
              <span className={footHint}>Exact official JAMB IBASS PDF · {openEntry.year}</span>
              <a
                className={btn('primary')}
                href={`/syllabus/${openEntry.file}`}
                download={openEntry.file}
                onClick={() =>
                  void trackEvent('syllabus_downloaded', `Downloaded ${SUBJECTS[openEntry.subject].name} syllabus PDF`, {
                    subject: openEntry.subject,
                    file: openEntry.file,
                  })
                }
              >
                <Download size={17} /> Download PDF
              </a>
            </div>
          </>
        ) : null}
      </Modal>
    </div>
  );
}
