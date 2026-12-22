const GAME_OVER_SOUND = '/sounds/game-over-buzzer.wav';

let buzzer: HTMLAudioElement | null = null;
let unlocked = false;

/** Download the buzzer early and unlock playback on the first touch or key press. */
export function preloadGameOverSound() {
  if (typeof Audio === 'undefined') return;
  if (!buzzer) {
    buzzer = new Audio(GAME_OVER_SOUND);
    buzzer.preload = 'auto';
    buzzer.volume = 0.7;
    buzzer.load();
  }

  const unlock = () => {
    if (unlocked || !buzzer) return;
    unlocked = true;
    buzzer.muted = true;
    const attempt = buzzer.play();
    const reset = () => {
      if (!buzzer) return;
      buzzer.pause();
      buzzer.currentTime = 0;
      buzzer.muted = false;
    };
    if (attempt) attempt.then(reset).catch(reset);
    else reset();
  };

  const events = ['pointerdown', 'keydown', 'touchstart'] as const;
  const onFirstGesture = () => {
    unlock();
    events.forEach((event) => window.removeEventListener(event, onFirstGesture, true));
  };
  events.forEach((event) => window.addEventListener(event, onFirstGesture, { capture: true, once: true }));
}

/** Play the buzzer. Call this from the action that opens the game over popup. */
export function playGameOverSound() {
  if (!buzzer) preloadGameOverSound();
  if (!buzzer) return;
  try {
    buzzer.muted = false;
    buzzer.currentTime = 0;
    const attempt = buzzer.play();
    if (attempt) attempt.catch(() => {});
  } catch {
    // Sound is a nice extra. The game still works when audio is blocked.
  }
}
