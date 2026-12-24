import { useEffect, useMemo, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { AVATAR_MAP, SUBJECTS } from '../data/subjects';
import type { AvatarId, SubjectId } from '../types';
import {
  chip,
  emptyArt,
  emptyState,
  emptyText,
  emptyTitle,
  iconBtn,
  modalBackdrop,
  modalHead,
  modalPanel,
  modalSizes,
  modalSub,
  modalTitle,
  progressFill,
  progressTrack,
} from '../lib/ui';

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
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-ink ${className}`}
      style={{ width: size, height: size, background: meta.color, ...style }}
    >
      <img src={meta.image} alt={`${meta.name} avatar`} loading="lazy" className="size-full object-cover" />
    </span>
  );
}

export function ProgressBar({
  value,
  color = 'var(--c-primary)',
  className = '',
}: {
  value: number;
  color?: string;
  className?: string;
}) {
  const safe = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className={`${progressTrack} ${className}`} role="progressbar" aria-valuenow={safe} aria-valuemin={0} aria-valuemax={100}>
      <span className={progressFill} style={{ width: `${safe}%`, background: color }} />
    </div>
  );
}

export function SubjectChip({ subject, subtle = false }: { subject: SubjectId; subtle?: boolean }) {
  const meta = SUBJECTS[subject];
  return (
    <span className={`${chip} ${subtle ? '' : 'bg-surface-soft'}`}>
      <span
        className="size-2.5 shrink-0 rounded-full border border-ink"
        style={{ background: meta.color }}
        aria-hidden="true"
      />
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
      data-modal-backdrop=""
      className={modalBackdrop}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && dismissible) onClose();
      }}
    >
      <div className={`${modalPanel} ${modalSizes[size]}`} role="dialog" aria-modal="true" aria-label={label}>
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
    <div className={modalHead}>
      {leading ? <div className="shrink-0">{leading}</div> : null}
      <div className="min-w-0 flex-1">
        <h2 className={modalTitle}>{title}</h2>
        {subtitle ? <p className={modalSub}>{subtitle}</p> : null}
      </div>
      {onClose ? (
        <button type="button" className={`${iconBtn} size-9 rounded-xl`} aria-label="Close dialog" onClick={onClose}>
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
    <div className="pointer-events-none absolute inset-0 z-[6] overflow-hidden" aria-hidden="true">
      {pieces.map((piece, index) => (
        <span
          key={index}
          className={`absolute -top-[18px] border-[1.5px] border-ink [animation-fill-mode:forwards] [animation-name:confettiFall] [animation-timing-function:cubic-bezier(0.2,0.65,0.4,1)] ${
            piece.round ? 'rounded-full' : 'rounded-[3px]'
          }`}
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
    <div className={emptyState}>
      {image ? (
        <span className={emptyArt}>
          <img src={image} alt="" loading="lazy" className="size-full object-cover" />
        </span>
      ) : null}
      <div>
        <h3 className={emptyTitle}>{title}</h3>
        <p className={emptyText}>{text}</p>
        {action ? <div className="mt-3">{action}</div> : null}
      </div>
    </div>
  );
}
