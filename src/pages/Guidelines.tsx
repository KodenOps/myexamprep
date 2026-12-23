import { useState } from 'react';
import { ArrowRight, BookMarked, ChevronDown, Download, FileCheck2, Info, Sparkles } from 'lucide-react';
import { Avatar, Modal, ModalHead } from '../components/ui';
import {
  EXAM_DURATION_SECONDS,
  EXAM_QUESTIONS_BY_SUBJECT,
  EXAM_TOTAL_QUESTIONS,
  SUBJECTS,
} from '../data/subjects';
import { subjectQuestionCount } from '../data/questions';
import { SYLLABUS, SYLLABUS_TOPIC_COUNT, type Syllabus } from '../data/syllabus';
import type { SubjectId } from '../types';

const EXAM_MINUTES = Math.round(EXAM_DURATION_SECONDS / 60);

function topicCount(entry: Syllabus) {
  return entry.sections.reduce((count, section) => count + section.topics.length, 0);
}

export function Guidelines() {
  const [filter, setFilter] = useState<SubjectId | 'all'>('all');
  const [openEntry, setOpenEntry] = useState<Syllabus | null>(null);

  const shown = filter === 'all' ? SYLLABUS : SYLLABUS.filter((entry) => entry.subject === filter);

  return (
    <div className="page guidelines-page">
      <header className="page-header">
        <div>
          <span className="eyebrow">Official topics</span>
          <h1>Guidelines &amp; Syllabus</h1>
          <p>The exam rules and the 2027 JAMB topics for the subjects in this app. Pick a subject to see every topic.</p>
        </div>
      </header>

      <section className="guidelines-hero">
        <span className="guidelines-blob" aria-hidden="true" />
        <div className="guidelines-hero-copy">
          <span className="hero-kicker">
            <Sparkles size={15} /> 2027 syllabus
          </span>
          <h2>Know what the examiner can ask.</h2>
          <p>
            These lists follow the JAMB UTME syllabi. Use them with the question bank: every topic below has practice
            questions in Learn.
          </p>
          <div className="guidelines-pills">
            <span><BookMarked size={15} /> {SYLLABUS.length} syllabi</span>
            <span><FileCheck2 size={15} /> {SYLLABUS_TOPIC_COUNT} topic areas</span>
            <span><Info size={15} /> {EXAM_TOTAL_QUESTIONS} questions total</span>
          </div>
          <a href="#guidelines-grid" className="btn btn-ink">
            See the topics <ArrowRight size={17} />
          </a>
        </div>
      </section>

      <section className="guidelines-rules">
        <h2>How the exam works</h2>
        <div className="rules-grid">
          <div className="rule-card">
            <span className="rule-num">01</span>
            <h3>English is compulsory</h3>
            <p>Use of English is on every paper. You also pick three other subjects.</p>
          </div>
          <div className="rule-card">
            <span className="rule-num">02</span>
            <h3>{EXAM_QUESTIONS_BY_SUBJECT.english} English questions</h3>
            <p>
              Each of your three other subjects has {EXAM_QUESTIONS_BY_SUBJECT.mathematics} questions, for{' '}
              {EXAM_TOTAL_QUESTIONS} total.
            </p>
          </div>
          <div className="rule-card">
            <span className="rule-num">03</span>
            <h3>{EXAM_MINUTES} minutes</h3>
            <p>The clock starts as soon as the mock starts, and the app submits your answers at zero.</p>
          </div>
        </div>
      </section>

      <div className="filter-row" id="guidelines-grid" role="group" aria-label="Filter syllabus by subject">
        <button
          type="button"
          className={`filter-chip ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
          aria-pressed={filter === 'all'}
        >
          All subjects <span>{SYLLABUS.length}</span>
        </button>
        {SYLLABUS.map((entry) => {
          const meta = SUBJECTS[entry.subject];
          return (
            <button
              key={entry.subject}
              type="button"
              className={`filter-chip ${filter === entry.subject ? 'active' : ''}`}
              onClick={() => setFilter(entry.subject)}
              aria-pressed={filter === entry.subject}
            >
              <i className="chip-dot" style={{ background: meta.color, borderColor: meta.deep }} />
              {meta.shortName}
            </button>
          );
        })}
      </div>

      <div className="syllabus-grid">
        {shown.map((entry) => {
          const meta = SUBJECTS[entry.subject];
          return (
            <article className="syllabus-card" key={entry.subject} style={{ background: meta.soft }}>
              <div className="syllabus-card-head">
                <Avatar id={meta.mascot} size={54} />
                <div>
                  <span className="syllabus-card-kicker">{entry.year} JAMB syllabus</span>
                  <h2>{meta.name}</h2>
                </div>
              </div>
              <p className="syllabus-card-intro">{entry.intro}</p>
              <div className="syllabus-card-meta">
                <span>{entry.sections.length} sections</span>
                <span>{topicCount(entry)} topics</span>
                <span>{subjectQuestionCount(entry.subject)} questions</span>
              </div>
              <ul className="syllabus-card-list">
                {entry.sections.map((section) => (
                  <li key={section.title} style={{ color: meta.deep }}>
                    {section.title}
                  </li>
                ))}
              </ul>
              <div className="syllabus-card-actions">
                <button type="button" className="btn btn-ink btn-sm" onClick={() => setOpenEntry(entry)}>
                  Open syllabus <ChevronDown size={16} />
                </button>
                <a className="btn btn-paper btn-sm" href={`/syllabus/${entry.file}`} download={`${entry.file}`}>
                  <Download size={16} /> Download
                </a>
              </div>
            </article>
          );
        })}
      </div>

      <p className="library-disclaimer">
        <Info size={17} />
        <span>
          These topics follow the JAMB UTME syllabi. Always check the current JAMB brochure and reading list for the
          final word. Mathematics, Economics, Government and Literature in English have no uploaded syllabus yet, so
          they are not listed here.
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
            <div className="modal-body syllabus-modal-body">
              {openEntry.paper ? (
                <section className="paper-block">
                  <h3>Structure of the paper</h3>
                  <ul className="paper-list">
                    {openEntry.paper.map((part) => (
                      <li key={part.component}>
                        <span>{part.component}</span>
                        <strong>{part.questions}</strong>
                      </li>
                    ))}
                  </ul>
                  <p className="paper-total">
                    Total <strong>{openEntry.paperTotal} questions</strong>
                  </p>
                </section>
              ) : null}

              {openEntry.sections.map((section) => (
                <section className="syllabus-block" key={section.title}>
                  <h3>{section.title}</h3>
                  <ul className="syllabus-topics">
                    {section.topics.map((topic) => (
                      <li key={topic.title}>
                        <h4>{topic.title}</h4>
                        <p>{topic.detail}</p>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
            <div className="modal-foot">
              <span className="foot-hint">PDF · worked from the uploaded {openEntry.year} syllabus</span>
              <a className="btn btn-primary" href={`/syllabus/${openEntry.file}`} download={openEntry.file}>
                <Download size={17} /> Download PDF
              </a>
            </div>
          </>
        ) : null}
      </Modal>
    </div>
  );
}
