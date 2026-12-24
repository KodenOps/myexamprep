import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import '../styles/learn.css';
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
    <div
      className="page read-recommended-page"
      onContextMenu={(event) => event.preventDefault()}
    >
      <header className="page-header text-header">
        <div className="page-header-inner">
          <span className="eyebrow">Recommended text</span>
          <h1>Wounds to Wings</h1>
          <p>Read the recommended English text. 66 pages.</p>
          
        </div>
        <button
            type="button"
            className="back-btn"
            onClick={goBack}
            aria-label="Go back to Learn"
          >
            <X size={16} /> Back
          </button>
      </header>

      <main ref={containerRef}>
        {Array.from({ length: TOTAL_PAGES }, (_, i) => {
          const pageNum = i + 1;
          return (
            <div key={pageNum} id={`page-${pageNum}`} className="read-page-block">
              <img
                src={`/read-recommended/page-${String(pageNum).padStart(2, '0')}.webp`}
                alt={`Wounds to Wings, page ${pageNum}`}
                className="read-page-image"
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