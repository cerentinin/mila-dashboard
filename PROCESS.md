# PROCESS.md — AI process log

**Take-home:** AI-Native Product Designer · **Dates:** 18–20 December 2026 · **Total time:** ~6 h 40 min (over the 6-hour budget, see [Time](#time))

Live prototype: https://mila-dashboard-eight.vercel.app · Wireframes v1–v12: [`docs/wireframes/`](docs/wireframes/)

---

## Tools, and what I used them for

| Tool | Used for |
|---|---|
| **Claude** (main chat) | Everything except the visual design: reading the brief and data, the grading/risk engine, product discussions, wireframes v1–v12 and the React prototype |
| **Claude + Figma MCP connector** (a second chat) | I gave it wireframe v12 and visual references; it built the first visual draft directly in Figma |
| **Figma** | I reworked that draft myself into the final design |
| **Pinterest** | Visual inspiration (notebook / FigJam feel) |
| **Figma MCP connector** (main chat) | Claude read my final frame and exported the exact SVGs (arrow, corner folds, icons) into the code |
| **GitHub, Vercel** | Public repo and hosting |

## 5 key prompts

I wrote my prompts in Turkish. They are translated here as literally as possible, with nothing added or removed.

1. **Questioning the stat row** → removed it
   > "We don't want the user to scroll up there anyway. Up there it says critical 3, warning 5, trending down 2, on trend 21. I mean, this is a very classic stat row, and the user can't take any action here. So do we even need to see it? I'm not sure."

2. **Actions louder than risk** → in the list, status became the loudest element and actions became quiet links
   > "I mean, in the list, for example, I see 'schedule' more than the fact that a person is critical, my eye goes to it. Because they're bigger. I don't want this. I mean, the action of someone in warning looks bigger to my eye than the person in critical."

3. **Testing against the brief's 15-minute goal** → actions mapped to Mila's real levers, and 4 students handed to the TA
   > "Here, do you think Mila can really understand, in 15 minutes, what she will do this week and who is falling behind?"

4. **Accessibility** → every status got its own icon shape
   > "Here, we coded only with colors. For people who are color-blind, just green and red may not be a sufficient warning. So you can add a small icon here. I think you should also add this to the product decisions, it's important for accessibility."

5. **Starting the visual design** (second Claude chat with the Figma MCP connector, wireframe v12 and my reference images attached)
   > "the attached wireframe is a teacher dashboard, I want it to have a bit of a notebook feel and be like FigJam's visual world, I've added the visual examples I want. The cards could be like note stickers etc."

More of my prompts, one row per wireframe version, are in [Wireframe evolution](#wireframe-evolution).

## What I did by hand

- Every product decision and critique below. Where AI proposed something, it says whether I accepted or rejected it
- Visual inspiration on Pinterest
- Reworked Claude's first Figma draft: fewer colors and decorations so status reads first, while keeping it playful
- Exported and uploaded Mila's photo
- Caught visual mismatches between the prototype and my Figma design (the "start here" arrow, sticky corners and tilts, the week sticker hidden behind a card)
- Signed in to GitHub, Google and Vercel, entered the verification codes, and installed the Claude GitHub App (only for this repo)

---

## Where the AI got it wrong, and how I noticed

| What the AI did | How it was noticed | Fix |
|---|---|---|
| Flagged Maria Konstantinidou (90.5%) as a warning only because her activity dropped | I questioned it: a student at 90% isn't falling behind | Activity alone never flags anyone; it only counts with falling scores or a low grade |
| Counted missing items instead of weighing them | I pointed out that a missed midterm (20%) matters more than three quizzes | Missing work is weighed by its share of the final grade |
| Wrote "Introduction to Statistics" as the course title in every wireframe | Loading the real data | The course is Data Analysis 1 (DA101); the prototype reads the title from the data |
| Assumed A3 and Q7 were due on Thursday | Loading the real data | They're due Sunday 1 November, 23:59; deadlines are read from the data |
| Put wrong grades in the wireframes from an early rough analysis (Daniel at 53%, real 70.6%; Amara as a warning, real 73.8%) | Building the engine on the real data | Grades come from a tested engine; 4 students checked by hand against an independent script |
| Labelled Ana Jovanović (S017) "Low quizzes" in the Figma draft | Checking every text in the design against the data | Her quizzes, assignments and midterm are all 53–57%: "Low across the board" |
| Imitated the Figma arrow and sticky corners with CSS, because Figma's file server was blocked | I compared the prototype with my design | AI exported the exact vectors from Figma through the connector |
| Shifted the sticky-note tilt pattern between sections, so some cards leaned the wrong way | I compared the prototype with my design | Each card's angle read from Figma |
| Put the week sticker behind the next-step card | I noticed it in the prototype | Fixed the layering |
| Tested everything at 1440px only | Final check against the brief ("Mila uses it on her laptop") | At 1280–1366px the cards fell into one column and the page scrolled sideways; fixed for laptop widths |

---

## How I framed "falling behind"

I started from five signals in priority order (grade below 50%, missing work, several signals together, late pattern, activity decline) and turned them into three tiers. The rules are in the README and in `src/lib/engine.js`.

- **Grade below the pass mark comes first.** It's the clearest, most measurable signal; the others warn about it earlier
- **Missing work is weighed, not counted.** A missed midterm is 20% of the final grade, a missed quiz 2.9%. *(My idea; AI first counted items.)*
- **Activity alone never flags anyone.** It only matters together with falling scores or a low grade. *(I changed AI's first rule.)*
- **"Trending down" for early warning.** My first list was purely reactive. AI pushed back: some students would only show up once they were already failing. I kept my order and added a third tier for passing students whose activity halved and scores dropped
- **Within 10 points of the pass mark is a warning.** With real data, three students at 55–56% weren't flagged at all, yet one bad assessment could tip them under, with A3 and Q7 due this week. *(AI noticed the gap; I approved the rule.)*
- **Data states are handled, not hidden:** items due before a late enrollment don't count (Amara), excused items are left out (Aleksandra), the withdrawn student is listed separately, ungraded work is Mila's task rather than the student's problem
- **Show what changed since last week.** The brief says Mila is never sure she caught everyone. The engine rebuilds the course as it was on 21 October from `submitted_at` and `graded_at`: 2 new, 1 worse, 1 better, "the other 22 are still on track". *(My idea; AI argued for a summary line and row tags instead of a separate block, and I agreed.)*

## Key interface decisions

- **Removed the stat row.** Mila couldn't act on it and it repeated the cards. The counts moved to the section headers and the summary. *(My critique.)*
- **Three sections side by side, priority left to right:** Critical → Warning → Trending down, like a triage board. *(My idea.)*
- **Sections are an action queue; the list is a status register.** In the sections, each student has one action. In the list, status is the loudest element and actions are quiet links. *(My decision; AI proposed the text links.)*
- **Rows as simple as possible.** Grade in a fixed column, avatar, name, a 1–2 word reason, then the action, read left to right: how they're doing → who → why → what to do. The full reason is one more line on the card. *(My critiques over four rounds; I rejected AI's version with charts as too data-heavy.)*
- **Actions use Mila's real levers.** Re-reading the brief, AI pointed out it lists exactly what she can do: office hours, write, ask a TA, give an extension, change the course. Labels became "Book office hours", "Email", "Ask Selin". Selin's lab is tomorrow, before the A3 deadline, and 4 of the 9 students are in her group, so the summary says "You handle 5; the other 4 are in G2". *(AI's suggestion; I approved it and cut what happens after a click.)*
- **Missing work as weighted chips.** Midterm solid red, assignment light red, quiz grey; a dropped quiz faded and struck through; ungraded work dashed. *(My critique that "Missing: 4" said nothing; AI proposed the chips.)*
- **TA filter as Jira-style avatars,** not a generic "Group" dropdown. *(I rejected AI's dropdowns.)*
- **Removed the timeline.** I redesigned it three times (filter, popover, read-only strip). It always looked clickable, and every fact it showed already sat where Mila acts on it. *(My decision.)*
- **"This week" is the landing page,** not a separate dashboard: the brief asks for no landing page, and a separate dashboard would need data we don't have. Other menu pages are muted ("Not part of this prototype")
- **A quiet two-line summary, not an alert.** Line 1 says what changed; line 2 holds what appears nowhere else (Selin's lab, 6 ungraded A2 submissions, Q4 at 43% class-wide). It's generated by rules from the data, not by a language model, because there is no backend
- **Status never relies on color alone.** Each status has its own icon shape, checked by rendering the screen in grayscale (WCAG 1.4.1). The same check showed the orange text was too light, so the design uses a darker orange for text. *(My idea; AI tied it to WCAG and ran the check.)*
- **Visual design: playful but calm.** Claude's first Figma draft was too colorful and busy, so I reduced colors and decoration until status reads first, but kept the sticky notes and handwriting: a tool Mila opens every week shouldn't feel like a spreadsheet

## Wireframe evolution

All versions are in [`docs/wireframes/`](docs/wireframes/). Prompts translated from Turkish.

| Version | What changed | My prompt |
|---|---|---|
| [v1](docs/wireframes/v1-initial-layout.svg) | Stat row, timeline, 3-column card grid, student list | *"Why are you putting everyone in a single row across such a wide area? Maybe show them as cards in twos or threes."* / *"Connect these students to Mila's upcoming tasks. I want a dashboard that won't sit idle every week."* |
| [v2](docs/wireframes/v2-ai-briefing.svg) | Weekly summary added | *"To impress them, do I need a more AI-native pattern instead of this one? How can I do it?"* |
| [v3](docs/wireframes/v3-triage-widgets.svg) | Stat row removed; three triage widgets; search | *"Critical 3, warning 5… is a very classic stat row and the user can't take any action there. Do we even need it?"* |
| [v4](docs/wireframes/v4-action-buttons-ta-filter.svg) | Action on every row; status chips; Jira-style TA avatars | *"I don't want something generic like status and group dropdowns."* / *"The 'contact' parts don't look clickable at all."* |
| [v5](docs/wireframes/v5-question-title-deadline-tags.svg) | Title became the question; deadline tags | *"As it is, it just looks like a tracking screen for the course."* |
| [v6](docs/wireframes/v6-real-data.svg) | Every number from the engine; duplicate name shown with ID; Mila's grading queue | *"Update the wireframe based on the latest things you did, so I can take it straight into Figma."* |
| [v7](docs/wireframes/v7-action-queue-weighted-chips.svg) | Weighted missing-work chips; actions quieter than status in the list | *"In the list it says 'missing', but I can't tell what's missing."* / *"I see 'Schedule' more than the fact that someone is critical."* |
| [v8](docs/wireframes/v8-no-timeline.svg) | Timeline removed; "This week" as the landing page | *"Under 'Who needs you this week', I don't think we need a timeline."* |
| [v9](docs/wireframes/v9-left-reading-quiet-summary.svg) | Rows read from the left; quiet two-line summary | *"I read the action under the name, then I have to go back to the right to see 30%."* / *"The weekly insight looks too much like a warning."* |
| [v10](docs/wireframes/v10-simple-rows-real-levers.svg) | Grade column; avatars; simplest rows; Mila's real levers and the TA hand-off | *"Don't show data-heavy things like in Ivan. Everything should be very simple."* / *"Do you really think Mila can understand in 15 minutes…?"* |
| [v11](docs/wireframes/v11-accessible-status-icons.svg) | Status icon shapes | *"For color-blind people, red and green alone may not be enough. Add a small icon."* |
| [v12](docs/wireframes/v12-change-since-last-week.svg) | Change since last week; reason before action | *"Mila's biggest fear is missing someone… who wasn't on the list last week but dropped this week?"* / *"Shouldn't she read the reason first, then see the action?"* |

## Prototype and deployment

- Claude read my final Figma frame through the Figma MCP connector and built it in React + Vite. Every number is computed in the browser from `course.json`. Card texts (short reason, one-line why, action) come from rules in `src/lib/recommend.js`, not hand-written per student
- Because the design was made in another chat, every text in it was checked against the data (see the table above for what was corrected). TA actions open the mail app with the recipient empty, because the data has no TA email addresses
- Tested in headless Chrome at 1440, 1366 and 1280px: search, filters, sorting, tooltips, show all; no console errors; the three sections fit the screen without scrolling
- I had never used GitHub. After I signed in, AI created the public repo and pushed the work in the order it was done (commit dates are all real, nothing backdated). I connected GitHub to Claude, signed up to Vercel and entered the codes; AI imported the repo and deployed it

## Time

Times for the parts I did alone are my estimates; the rest come from the chat timestamps.

| Phase | Time |
|---|---|
| Understanding the brief, defining "falling behind", wireframes v1–v4 | ~2 h |
| Data engine on the real data + wireframes v5–v12 | ~1 h 15 min |
| Visual inspiration (Pinterest) | ~30 min |
| Visual design in Figma (with Claude's first draft) | ~1 h 30 min |
| Building the prototype from Figma + design fixes | ~40 min |
| GitHub + Vercel | ~30 min |
| Final checks, README and this log | ~15 min |
| **Total** | **~6 h 40 min** |

I went over the 6-hour budget, mostly in the wireframe rounds. I chose to spend the time there because product thinking weighs the most in the review; the cost was less time for polish.
