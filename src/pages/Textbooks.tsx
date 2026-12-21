import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Info,
  Lightbulb,
  Sparkles,
} from 'lucide-react';
import { Avatar, Modal, ModalHead } from '../components/ui';
import { SUBJECTS } from '../data/subjects';
import { TEXTBOOKS, type Textbook } from '../data/textbooks';
import type { SubjectId } from '../types';

const TOTAL_CHAPTERS = TEXTBOOKS.reduce((sum, book) => sum + book.chapters.length, 0);
const HERO_BOOKS = [TEXTBOOKS[0], TEXTBOOKS[1], TEXTBOOKS[4]];

export function Textbooks() {
  const [filter, setFilter] = useState<SubjectId | 'all'>('all');
  const [selectedBook, setSelectedBook] = useState<Textbook | null>(null);

  const shown = filter === 'all' ? TEXTBOOKS : TEXTBOOKS.filter((book) => book.subject === filter);
  const filterSubjects = TEXTBOOKS.map((book) => SUBJECTS[book.subject]);

  return (
    <div className="page textbooks-page">
      <header className="page-header">
        <div>
          <span className="eyebrow">Free library</span>
          <h1>Textbooks for your next level.</h1>
          <p>Original, exam-focused study guides. Read them in the app or download the PDF for offline revision.</p>
        </div>
      </header>

      <section className="library-hero">
        <span className="library-blob" aria-hidden="true" />
        <div className="library-hero-copy">
          <span className="hero-kicker">
            <Sparkles size={15} /> 8 guides · 0 naira
          </span>
          <h2>Big ideas, small PDFs. Built for your revision bag.</h2>
          <p>
            Every guide has five short chapters, worked examples, exam tips and quick checks with answers. No paywall.
            No sign-up. Just download and study.
          </p>
          <div className="library-pills">
            <span><BookOpen size={15} /> {TEXTBOOKS.length} guides</span>
            <span><FileText size={15} /> {TOTAL_CHAPTERS} chapters</span>
            <span><Lightbulb size={15} /> Quick checks included</span>
          </div>
          <a href="#library-grid" className="btn btn-ink">
            Browse the library <ArrowRight size={17} />
          </a>
        </div>
        <div className="library-stack" aria-hidden="true">
          {HERO_BOOKS.map((book, index) => (
            <div className={`stack-book stack-book-${index + 1}`} key={book.id} style={{ background: book.soft }}>
              <span className="stack-spine" style={{ background: book.deep }} />
              <img src={`/mascots/${book.mascot}.webp`} alt="" loading="lazy" />
              <span className="stack-title" style={{ color: book.deep }}>{book.title}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="filter-row" id="library-grid" role="group" aria-label="Filter textbooks by subject">
        <button
          type="button"
          className={`filter-chip ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
          aria-pressed={filter === 'all'}
        >
          All guides <span>{TEXTBOOKS.length}</span>
        </button>
        {filterSubjects.map((meta) => (
          <button
            key={meta.id}
            type="button"
            className={`filter-chip ${filter === meta.id ? 'active' : ''}`}
            onClick={() => setFilter(meta.id)}
            aria-pressed={filter === meta.id}
          >
            <i className="chip-dot" style={{ background: meta.color, borderColor: meta.deep }} />
            {meta.shortName}
          </button>
        ))}
      </div>

      <div className="books-grid">
        {shown.map((book) => {
          const meta = SUBJECTS[book.subject];
          return (
            <article className="book-card" key={book.id}>
              <button
                type="button"
                className="book-cover"
                style={{ background: book.soft }}
                onClick={() => setSelectedBook(book)}
                aria-label={`Preview ${book.title}`}
              >
                <span className="book-cover-circle" aria-hidden="true" />
                <div className="book-cover-top">
                  <span className="book-subject-chip" style={{ color: book.deep, borderColor: book.deep }}>
                    {meta.shortName}
                  </span>
                  <span className="book-free-chip">FREE PDF</span>
                </div>
                <div className="book-mascot">
                  <img src={`/mascots/${book.mascot}.webp`} alt="" loading="lazy" />
                </div>
                <div className="book-cover-bottom">
                  <span className="book-cover-kicker">MyExamPrep Study Guide</span>
                  <h3 className="book-cover-title">{book.title}</h3>
                  <p className="book-cover-sub">{book.subtitle}</p>
                </div>
              </button>
              <div className="book-body">
                <p className="book-desc">{book.description}</p>
                <div className="book-meta">
                  <span><BookOpen size={15} /> {book.chapters.length} chapters</span>
                  <span><FileText size={15} /> PDF guide</span>
                </div>
                <div className="book-actions">
                  <button type="button" className="btn btn-sm btn-paper" onClick={() => setSelectedBook(book)}>
                    <Eye size={16} /> Preview
                  </button>
                  <a className="btn btn-sm btn-primary" href={book.file} download>
                    <Download size={16} /> Download
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <p className="library-disclaimer">
        <Info size={17} />
        <span>
          These are original MyExamPrep study guides, not official JAMB textbooks. Always check the current JAMB
          brochure and reading list for the latest syllabus and set texts.
        </span>
      </p>

      <Modal
        open={Boolean(selectedBook)}
        onClose={() => setSelectedBook(null)}
        size="xl"
        label={selectedBook ? `Preview ${selectedBook.title}` : 'Textbook preview'}
      >
        {selectedBook ? (
          <>
            <ModalHead
              title={selectedBook.title}
              subtitle={`${SUBJECTS[selectedBook.subject].name} · ${selectedBook.chapters.length} chapters · PDF study guide`}
              onClose={() => setSelectedBook(null)}
              leading={<Avatar id={selectedBook.mascot} size={44} />}
            />
            <div className="modal-body preview-body">
              <div className="preview-layout">
                <aside className="preview-info">
                  <p className="preview-desc">{selectedBook.description}</p>
                  <div className="preview-actions">
                    <a className="btn btn-primary btn-sm btn-block" href={selectedBook.file} download>
                      <Download size={16} /> Download PDF
                    </a>
                    <a className="btn btn-paper btn-sm btn-block" href={selectedBook.file} target="_blank" rel="noreferrer">
                      <ExternalLink size={16} /> Open in new tab
                    </a>
                  </div>
                  <div className="preview-toc">
                    <h3>Inside this guide</h3>
                    {selectedBook.chapters.map((chapter, index) => (
                      <div className="chapter-item" key={chapter.title}>
                        <span className="chapter-num" style={{ background: selectedBook.accent }}>
                          {index + 1}
                        </span>
                        <div>
                          <h4>{chapter.title}</h4>
                          <p>{chapter.summary}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="preview-tip">
                    <Lightbulb size={17} />
                    <p>
                      <strong>{SUBJECTS[selectedBook.subject].mascotName}&apos;s tip:</strong>{' '}
                      {selectedBook.chapters[0].examTip}
                    </p>
                  </div>
                </aside>
                <div className="preview-pdf">
                  <iframe
                    src={`${selectedBook.file}#view=FitH`}
                    title={`${selectedBook.title} PDF preview`}
                    loading="lazy"
                  />
                </div>
              </div>
            </div>
            <div className="modal-foot">
              <span className="foot-hint">
                {selectedBook.chapters.length} chapters · {selectedBook.chapters.length} quick checks with answers
              </span>
              <a className="btn btn-primary" href={selectedBook.file} download>
                <Download size={17} /> Download PDF
              </a>
            </div>
          </>
        ) : null}
      </Modal>
    </div>
  );
}
