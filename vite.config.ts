import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: null,
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'MyExamPrep — JAMB Prep That Feels Like Play',
        short_name: 'MyExamPrep',
        description:
          'Build a daily streak, log what you learn, take topic checks, sit 180-question mock JAMB exams and check the 2027 syllabus.',
        theme_color: '#6c4cf1',
        background_color: '#fff8ed',
        display: 'standalone',
        orientation: 'portrait-primary',
        start_url: '/',
        scope: '/',
        categories: ['education', 'productivity'],
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Only cache stable assets that rarely change between deployments.
        // App code, HTML, question data, syllabus PDFs and user data are not cached.
        globPatterns: ['icons/**/*.png', 'mascots/**/*.webp', 'sounds/**/*.mp3', 'assets/*.woff2'],
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        cleanupOutdatedCaches: true,
        skipWaiting: true,
        clientsClaim: true,
        // index.html is not cached, so do not bind a navigation fallback to it.
        navigateFallback: null,
      },
    }),
  ],
  server: { port: 5173, strictPort: false },
  preview: { port: 4173, strictPort: false },
});
