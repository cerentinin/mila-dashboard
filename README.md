# Who needs you this week — DA101 teacher dashboard

A working prototype that helps Mila Novak answer, in about 15 minutes between lectures:

> **Who is falling behind, why, and what should I do about it this week?**

**Live prototype: https://mila-dashboard-eight.vercel.app**

It reads the course export (`src/data/course.json`) directly in the browser. No backend, no login. "Now" is the snapshot time in the data: **Wednesday 28 October 2026, 10:00 (week 8 of 14)**.

- Process log (decisions, prompts, AI mistakes, time): [PROCESS.md](PROCESS.md)
- Wireframe history (v1 → v12): [docs/wireframes/](docs/wireframes/)

## How to run it

```bash
npm install
npm run dev        # open the URL it prints (usually http://localhost:5173)
```

Other commands: `npm run build` (production build into `dist/`), `node scripts/check.mjs` (prints the engine's view of every student), `node scripts/check-recommend.mjs` (prints the text and action generated for each flagged student).

## What "falling behind" means here

Grades follow the course policy in `data/README.md`: quizzes 20% (best of two attempts, lowest quiz dropped), assignments 30% (late penalty already applied in the data), midterm 20%, final project 30%, pass mark 50%. Practice sets don't count. The current grade is the weighted average of everything due so far, re-scaled to the categories that have started.

A student is flagged in one of three tiers, checked in this order:

| Tier | Rule | Why this rule |
|---|---|---|
| **Critical** | Current grade below 50%, **or** no activity on the platform for 14+ days | Below the pass mark is the clearest, most measurable signal. A student who has disappeared needs contact before the grade shows it |
| **Warning** | Passing, but **any** of: missing graded work worth 5%+ of the final grade; late on 2+ assignments; within 10 points of the pass mark | Missing work is weighed by what it costs (a missed midterm is 20%, a missed quiz 2.9%), not counted. Students at 55% are one bad assessment from failing, with A3 and Q7 due this week |
| **Trending down** | Passing, no warning, but platform activity fell by half (last 2 complete weeks vs first 4) **and** recent scores dropped 10+ points or the grade is under 65% | Catches students early, before the grade falls. Last term two failing students were only noticed in week 13 |

**Activity alone never flags anyone.** A student at 90% who is online less isn't falling behind.

Each flagged student gets one short reason, one line of why, and **one action that uses Mila's real levers** from the brief: book office hours, email the student, ask the TA to follow up (when that TA's lab comes before the next deadline), or change something in the course (Q4: ask the TAs to revisit the topic in labs). Offering an extension is the one lever no rule uses yet. Rules are in `src/lib/recommend.js`.

**What changed since last week** is shown too (New / Worse / Better), because Mila's real fear is missing someone. The engine rebuilds the course as it was on 21 October using `submitted_at` and `graded_at`, and compares tiers.

### Data decisions (the messy parts)

| What's in the data | What I decided |
|---|---|
| Amara Nwosu (S028) enrolled 30 Sep, after Q1, Q2 and A1 were due | Items due before a student enrolled are not counted (not "missing"). She is on track at 73.8% |
| Nemanja Pavlović (S023) withdrew 5 Oct | Left out of every list and average; shown behind "1 withdrawn · View" |
| Aleksandra (S008) M1 excused, make-up on 4 Nov | Excused items are left out of the grade; the make-up date is shown on her row |
| Submissions with status `submitted` but no grade (6 × A2, 11 days old) | Not counted as missing and not as zero. Shown as "A2 · ungraded" and surfaced as Mila's own task in the summary |
| Some quiz rows have 2 attempts (one lower than the first) | Best attempt counts |
| Scores above max points (e.g. 104/100) | Kept as awarded (bonus points) |
| Two students named **Ana Jovanović** (S001 in G1, S017 in G2) | Student IDs are shown in the list so Mila contacts the right one |
| The current week (8) has only 2.5 days of activity | Activity trends use complete weeks only (1–7); otherwise everyone looks like they dropped |
| Missing quizzes covered by the lowest-quiz drop | Shown faded and struck through: they have no effect on the grade |
| Q4 averaged 43% across the class (other quizzes 72–77%) | Treated as a class-wide topic problem, with a "change something in the course" action, not as 21 individual problems |
| No TA email addresses in the data | TA actions open the mail app with subject and body ready, recipient empty. No invented addresses |
| Last week's state is rebuilt from timestamps | Approximation: `last_active_at` is one latest timestamp, so last week's "last active" date is estimated |

## What I left out, and why

- **Pre-filled emails for every case and a "done" state after an action.** The brief says sending real messages isn't needed, and Mila only has to leave knowing who to contact and what to do. Emails open with a subject (and a body for TA and office-hours requests); nothing tracks what was sent
- **Gradebook, Students and Schedule pages.** One flow done well; they are shown muted in the menu ("Not part of this prototype")
- **A course timeline / item view on the dashboard.** Tried three versions; every fact it showed was already where Mila acts on it (see PROCESS.md, Key interface decisions)
- **A separate "Dashboard" page.** The brief asks for no landing page, so Mila lands on the answer
- **Any chatbot or "ask AI" feature.** Out of scope by the brief. The summary is generated by rules from the data, not by a language model; in a real product this is where an LLM could write it
- **Mobile layout, auth, real email sending, history across many weeks** (only last week vs this week)

## Tech

React + Vite, plain CSS. Fonts via `@fontsource` (Figtree, Caveat, Architects Daughter, Inter). Icons and decorations exported from the Figma design into `src/assets/figma/`.

```
src/lib/engine.js       grading policy, risk tiers, last-week comparison
src/lib/recommend.js    short reason, one-line why, action per student, summary
src/components/         Sidebar, Header, Summary, Sections (sticky notes), StudentTable
src/data/course.json    the course export (also in data/ as CSVs)
```
