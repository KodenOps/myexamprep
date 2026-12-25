// Shared Tailwind class recipes. All classes are plain utilities so Tailwind can detect them.

export const page = 'mx-auto w-full max-w-[1120px] pb-5 animate-rise-in';
export const pageHeader = 'mb-5';
export const eyebrow = 'inline-flex items-center gap-1.5 text-[0.72rem] font-black uppercase tracking-[0.13em] text-link';
export const pageTitle = 'mt-1.5 mb-2.5 font-display text-[clamp(2rem,4.2vw,3.2rem)] font-bold leading-[1.04] tracking-[-0.03em] text-ink';
export const pageSub = 'max-w-[690px] text-[1.04rem] font-medium leading-[1.55] text-ink-soft';
export const miniKicker = 'inline-flex items-center gap-1.5 text-[0.7rem] font-black uppercase tracking-[0.1em] text-ink-soft';
export const sectionHead = 'mb-3.5 flex flex-wrap items-end justify-between gap-x-3.5 gap-y-2.5';
export const sectionTitle = 'mt-1 font-display text-[clamp(1.4rem,2vw,1.75rem)] font-semibold leading-tight text-ink';
export const howTime = 'inline-flex items-center rounded-full border-[1.5px] border-line bg-surface-muted px-3 py-1 text-xs font-extrabold whitespace-nowrap text-ink-soft';
export const card = 'rounded-[26px] border-2 border-ink bg-paper shadow-hard-lg';
export const chip = 'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border-[1.5px] border-ink bg-paper px-2.5 py-1 font-display text-[0.76rem] font-semibold leading-tight text-ink';
export const topicChip = 'inline-flex items-center rounded-full border-[1.5px] border-line bg-surface-muted px-2.5 py-1 text-[0.76rem] font-extrabold leading-tight text-ink-soft';
export const textLink = 'inline-flex items-center gap-1 whitespace-nowrap font-display text-[0.92rem] font-semibold text-link hover:underline hover:underline-offset-[3px]';
export const badge = 'inline-flex items-center gap-1 whitespace-nowrap rounded-full border-[1.5px] border-ink px-2 py-0.5 text-[0.72rem] font-extrabold leading-tight';
export const badgeChecked = `${badge} bg-success-soft text-success`;
export const badgePending = `${badge} bg-warning-soft text-warning`;
export const topicIntro = 'mt-1 text-[0.9rem] font-medium leading-normal text-ink-soft';

export const field = 'flex min-w-0 flex-col gap-1.5';
export const fieldLabel = 'flex items-center gap-1.5 font-display text-[0.92rem] font-semibold text-ink';
export const labelRow = 'flex flex-wrap items-center justify-between gap-x-2.5 gap-y-1';
export const fieldHint = 'text-[0.78rem] font-bold text-ink-faint';
export const input = 'w-full rounded-[15px] border-2 border-ink bg-surface-soft px-3.5 py-3 text-base font-semibold text-ink transition-[box-shadow,border-color] placeholder:font-medium placeholder:text-ink-faint focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/25';
export const textarea = `${input} min-h-[128px] resize-y leading-normal`;
export const formError = 'flex items-start gap-1.5 rounded-[13px] border-2 border-ink bg-danger-soft px-3 py-2.5 text-[0.9rem] font-extrabold text-danger';
export const formNote = 'flex items-center justify-center gap-1.5 text-center text-[0.82rem] font-bold leading-snug text-ink-soft';
export const footHint = 'min-w-[180px] flex-1 text-[0.84rem] font-bold leading-snug text-ink-soft';

export const emptyState = 'flex items-center gap-4 px-2 pt-5 pb-2 max-sm:flex-col max-sm:items-start';
export const emptyArt = 'size-[92px] shrink-0 -rotate-3 overflow-hidden rounded-3xl border-2 border-ink bg-paper-deep shadow-hard';
export const emptyTitle = 'mb-1.5 font-display text-[1.25rem] font-semibold text-ink';
export const emptyText = 'max-w-[520px] text-[0.95rem] leading-normal text-ink-soft';

export const modalBackdrop = 'fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/65 p-4 backdrop-blur-[2px]';
export const modalPanel = 'relative my-auto flex max-h-[92vh] w-full flex-col overflow-hidden rounded-[26px] border-2 border-ink bg-paper text-ink shadow-hard-lg animate-pop-in';
export const modalSizes = {
  sm: 'max-w-[460px]',
  md: 'max-w-[680px]',
  lg: 'max-w-[880px]',
  xl: 'max-w-[1000px]',
} as const;
export const modalHead = 'flex shrink-0 items-start gap-3 border-b-2 border-line p-5 sm:p-6';
export const modalBody = 'flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5 sm:p-5';
export const modalFoot = 'flex shrink-0 flex-wrap items-center justify-end gap-2.5 border-t-2 border-line p-5 sm:px-6';
export const modalTitle = 'font-display text-xl font-semibold leading-tight text-ink';
export const modalSub = 'mt-1 text-[0.88rem] font-semibold text-ink-soft';

export const iconBtn = 'inline-flex size-10 shrink-0 items-center justify-center rounded-[13px] border-2 border-ink bg-paper p-0 text-ink shadow-hard-sm transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-hard active:translate-y-0.5';

type BtnVariant = 'primary' | 'paper' | 'lime' | 'yellow' | 'ink' | 'ghost';
type BtnSize = 'sm' | 'md' | 'lg';

const btnSizes: Record<BtnSize, string> = {
  sm: 'rounded-[13px] px-[13px] py-2 text-[0.9rem]',
  md: 'rounded-2xl px-[18px] py-[11px] text-base',
  lg: 'rounded-[18px] px-6 py-3.5 text-[1.12rem]',
};

const btnShadows: Record<BtnSize, string> = {
  sm: 'shadow-[0_3px_0_var(--c-shadow)] hover:shadow-[0_5px_0_var(--c-shadow)] active:shadow-[0_1px_0_var(--c-shadow)]',
  md: 'shadow-[0_4px_0_var(--c-shadow)] hover:shadow-[0_6px_0_var(--c-shadow)] active:shadow-[0_1px_0_var(--c-shadow)]',
  lg: 'shadow-[0_4px_0_var(--c-shadow)] hover:shadow-[0_6px_0_var(--c-shadow)] active:shadow-[0_1px_0_var(--c-shadow)]',
};

const btnVariants: Record<BtnVariant, string> = {
  primary: 'border-ink bg-primary text-on-primary hover:bg-primary-hover',
  paper: 'border-ink bg-paper text-ink',
  lime: 'border-ink bg-lime text-on-accent',
  yellow: 'border-ink bg-yellow text-on-accent',
  ink: 'border-ink bg-ink text-canvas',
  ghost: 'border-transparent bg-transparent text-ink-soft hover:bg-ink/10',
};

export function btn(variant: BtnVariant = 'paper', size: BtnSize = 'md', block = false): string {
  const base =
    'inline-flex min-w-0 items-center justify-center gap-2 border-2 text-center font-display font-semibold leading-[1.15] transition-[transform,box-shadow,background-color] duration-150 hover:-translate-y-0.5 active:translate-y-[3px] disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:translate-y-0';
  const sizePart = btnSizes[size];
  const variantPart = btnVariants[variant];
  const shadowPart = variant === 'ghost' ? 'shadow-none hover:translate-y-0 active:translate-y-px' : btnShadows[size];
  return [base, sizePart, variantPart, shadowPart, block ? 'w-full' : 'whitespace-nowrap'].filter(Boolean).join(' ');
}

export const optionBase = 'flex w-full items-start gap-3 rounded-2xl border-2 border-ink bg-paper px-4 py-3 text-left text-base font-semibold leading-snug text-ink shadow-[0_2px_0_var(--c-shadow)] transition-colors duration-150 hover:bg-primary-soft disabled:cursor-default';
export const optionLetter = 'flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-surface-muted font-display text-sm font-bold text-ink';
export const optionCorrect = 'border-success bg-success-soft text-ink';
export const optionWrong = 'border-danger bg-danger-soft text-ink';
export const optionDimmed = 'border-line bg-surface-soft text-ink-soft shadow-none';
export const optionSelected = 'border-primary bg-primary-soft text-ink shadow-[0_2px_0_var(--c-primary)]';

export const progressTrack = 'h-[11px] w-full overflow-hidden rounded-full border-[1.5px] border-ink bg-surface-soft';
export const progressFill = 'block h-full rounded-full transition-[width] duration-300';

export const statCard = `${card} flex items-center gap-3.5 p-4 sm:p-5`;
