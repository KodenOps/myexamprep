# MyExamPrep

**JAMB prep that feels like play.** A playful, installable PWA for Nigerian JAMB candidates: build a daily streak, log what you learn, take topic checks, sit full 240-question mock exams, play a pop-up Daily Spark quiz, and check the 2027 JAMB syllabus.

> MyExamPrep is an independent practice tool. It is **not affiliated with JAMB** and does not produce official scores. Always check the current JAMB brochure and reading list.

---

## What is inside

- **Daily streaks** — a day counts only when you log something you learned **and** finish its 5-question topic check on the same day. Home shows today's two-step mission, a 7-day strip and a 5-week calendar.
- **Full mock exam** — 4 subjects (Use of English is compulsory), **60 questions per subject = 240 questions**, 120 minutes, question map, flagging, auto-submit when time runs out, and detailed answer review. Each subject is scaled to 100 and added to a **/400 practice estimate**.
- **Anonymous identity** — no sign-up. Pick a username and avatar. A random device key (localStorage), a SHA-256 browser fingerprint and a SHA-256 hash of the public IP identify the learner; raw values are never stored.
- **Daily Spark pop-up** — 10 questions across the learner's 4 subjects, shown once per day on Home, with instant feedback and a recorded score.
- **Topic tests** — a section on Learn lists every topic of the selected subject. Each test asks up to 10 questions from that topic only and ends with a score out of 100%. If a topic has fewer than 10 questions, the test uses all of them.
- **Guidelines & Syllabus** — the exam rules plus the full 2027 JAMB topic list for Use of English, Biology, Chemistry and Physics, in-app and free. Each subject has a one-tap PDF download.
- **Progress page** — streak calendar, subject mastery, mock exam history, Daily Spark history and topic-check history.
- **PWA** — installable, offline-ready service worker, manifest, maskable icons and bundled fonts.
- **857-question bank** across 8 subjects: English (92), Mathematics (69), Physics (173), Chemistry (133), Biology (155), Economics (77), Government (77), Literature in English (81). English, Biology, Chemistry and Physics follow the 2027 JAMB syllabi; Mathematics, Economics, Government and Literature remain general JAMB practice.

### The crew

Koko (English parrot), Numi (Maths robot), Newton (Physics fox), Kemi (Chemistry axolotl), Bibi (Biology frog), Moni (Economics squirrel), Zuri (Literature owl) and Tobi (Government tortoise) guide the learner through the app. Each has a voice, an avatar and a matching study guide.

---

## Tech stack

- **Vite 8** + **React 19** + **TypeScript**
- **React Router** for pages
- **lucide-react** icons
- **@supabase/supabase-js** for optional Postgres sync
- **vite-plugin-pwa** (Workbox) for the service worker and manifest
- `pdf-lib` + `sharp` used only by the asset build script
- Fonts bundled with `@fontsource-variable` (Fredoka and Nunito)

---

## Quick start

```bash
npm install
npm run dev       # http://127.0.0.1:5173
npm run build     # typecheck + production build to dist/
npm run preview   # serve the production build on http://127.0.0.1:4173
```

The app works fully **without any backend** — progress is saved in `localStorage` under `myexamprep:state:v1`.

### Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite dev server on `127.0.0.1` |
| `npm run build` | Run `tsc --noEmit` and build the PWA to `dist/` |
| `npm run preview` | Preview the production build |
| `npm run syllabus` | Rebuild the 4 syllabus PDFs from `src/data/syllabus.ts` into `public/syllabus/` |
| `npm run check:bank` | Validate the question bank and simulate 25 exams, quizzes and topic checks |
| `npm run assets` | Optimise mascot and icon images into `public/` |

---

## Project layout

```
public/
  icons/            PWA icons (192, 512, maskable)
  mascots/          Character illustrations (WebP)
  syllabus/         4 generated syllabus PDFs
scripts/
  build-syllabus.ts     Generates the syllabus PDFs with pdf-lib
  optimize-assets.mjs   Optimises mascots/icons
  validate-bank.ts      Question-bank validation + simulations
src/
  components/       AppShell, modals, UI primitives
  data/
    questions/      Typed question bank per subject + samplers
    syllabus.ts     2027 JAMB syllabus topics per subject
    subjects.ts     Subjects, mascots, constants
  lib/              Date/streak, device identity, stats, Supabase, sync
  pages/            Onboarding, Home, Learn, Exam, ExamResult, Guidelines, Progress
  store/            AppStore (local-first state + cloud sync queue)
  styles/           Design system and page styles
supabase/
  schema.sql        Tables, RLS policies and grants for device-scoped sync
```

---

## How streaks work

- `addLearningLog` saves a note with a subject, topic, confidence and local date.
- Saving a note opens a **5-question topic check** for that topic.
- `activeDaysFromState()` returns a day only when a learning log **and** a topic attempt both exist for that date. `calcStreak` walks back from today (or yesterday) over those active days.
- Every Daily Spark, topic check and mock exam is recorded and shown on the Progress page.

---

## Mock exam scoring

- The bank samples **60 random questions per chosen subject** (English first) — `pickExamQuestions()`.
- The runner shows one question at a time, a countdown, a question map, flags and a review-before-submit dialog. When the timer reaches zero, the exam submits automatically.
- After submit, each subject is marked out of 60 and scaled to 100: `round(correct / 60 * 100)`. The four scaled scores are added for a **/400 JAMB-style practice estimate**. This is a study aid, not an official JAMB score.

---

## Anonymous identity and optional Supabase sync

### On-device identity

1. **Device key** — `crypto.randomUUID()` stored in localStorage (`myexamprep:device-key:v1`) and sent as the `x-device-key` header.
2. **Browser fingerprint** — SHA-256 of non-identifying browser traits (user agent, language, platform, CPU/memory hints, screen, time zone). Only the hash is kept.
3. **IP hash** — the public IP is read from `https://api.ipify.org` and immediately hashed with SHA-256. The raw IP is never stored. If the lookup fails or times out (4.5 s), sync still works with the device key and fingerprint.

### Enabling Postgres (Supabase)

Sync is optional. To turn it on:

1. Create a free Supabase project.
2. Open **SQL Editor** and run [`supabase/schema.sql`](supabase/schema.sql). It creates `profiles`, `learning_logs`, `topic_attempts`, `exam_attempts`, `daily_quiz_attempts`, plus row-level security so a device can only read and write rows where `device_key` matches its `x-device-key` header.
3. Copy `.env.example` to `.env` and fill in:

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

4. Restart the dev server or rebuild.

When configured, `AppStore` pulls the device's cloud snapshot on load, merges records by `id`, and pushes changes with debounced idempotent upserts. If the cloud request fails, progress stays safe locally and the sidebar shows "Saved locally".

> Without the two env values, the app runs **local-only**. Cloud sync code and schema are included, but a live Supabase project was not connected in this build, so sync has not been tested against a real database.

> The schema uses the public anon key with device-scoped RLS. It is meant for low-stakes learning records, not for sensitive data or real authentication.

---

## Guidelines & Syllabus

`src/data/syllabus.ts` holds the exam rules and the 2027 JAMB topics for Use of English, Biology, Chemistry and Physics, taken from the uploaded syllabi. Open a subject to read its sections, topics and notes; Use of English also shows the paper structure and question counts. Each card and each syllabus window has a download link. `scripts/build-syllabus.ts` lays the same content out as an A4 PDF with `pdf-lib` and writes it to `public/syllabus/`. Run `npm run syllabus` after you change the data. Mathematics, Economics, Government and Literature in English have no uploaded syllabus yet, so the page does not list them. The page carries a "check the current JAMB brochure" disclaimer.

---

## PWA

- `vite-plugin-pwa` generates `sw.js` and `manifest.webmanifest` at build time with `registerType: 'autoUpdate'`.
- The manifest sets standalone display, the purple `#6c4cf1` theme colour, cream background and 192/512/maskable icons.
- Workbox precaches the app shell, fonts, mascots and icons, with SPA navigation fallback to `index.html`.
- The sidebar shows an **Install app** button when the browser fires `beforeinstallprompt`.
- Serve the built `dist/` over HTTPS (or localhost) for installability and service-worker registration. On static hosts, rewrite unknown routes to `/index.html` for deep links such as `/exam/results/:id`.

---

## Notes

- The target audience is not labelled anywhere inside the app. The tone, illustrations and interactions are designed to feel friendly and game-like for secondary-school and university-entry learners.
- Daily quiz pop-up logic: a fresh 10-question Spark opens on Home once per local day until it has been completed or dismissed; it can be replayed any time from the sidebar, Home or Progress.
- Records are capped locally (250 learning logs, 200 topic checks, 30 mock exams, 120 quizzes) to keep storage small.

---

## License

MIT — see [LICENSE](LICENSE).
