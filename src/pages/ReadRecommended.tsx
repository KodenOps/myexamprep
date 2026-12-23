import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const TOTAL_PAGES = 66;

function pageNumber(value: number) {
  return String(value).padStart(2, '0');
}

export function ReadRecommended() {
  const [currentPage, setCurrentPage] = useState(1);
  const [isMobile, setIsMobile] = useState(false);
  const [showSpread, setShowSpread] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(/(iPhone|iPad|iPod|Android|webOS|BlackBerry|Opera Mini|IEMobile|Mobile)/.test(navigator.userAgent));
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const goPrev = () => setCurrentPage((value) => Math.max(1, value - 1));
  const goNext = () => setCurrentPage((value) => Math.min(TOTAL_PAGES, value + 1));

  return (
    <div
      className={`page read-recommended-page ${isMobile ? 'mobile-view' : ''}`}
      onContextMenu={(event) => event.preventDefault()}
    >
      <header className="page-header">
        <div>
          <span className="eyebrow">Recommended text</span>
          <h1>Wounds to Wings</h1>
          <p>Read the recommended English text. {TOTAL_PAGES} pages.</p>
        </div>
      </header>

      <div className="read-toolbar">
        <button type="button" className="btn btn-sm" onClick={goPrev} disabled={currentPage <= 1}>
          <ChevronLeft size={16} /> Previous
        </button>
        <span className="read-page-indicator">Page {currentPage} of {TOTAL_PAGES}</span>
        <button type="button" className="btn btn-sm btn-primary" onClick={goNext} disabled={currentPage >= TOTAL_PAGES}>
          Next <ChevronRight size={16} />
        </button>
      </div>

      <div className="read-container">
        {isMobile && showSpread ? (
          <div className="read-spread">
            <div className="read-page left-page">
              <img
                src={`/read-recommended/page-${pageNumber(currentPage - 1)}.webp`}
                alt={`Wounds to Wings, page ${currentPage - 1}`}
                className="read-page-image"
                onClick={() => setShowSpread(false)}
                draggable={false}
              />
            </div>
            <div className="read-page right-page">
              <img
                src={`/read-recommended/page-${pageNumber(currentPage)}.webp`}
                alt={`Wounds to Wings, page ${currentPage}`}
                className="read-page-image"
                onClick={() => setShowSpread(false)}
                draggable={false}
              />
            </div>
            <div className="read-spine" />
          </div>
        ) : (
          <div className="read-single-page">
            <img
              src={`/read-recommended/page-${pageNumber(currentPage)}.webp`}
              alt={`Wounds to Wings, page ${currentPage}`}
              className="read-page-image"
              onClick={() => setShowSpread(!showSpread)}
              draggable={false}
            />
          </div>
        )}
      </div>
    </div>
  );
}
