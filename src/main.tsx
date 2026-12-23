import { createRoot } from 'react-dom/client';
import '@fontsource-variable/fredoka';
import '@fontsource-variable/nunito';
import './index.css';
import App from './App';
import { preloadGameOverSounds } from './lib/sound';
import { initTheme } from './lib/theme';

function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return;

  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloading = false;

  // A new service worker takes control after an update. Reload once so the page shows the new build.
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading) return;
    reloading = true;
    window.location.reload();
  });

  const register = () => {
    navigator.serviceWorker
      .register('/sw.js', { scope: '/', updateViaCache: 'none' })
      .then((registration) => {
        const checkForUpdate = () => {
          if (document.visibilityState !== 'visible') return;
          registration.update().catch(() => {});
        };
        window.setTimeout(checkForUpdate, 1500);
        window.setInterval(checkForUpdate, 60_000);
        document.addEventListener('visibilitychange', checkForUpdate);
        window.addEventListener('online', checkForUpdate);
      })
      .catch((error) => console.warn('Service worker registration failed. The app still works online.', error));
  };

  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, { once: true });
}

initTheme();
preloadGameOverSounds();
registerServiceWorker();

createRoot(document.getElementById('root')!).render(<App />);
