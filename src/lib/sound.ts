const GAME_OVER_SOURCES = [
  '/sounds/Eweeh-sound-effects.mp3',
  '/sounds/Funke.mp3',
  '/sounds/Jesu.mp3',
  '/sounds/foto.mp3',
];

const VOLUME = 0.7;

interface Track {
  audio: HTMLAudioElement;
  ready: boolean;
  unlocked: boolean;
}

let tracks: Track[] | null = null;
let bag: number[] = [];
let lastPlayed = -1;

function shuffleBag(): number[] {
  const next = (tracks ?? []).map((_, index) => index);
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  // Do not play the same sound twice in a row across two shuffles.
  if (next.length > 1 && next[0] === lastPlayed) {
    [next[0], next[1]] = [next[1], next[0]];
  }
  return next;
}

function nextTrackIndex(): number {
  if (!tracks || tracks.length === 0) return -1;
  if (bag.length === 0) bag = shuffleBag();
  const index = bag.shift()!;
  lastPlayed = index;
  return index;
}

function unlockTrack(track: Track) {
  if (track.unlocked) return;
  track.unlocked = true;
  const { audio } = track;
  const reset = () => {
    audio.pause();
    audio.currentTime = 0;
    audio.muted = false;
  };
  try {
    audio.muted = true;
    const attempt = audio.play();
    if (attempt) attempt.then(reset).catch(reset);
    else reset();
  } catch {
    reset();
  }
}

function stopAll() {
  if (!tracks) return;
  for (const track of tracks) {
    try {
      track.audio.pause();
      track.audio.currentTime = 0;
    } catch {
      // Ignore players that have no source yet.
    }
  }
}

/**
 * Download every game over sound into local blob URLs on first page load.
 * Playback then uses only local data, so the popup and sound stay in sync.
 */
export function preloadGameOverSounds() {
  if (typeof Audio === 'undefined' || typeof window === 'undefined') return;
  if (tracks) return;

  tracks = GAME_OVER_SOURCES.map((src) => {
    const audio = new Audio();
    audio.preload = 'auto';
    audio.volume = VOLUME;
    const track: Track = { audio, ready: false, unlocked: false };

    fetch(src)
      .then((response) => {
        if (!response.ok) throw new Error(`Could not load sound: ${src}`);
        return response.blob();
      })
      .then((blob) => {
        audio.src = URL.createObjectURL(blob);
        audio.load();
        track.ready = true;
      })
      .catch(() => {
        // Fall back to the direct URL so the sound still works if fetch fails.
        audio.src = src;
        audio.load();
        track.ready = true;
      });

    return track;
  });

  const events = ['pointerdown', 'keydown', 'touchstart'] as const;
  const unlockReady = () => {
    if (!tracks) return;
    let allReady = true;
    for (const track of tracks) {
      if (!track.ready) {
        allReady = false;
        continue;
      }
      unlockTrack(track);
    }
    if (allReady) {
      events.forEach((event) => window.removeEventListener(event, unlockReady, true));
    }
  };
  events.forEach((event) => window.addEventListener(event, unlockReady, { capture: true, passive: true }));
}

function playTrack(track: Track | undefined) {
  if (!track || !track.ready) return;
  stopAll();
  try {
    track.audio.muted = false;
    track.audio.currentTime = 0;
    const attempt = track.audio.play();
    if (attempt) attempt.catch(() => {});
  } catch {
    // Sound is a nice extra. The game still works when audio is blocked.
  }
}

/** Play a random game over sound. Call this in the same action that opens the popup. */
export function playGameOverSound() {
  if (!tracks) preloadGameOverSounds();
  if (!tracks || tracks.length === 0) return;
  playTrack(tracks[nextTrackIndex()]);
}

/** Play the Eweeh sound from local data. Used for each miss in a topic test. */
export function playEweehSound() {
  if (!tracks) preloadGameOverSounds();
  playTrack(tracks?.[0]);
}
