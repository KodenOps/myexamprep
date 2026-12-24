import { useEffect, useState } from 'react';
import { Download, Share } from 'lucide-react';
import { useApp } from '../store/AppStore';
import { Modal, ModalHead } from './ui';
import { btn, footHint, iconBtn, modalBody, modalFoot } from '../lib/ui';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

let sharedPrompt: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();
let listenersStarted = false;

function emitInstallChange() {
  listeners.forEach((listener) => listener());
}

function startInstallListeners() {
  if (listenersStarted || typeof window === 'undefined') return;
  listenersStarted = true;
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    sharedPrompt = event as BeforeInstallPromptEvent;
    emitInstallChange();
  });
  window.addEventListener('appinstalled', () => {
    sharedPrompt = null;
    emitInstallChange();
  });
}

if (typeof window !== 'undefined') startInstallListeners();

function isStandalone() {
  if (typeof window === 'undefined') return false;
  const navigatorWithStandalone = window.navigator as Navigator & { standalone?: boolean };
  return window.matchMedia('(display-mode: standalone)').matches || navigatorWithStandalone.standalone === true;
}

function isIOSDevice() {
  if (typeof navigator === 'undefined') return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent);
}

export function usePwaInstall() {
  const [canInstall, setCanInstall] = useState(Boolean(sharedPrompt));
  const [installed, setInstalled] = useState(isStandalone());
  const isIOS = isIOSDevice();

  useEffect(() => {
    startInstallListeners();
    const sync = () => {
      setCanInstall(Boolean(sharedPrompt));
      setInstalled(isStandalone());
    };
    listeners.add(sync);
    sync();
    const media = window.matchMedia('(display-mode: standalone)');
    media.addEventListener?.('change', sync);
    return () => {
      listeners.delete(sync);
      media.removeEventListener?.('change', sync);
    };
  }, []);

  const promptInstall = async () => {
    if (!sharedPrompt) return false;
    const promptEvent = sharedPrompt;
    sharedPrompt = null;
    emitInstallChange();
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    return choice.outcome === 'accepted';
  };

  return { canInstall, installed, isIOS, promptInstall };
}

function InstallHelp({ open, onClose, isIOS }: { open: boolean; onClose: () => void; isIOS: boolean }) {
  if (!open) return null;
  return (
    <Modal open onClose={onClose} size="sm" label="Install MyExamPrep">
      <ModalHead
        title="Install MyExamPrep"
        subtitle="Keep the app one tap away on your device."
        onClose={onClose}
        leading={
          <span className="inline-flex size-11 items-center justify-center rounded-2xl border-2 border-ink bg-lime text-on-accent shadow-hard-sm">
            <Download size={20} />
          </span>
        }
      />
      <div className={`${modalBody} text-[0.94rem] font-semibold leading-normal text-ink-soft`}>
        {isIOS ? (
          <div className="flex items-start gap-2.5 rounded-2xl border-2 border-dashed border-line bg-surface-soft p-3">
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl border-2 border-ink bg-paper text-link">
              <Share size={20} />
            </span>
            <p>
              On iPhone or iPad, tap the <strong className="font-extrabold text-ink">Share</strong> button, then choose{' '}
              <strong className="font-extrabold text-ink">Add to Home Screen</strong>.
            </p>
          </div>
        ) : (
          <p>
            Open your browser menu and choose <strong className="font-extrabold text-ink">Install app</strong> or{' '}
            <strong className="font-extrabold text-ink">Add to Home Screen</strong>. On a computer, look for the install
            icon in the address bar.
          </p>
        )}
      </div>
      <div className={modalFoot}>
        <span className={footHint}>Opens from your home screen.</span>
        <button type="button" className={btn('primary')} onClick={onClose}>
          Got it
        </button>
      </div>
    </Modal>
  );
}

export function InstallButton({ full = false, compact = false }: { full?: boolean; compact?: boolean }) {
  const { canInstall, installed, isIOS, promptInstall } = usePwaInstall();
  const [helpOpen, setHelpOpen] = useState(false);

  if (installed) return null;

  const handleClick = async () => {
    if (canInstall) {
      await promptInstall();
      return;
    }
    setHelpOpen(true);
  };

  if (compact) {
    return (
      <>
        <button
          type="button"
          className={`${iconBtn} size-[38px] rounded-xl shadow-[0_2px_0_var(--c-shadow)]`}
          onClick={() => void handleClick()}
          aria-label="Install app"
          title="Install app"
        >
          <Download size={17} />
        </button>
        <InstallHelp open={helpOpen} onClose={() => setHelpOpen(false)} isIOS={isIOS} />
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        className={btn('paper', 'sm', full)}
        onClick={() => void handleClick()}
      >
        <Download size={16} />
        Install app
      </button>
      <InstallHelp open={helpOpen} onClose={() => setHelpOpen(false)} isIOS={isIOS} />
    </>
  );
}

export function InstallPrompt() {
  const { state, dismissInstallPrompt } = useApp();
  const { canInstall, installed, isIOS, promptInstall } = usePwaInstall();
  const [open, setOpen] = useState(false);
  const dismissed = Boolean(state.profile?.installPromptDismissed);

  useEffect(() => {
    if (installed || dismissed || (!canInstall && !isIOS) || typeof window === 'undefined') return;
    const timer = window.setTimeout(() => {
      if (document.querySelector('[data-modal-backdrop]')) return;
      setOpen(true);
    }, 7000);
    return () => window.clearTimeout(timer);
  }, [canInstall, dismissed, installed, isIOS]);

  if (!open) return null;

  const dismiss = () => {
    setOpen(false);
    void dismissInstallPrompt().catch((error) => console.warn('Could not save install prompt choice.', error));
  };

  const install = async () => {
    await promptInstall();
    dismiss();
  };

  return (
    <Modal open onClose={dismiss} size="sm" label="Install MyExamPrep">
      <ModalHead
        title="Install MyExamPrep"
        subtitle="Add it to your device for quick access."
        onClose={dismiss}
        leading={
          <span className="inline-flex size-11 items-center justify-center rounded-2xl border-2 border-ink bg-lime text-on-accent shadow-hard-sm">
            <Download size={20} />
          </span>
        }
      />
      <div className={`${modalBody} text-[0.94rem] font-semibold leading-normal text-ink-soft`}>
        <p>Install the app to open it from your home screen and keep it one tap away.</p>
        {isIOS && !canInstall ? (
          <div className="flex items-start gap-2.5 rounded-2xl border-2 border-dashed border-line bg-surface-soft p-3">
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl border-2 border-ink bg-paper text-link">
              <Share size={20} />
            </span>
            <p>
              Tap the <strong className="font-extrabold text-ink">Share</strong> button, then choose{' '}
              <strong className="font-extrabold text-ink">Add to Home Screen</strong>.
            </p>
          </div>
        ) : null}
        {!canInstall && !isIOS ? (
          <p>
            Open your browser menu and choose <strong className="font-extrabold text-ink">Install app</strong> or{' '}
            <strong className="font-extrabold text-ink">Add to Home Screen</strong>.
          </p>
        ) : null}
      </div>
      <div className={modalFoot}>
        <span className={footHint}>Opens from your home screen.</span>
        {canInstall ? (
          <button type="button" className={btn('primary')} onClick={() => void install()}>
            <Download size={16} /> Install app
          </button>
        ) : null}
        <button type="button" className={btn('paper')} onClick={dismiss}>
          {canInstall ? 'Not now' : 'Got it'}
        </button>
      </div>
    </Modal>
  );
}
