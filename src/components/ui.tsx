import { useEffect, useMemo, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { AVATAR_MAP, SUBJECTS } from '../data/subjects';
import type { AvatarId, SubjectId } from '../types';

export function Avatar({
  id,
  size = 56,
  className = '',
  style,
}: {
  id: AvatarId;
  size?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const meta = AVATAR_MAP[id];
  return (
    <span
      className={`avatar ${className}`}
      style={{ width: size, height: size, background: meta.color, ...style }}
    >
      <img src={meta.image} alt={`${meta.name} avatar`} loading="lazy" />
    </span>
  );
}

export function ProgressBar({
  value,
  color = 'var(--purple)',
  className = '',
}: {
  value: number;
  color?: string;
  className?: string;
}) {
  const safe = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className={`progress-track ${className}`} role="progressbar" aria-valuenow={safe} aria-valuemin={0} aria-valuemax={100}>
      <span className="progress-fill" style={{ width: `${safe}%`, background: color }} />
    </div>
  );
}

export function SubjectChip({ subject, subtle = false }: { subject: SubjectId; subtle?: boolean }) {
  const meta = SUBJECTS[subject];
  return (
    <span
      className={`chip subject-chip ${subtle ? 'subject-chip-subtle' : ''}`}
      style={subtle ? { color: meta.deep, borderColor: meta.color } : { background: meta.soft, color: meta.deep, borderColor: meta.deep }}
    >
      <span className="chip-dot" style={{ background: meta.color, borderColor: meta.deep }} />
      {meta.shortName}
    </span>
  );
}

// Shared scroll lock so stacked layers (exam runner + confirm modal) never leave the page stuck.
let bodyScrollLocks = 0;

export function lockBodyScroll() {
  bodyScrollLocks += 1;
  document.body.style.overflow = 'hidden';
}

export function unlockBodyScroll() {
  bodyScrollLocks = Math.max(0, bodyScrollLocks - 1);
  if (bodyScrollLocks === 0) document.body.style.overflow = '';
}

export function Modal({
  open,
  onClose,
  label,
  size = 'md',
  children,
  dismissible = true,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  children: ReactNode;
  dismissible?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && dismissible) onClose();
    };
    document.addEventListener('keydown', onKey);
    lockBodyScroll();
    return () => {
      document.removeEventListener('keydown', onKey);
      unlockBodyScroll();
    };
  }, [open, onClose, dismissible]);

  if (!open) return null;

  return createPortal(
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && dismissible) onClose();
      }}
    >
      <div className={`modal modal-${size}`} role="dialog" aria-modal="true" aria-label={label}>
        {children}
      </div>
    </div>,
    document.body,
  );
}

export function ModalHead({
  title,
  subtitle,
  onClose,
  leading,
}: {
  title: string;
  subtitle?: string;
  onClose?: () => void;
  leading?: ReactNode;
}) {
  return (
    <div className="modal-head">
      {leading ? <div className="modal-head-leading">{leading}</div> : null}
      <div className="modal-head-text">
        <h2 className="modal-title">{title}</h2>
        {subtitle ? <p className="modal-sub">{subtitle}</p> : null}
      </div>
      {onClose ? (
        <button type="button" className="icon-btn modal-close" aria-label="Close dialog" onClick={onClose}>
          <X size={20} strokeWidth={2.5} />
        </button>
      ) : null}
    </div>
  );
}

const CONFETTI_COLORS = ['#c9f26b', '#ffd34e', '#ff8a4c', '#ff7fb2', '#8f77ff', '#65b8ff', '#ffffff'];

export function Confetti({ count = 38 }: { count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.35,
        duration: 1.4 + Math.random() * 0.9,
        rotate: 240 + Math.random() * 720,
        color: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
        width: 7 + Math.round(Math.random() * 5),
        height: 11 + Math.round(Math.random() * 8),
        round: index % 4 === 0,
      })),
    [count],
  );

  return (
    <div className="confetti-layer" aria-hidden="true">
      {pieces.map((piece, index) => (
        <span
          key={index}
          className={`confetti-piece ${piece.round ? 'round' : ''}`}
          style={
            {
              left: `${piece.left}%`,
              width: piece.width,
              height: piece.height,
              background: piece.color,
              animationDelay: `${piece.delay}s`,
              animationDuration: `${piece.duration}s`,
              '--rot': `${piece.rotate}deg`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

export function EmptyState({
  image,
  title,
  text,
  action,
}: {
  image?: string;
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state">
      {image ? (
        <span className="empty-art">
          <img src={image} alt="" loading="lazy" />
        </span>
      ) : null}
      <div>
        <h3>{title}</h3>
        <p>{text}</p>
        {action ? <div className="empty-action">{action}</div> : null}
      </div>
    </div>
  );
}
