# MyExamPrep

**JAMB prep that feels like play.** A playful, installable PWA for Nigerian JAMB candidates: build a daily streak, log what you learn, take topic checks, sit weighted 180-question mock exams, play a pop-up Daily Spark quiz, and check the 2027 JAMB syllabus.

> MyExamPrep is an independent practice tool. It is **not affiliated with JAMB** and does not produce official scores. Always check the current JAMB brochure and reading list.

---

## What is inside

- **Daily streaks** — a day counts only when you log something you learned **and** finish its 5-question topic check on the same day. Home shows today's two-step mission, a 7-day strip and a 5-week calendar.
- **Full mock exam** — 4 subjects (Use of English is compulsory), **60 English questions plus 40 for each of the other three subjects = 180 questions**, 120 minutes, question map, flagging, auto-submit when time runs out, and detailed answer review. English follows the 2027 syllabus section counts, including 10 questions on *Wounds to Wings*. Each subject is scaled to 100 and added to a **/400 practice estimate**.
- **Username + PIN login** — create an account with a username, a 6-digit PIN, an avatar and 4 subjects. Log in on any device to get the same profile and progress. No email is needed.
- **Daily Spark pop-up** — 10 questions across the learner's 4 subjects, shown once per day on Home, with instant feedback and a recorded score.
- **Topic tests** — a section on Learn lists every topic of the selected subject. Each test asks up to 10 questions from that topic only and ends with a score out of 100%. If a topic has fewer than 10 questions, the test uses all of them.
- **Tutorial videos** — every topic on Learn has a YouTube tutorial, with a subject-level fallback when a topic has no exact match. AOC also has a video playlist for all 25 subjects.
- **Duel Arena** — open a live quiz room for up to 4 learners, invite friends by username, accept invites and play timed questions with a speed bonus. The server keeps score, places players on a podium and records every result on a public leaderboard. The room host picks one of their 4 profile subjects, and sets the question count, seconds per question, base points and speed bonus when opening the room; they can change the rules while the room is waiting.
- **Admin panel** — learners have the `learner` role. An admin can open `/admin` to see sign-ups, logins, page views, learning logs, topic checks, exam attempts, Daily Sparks, flashcard sessions, duel rooms, duel answers, duel results and syllabus downloads, and can change another account's role.
- **Guidelines & Syllabus** — the exam rules plus the full 2027 JAMB topic list for Use of English, Biology, Chemistry and Physics, in-app and free. Each subject has a one-tap PDF download.
- **Progress page** — streak calendar, subject mastery, mock exam history, Daily Spark history and topic-check history.
- **PWA** — installable service worker that caches only stable assets, manifest, maskable icons and bundled fonts.
- **857-question bank** across 8 subjects: English (92), Mathematics (69), Physics (173), Chemistry (133), Biology (155), Economics (77), Government (77), Literature in English (81). English, Biology, Chemistry and Physics follow the 2027 JAMB syllabi; Mathematics, Economics, Government and Literature remain general JAMB practice.

### The crew

Koko (English parrot), Numi (Maths robot), Newton (Physics fox), Kemi (Chemistry axolotl), Bibi (Biology frog), Moni (Economics squirrel), Zuri (Literature owl) and Tobi (Government tortoise) guide the learner through the app. Each has a voice, an avatar and a matching study guide.

---

## Tech stack

- **Vite 8** + **React 19** + **TypeScript**
- **React Router** for pages
- **lucide-react** icons
- **@supabase/supabase-js** for all user data in Supabase Postgres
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

The app stores all user data in Supabase Postgres. Run [`supabase/schema.sql`](supabase/schema.sql), add the two Supabase values below to `.env`, then start the app:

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
  lib/              Date/streak, session, stats, Supabase, sync
  pages/            Onboarding, Home, Learn, Aoc, Duel, Exam, ExamResult, Guidelines, Progress, Admin
  store/            AppStore (loads and saves all user data through Supabase)
  styles/           Design system and page styles
supabase/
  schema.sql        Tables, RLS policies, login functions and grants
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

## Login and Supabase data

### How login works

1. **Sign up** — pick a username, a 6-digit PIN, an avatar and 4 subjects. The app calls the `sign_up` database function. The database stores the PIN only as a bcrypt hash.
2. **Log in** — the app calls the `log_in` database function with the username and PIN. On success, it gets a random session token. The token is kept in `sessionStorage` (`myexamprep:session:v1`) and sent as the `x-session-token` header. It clears when the tab closes.
3. **Cross-device progress** — every row is keyed by the lower-case username. Log in on another device to load the same profile, logs, attempts, quizzes and flashcards.
4. **No localStorage** — the app does not use `localStorage`. It keeps no user data or progress in the browser.

### Setting up Postgres (Supabase)

Supabase is required. All user data lives in the database: profile, theme choice, install prompt choice, quiz prompt date, learning logs, topic checks, mock exams, Daily Sparks and flashcard sessions.

1. Create a free Supabase project.
2. Open **SQL Editor** and run [`supabase/schema.sql`](supabase/schema.sql). It creates `profiles`, `sessions`, `activity_events`, `learning_logs`, `topic_attempts`, `exam_attempts`, `daily_quiz_attempts`, `flashcard_sessions` and the duel tables (`duel_rooms`, `duel_players`, `duel_invites`, `duel_answers`, `duel_results`), plus the account functions, the admin functions, the duel functions (`duel_state`, `duel_create_room`, `duel_update_room_settings`, `duel_invite`, `duel_respond_invite`, `duel_leave_room`, `duel_start_room`, `duel_answer`) and row-level security so an account can only read and write its own rows. It also adds the `learner`/`admin` role to `profiles`. Run the script again after schema updates.
3. Copy `.env.example` to `.env` and fill in:

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

4. Restart the dev server or rebuild. Add the same two values to the deployment environment (for example, Vercel project settings).

On load, `AppStore` checks the saved session token and reads the profile and records for that account from Supabase. Each change writes to the database before the screen shows it as saved. If a request fails, the screen shows an error and lets the user try again. No user data is stored in localStorage or the service worker cache.

### Admin panel

Every account starts with the `learner` role. Open `/admin` while no admin exists to claim the first admin account. After that, an admin can open the panel from the sidebar or the profile menu and change other accounts between `learner` and `admin`. Admin data is read through SECURITY DEFINER functions that check `is_admin()`; PIN hashes and session tokens are never returned. Admins cannot demote themselves.

> The schema uses the public anon key with session-scoped RLS. A 6-digit PIN is short, so use this for low-stakes learning records, not for sensitive data.

> Upgrading from the device-key version: `schema.sql` removes the old device-keyed tables once because those rows have no PIN and cannot log in. Run the new schema, then create an account.

---

## Guidelines & Syllabus

`src/data/syllabus.ts` holds the exam rules and the 2027 JAMB topics for Use of English, Biology, Chemistry and Physics, taken from the uploaded syllabi. Open a subject to read its sections, topics and notes; Use of English also shows the paper structure and question counts. Each card and each syllabus window has a download link. `scripts/build-syllabus.ts` lays the same content out as an A4 PDF with `pdf-lib` and writes it to `public/syllabus/`. Run `npm run syllabus` after you change the data. Mathematics, Economics, Government and Literature in English have no uploaded syllabus yet, so the page does not list them. The page carries a "check the current JAMB brochure" disclaimer.

---

## PWA

- `vite-plugin-pwa` generates `sw.js` and `manifest.webmanifest` at build time with `registerType: 'autoUpdate'`.
- The manifest sets standalone display, the purple `#6c4cf1` theme colour, cream background and 192/512/maskable icons.
- Workbox precaches only stable assets: icons, mascots, sounds and fonts. App HTML, JavaScript and CSS (including the question bank), syllabus PDFs and user data are not cached, so new deployments load from the network.
- `vercel.json` rewrites app routes to `/index.html` for deep links such as `/exam/results/:id`.
- The sidebar shows an **Install app** button when the browser fires `beforeinstallprompt`.
- Serve the built `dist/` over HTTPS (or localhost) for installability and service-worker registration.

---

## Notes

- The target audience is not labelled anywhere inside the app. The tone, illustrations and interactions are designed to feel friendly and game-like for secondary-school and university-entry learners.
- Daily quiz pop-up logic: a fresh 10-question Spark opens on Home once per local day until it has been completed or dismissed; the prompt date is stored in the profile. It can be replayed any time from the sidebar, Home or Progress.
- The database keeps all records. The app loads the latest 250 learning logs, 200 topic checks, 30 mock exams, 120 quizzes and 50 flashcard sessions into view.

---

## License

MIT — see [LICENSE](LICENSE).
