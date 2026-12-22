import { useEffect, useState } from 'react';
import { Download, Share } from 'lucide-react';
import { Modal, ModalHead } from './ui';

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
          <span className="install-badge">
            <Download size={20} />
          </span>
        }
      />
      <div className="modal-body install-prompt-body">
        {isIOS ? (
          <div className="install-steps">
            <span className="install-step-icon">
              <Share size={20} />
            </span>
            <p>
              On iPhone or iPad, tap the <strong>Share</strong> button, then choose <strong>Add to Home Screen</strong>.
            </p>
          </div>
        ) : (
          <p>
            Open your browser menu and choose <strong>Install app</strong> or <strong>Add to Home Screen</strong>. On a
            computer, look for the install icon in the address bar.
          </p>
        )}
      </div>
      <div className="modal-foot">
        <span className="foot-hint">Works offline too.</span>
        <button type="button" className="btn btn-primary" onClick={onClose}>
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
          className="icon-btn install-icon-btn"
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
        className={`btn btn-paper btn-sm install-btn ${full ? 'btn-block' : ''}`}
        onClick={() => void handleClick()}
      >
        <Download size={16} />
        Install app
      </button>
      <InstallHelp open={helpOpen} onClose={() => setHelpOpen(false)} isIOS={isIOS} />
    </>
  );
}

const INSTALL_PROMPT_KEY = 'myexamprep:install-prompt-dismissed';

export function InstallPrompt() {
  const { canInstall, installed, isIOS, promptInstall } = usePwaInstall();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (installed || (!canInstall && !isIOS) || typeof window === 'undefined') return;
    try {
      if (window.localStorage.getItem(INSTALL_PROMPT_KEY)) return;
    } catch {
      // Ignore blocked storage.
    }
    const timer = window.setTimeout(() => {
      if (document.querySelector('.modal-backdrop')) return;
      setOpen(true);
    }, 7000);
    return () => window.clearTimeout(timer);
  }, [canInstall, installed, isIOS]);

  if (!open) return null;

  const dismiss = () => {
    try {
      window.localStorage.setItem(INSTALL_PROMPT_KEY, '1');
    } catch {
      // Ignore blocked storage.
    }
    setOpen(false);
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
          <span className="install-badge">
            <Download size={20} />
          </span>
        }
      />
      <div className="modal-body install-prompt-body">
        <p>
          Install the app to open it from your home screen, keep your progress close and use it offline.
        </p>
        {isIOS && !canInstall ? (
          <div className="install-steps">
            <span className="install-step-icon">
              <Share size={20} />
            </span>
            <p>
              Tap the <strong>Share</strong> button, then choose <strong>Add to Home Screen</strong>.
            </p>
          </div>
        ) : null}
        {!canInstall && !isIOS ? (
          <p>
            Open your browser menu and choose <strong>Install app</strong> or <strong>Add to Home Screen</strong>.
          </p>
        ) : null}
      </div>
      <div className="modal-foot">
        <span className="foot-hint">Works offline too.</span>
        {canInstall ? (
          <button type="button" className="btn btn-primary" onClick={() => void install()}>
            <Download size={16} /> Install app
          </button>
        ) : null}
        <button type="button" className="btn btn-paper" onClick={dismiss}>
          {canInstall ? 'Not now' : 'Got it'}
        </button>
      </div>
    </Modal>
  );
}
