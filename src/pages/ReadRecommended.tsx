import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { btn, eyebrow, page, pageHeader, pageTitle } from '../lib/ui';

const TOTAL_PAGES = 66;

export function ReadRecommended() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visiblePage, setVisiblePage] = useState(() => {
    const stored = localStorage.getItem('wounds-to-wings-last-page');
    return stored ? Number(stored) : 1;
  });

  useEffect(() => {
    const target = document.getElementById(`page-${visiblePage}`);
    if (target) {
      target.scrollIntoView({ behavior: 'auto' });
    }
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const pages = container.querySelectorAll('[id^="page-"]');
      let current = 1;
      for (let i = 0; i < pages.length; i++) {
        const rect = pages[i].getBoundingClientRect();
        if (rect.top <= window.innerHeight / 2) {
          current = i + 1;
        } else {
          break;
        }
      }
      setVisiblePage(current);
      localStorage.setItem('wounds-to-wings-last-page', String(current));
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const goBack = () => {
    localStorage.setItem('wounds-to-wings-last-page', String(visiblePage));
    window.location.href = '/learn';
  };

  return (
    <div className={page} onContextMenu={(event) => event.preventDefault()}>
      <header className={`${pageHeader} flex flex-wrap items-start justify-between gap-3`}>
        <div>
          <span className={eyebrow}>Recommended text</span>
          <h1 className={pageTitle}>Wounds to Wings</h1>
          <p className="text-base font-medium text-ink-soft">Read the recommended English text. 66 pages.</p>
        </div>
        <button type="button" className={btn('paper')} onClick={goBack} aria-label="Go back to Learn">
          <X size={16} /> Back
        </button>
      </header>

      <main ref={containerRef} className="mx-auto flex w-full max-w-[860px] flex-col items-center gap-4">
        {Array.from({ length: TOTAL_PAGES }, (_, i) => {
          const pageNum = i + 1;
          return (
            <div
              key={pageNum}
              id={`page-${pageNum}`}
              className="w-full overflow-hidden rounded-2xl border-2 border-ink bg-paper shadow-hard"
            >
              <img
                src={`/read-recommended/page-${String(pageNum).padStart(2, '0')}.webp`}
                alt={`Wounds to Wings, page ${pageNum}`}
                className="h-auto w-full select-none"
                loading="lazy"
                draggable={false}
              />
            </div>
          );
        })}
      </main>
    </div>
  );
}
