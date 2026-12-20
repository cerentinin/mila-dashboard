# PROCESS.md — AI Process Log

## Project: Teacher Dashboard — "Who is falling behind?"
**Role:** AI-Native Product Designer (Take-home Task)
**Dates:** 18–20 December 2026 · **Total time:** about 6 h 40 min (over the 6-hour budget; see Time Log)

---

## Tools I used, and for what

| Tool | What I used it for |
|---|---|
| **Claude** (this chat) | Everything except the visual design: reading the brief and the data, the grading/risk engine, product discussions, wireframes v1–v12, the React prototype, GitHub and Vercel setup through Claude's browser |
| **Claude + Figma MCP connector** (a second chat) | I gave it wireframe v12 and visual references; it built the first visual draft directly in Figma |
| **Figma** | I reworked Claude's draft myself into the final design |
| **Pinterest** | Visual inspiration (notebook / FigJam feel) |
| **Figma MCP connector** (this chat) | Claude read the final frame and exported the exact SVGs (arrow, corner folds, icons) into the code |
| **GitHub, Vercel** | Public repo and hosting |

## 5 key prompts, as I wrote them (Turkish, with translation)

1. **Questioning the stat row** (→ Decision 11, removed it)
   > "Şimdi zaten yukarıda scroll etmemek istiyoruz kullanıcıyı. Yukarıda critical 3, warning 5, trending down 2, on trend 21. Yani bu çok klasik bir stat row'u ve burada kullanıcı herhangi bir aksiyon alamıyor. Yani bunu görmemize gerek var mı? Bilemedim yani."

   *We don't want the user to scroll. Critical 3, warning 5, trending down 2, on track 21 is a very classic stat row, and the user can't take any action there. Do we even need it?*

2. **Visual hierarchy of actions vs. risk** (→ Decision 17)
   > "Yani, ben mesela listede bir kişinin critical olmasından daha çok schedule'ı görüyorum, yani, gözüm ona kayıyor. Daha büyükler çünkü, yani. Bunu istemiyorum. Yani, warning'teki birinin action'ı bana critical'daki kişiden daha büyük görünüyor gözüme."

   *In the list I see "Schedule" more than the fact that someone is critical; my eye goes there because the buttons are bigger. A warning student's action looks bigger to me than a critical student.*

3. **Testing against the brief's 15-minute goal** (→ Decision 25, actions mapped to Mila's real levers and the TA hand-off)
   > "Burada, Mila'nın gerçekten 15 dakikada bu hafta içerisinde ne yapacağını ve kimin fall behind olduğunu anlayabildiğini düşünüyor musun?"

   *Do you really think Mila can understand, in 15 minutes, who is falling behind and what to do this week?*

4. **Accessibility** (→ Decision 27)
   > "Burada, sadece renklerle kodladık. Renk körü olan insanlar için bu sadece yeşil, kırmızı yeterli bir uyarı olmayabilir. O yüzden küçük bir ikon ekleyebilirsin buraya. Bunu da bence product kararına ekle, önemli bir şey erişilebilirlik açısından."

   *We coded status only with color. For color-blind people, green and red alone may not be enough, so add a small icon. Add this as a product decision; it matters for accessibility.*

5. **Starting the visual design** (second Claude chat with the Figma MCP connector, with wireframe v12 and my reference images attached)
   > "ekteki wireframe bir öğretmen dashboard'u biraz notebook havası olsun istiyorum ve FigJam görsel dünyası gibi olsun, İstediğim görsel örnekleri ekledim. Kartlar note sticker vs gibi olabilir"

   *The attached wireframe is a teacher dashboard. I want it to feel a bit like a notebook, like FigJam's visual world. I've added the visual examples I want. The cards could be like note stickers.*

More of my prompts, one per wireframe version, are in the "Wireframe evolution" table (Phase 3).

## What I did by hand

- Every product decision and critique in this log: the "falling behind" priorities, removing the stat row and the timeline, the triage widgets, the TA avatar filter, reason-before-action, accessibility icons, showing change since last week. Where AI proposed something, the log says whether I accepted or rejected it
- Visual inspiration on Pinterest
- Reworked Claude's first Figma draft in Figma: fewer colors and decorations so status reads first, while keeping it playful
- Exported and uploaded Mila's photo
- Caught visual mismatches between the prototype and my Figma design (the "start here" arrow, sticky corners and tilts, the week sticker hidden behind a card)
- Signed in to GitHub, Google and Vercel myself, entered the verification codes, and installed the Claude GitHub App (only for this repo)

---

## Phase 1: Understanding the Problem

### What I did
- Read the task brief and all data files (course.json, activity.csv, submissions.csv, students.csv, groups.csv, README.md)
- Asked Claude to explain the data structure and identify edge cases
- Mapped out the grading policy: 20% quizzes + 30% assignments + 20% midterm + 30% final project

### Key edge cases identified (with AI help)
- S023 Nemanja Pavlović: withdrawn student — must be excluded from active analysis
- S028 Amara Nwosu: enrolled Sep 30 (3 weeks late) — missing early items are expected, not "falling behind"
- S008 Aleksandra: midterm excused (medical) — makeup exam on Nov 4, should be excluded from grade calculation until then
- S010 Nour El-Sayed: "ghost student" — zero activity since week 5, 4 missing items including midterm
- S006 Priya Raghunathan: scored 104/100 on A1 (bonus points) — not an error, teacher awarded extra credit
- S014 Katarina: late submission pattern — both assignments 2 days late with -20% penalty each
- S017: Quiz 5 second attempt scored lower than first — best-attempt rule correctly takes higher score

### What AI suggested vs. what I decided
- AI initially proposed a simple 3-tier risk system (Critical/Warning/Watch) based on projected grade thresholds
- I pushed back: wanted weight-based impact analysis instead of just counting missing items
- My reasoning: 1 missed midterm (20% weight) matters more than 3 missed quizzes (~7.5% weight)

---

## Phase 2: Defining "Falling Behind"

### The core product decision

**"Falling behind" is defined by 5 signals, in priority order:**

1. **Grade below 50%** (pass mark) — most urgent, student is currently failing
2. **Missing assignments** — hasn't submitted, grade will drop further
3. **Multiple signals combined** — grade declining + activity dropping + missing work = trending toward failure
4. **Late submission pattern** — submitting but always late, losing points to penalties
5. **Activity decline** — platform engagement dropping (alone this is NOT "falling behind" — only matters when combined with low grades)

### Key design decisions and rationale

**Decision 1: Weight-based impact, not item count**
- A missing midterm (20% of final grade) is more urgent than 3 missing quizzes (~7.5%)
- Dashboard should show "X% of your grade is at risk" not just "3 items missing"
- *This was my idea, not AI's. AI initially just counted missing items.*

**Decision 2: Late-enrolled students evaluated differently**
- Amara (S028) enrolled Sep 30, missed Q1, Q2, A1 — these are expected gaps, not falling behind
- She scored 77% on the midterm — she's actually doing well on what she attended
- Dashboard should exclude pre-enrollment items from her grade calculation
- Actionable suggestion: teacher could offer makeup quizzes so her full ability is measured
- *AI agreed with this approach.*

**Decision 3: Excused items excluded from calculation**
- Aleksandra (S008) has excused midterm (medical), makeup on Nov 4
- Her grade should be calculated from quiz + assignment only until makeup is done
- Dashboard should show a notification as Nov 4 approaches
- *AI suggested this, I agreed and extended it with the notification idea.*

**Decision 4: Activity decline alone ≠ falling behind**
- A student with 90% grade but declining activity is probably fine — maybe they already know the material
- But a student with 55% grade AND declining activity is in trouble
- Activity is a **modifier**, not a standalone signal
- *AI initially had activity decline as a standalone risk signal. I changed this.*

**Decision 5: "Trending down" warning for proactive intervention**
- My original priority list was purely reactive: you see the problem only when grade drops below 50%
- AI challenged this: "Daniel (S013) is at 53% now with 78% activity drop — by the time he hits 50% it may be too late"
- Compromise: keep my priority order but add a "trending down" indicator for students above 50% who show multiple declining signals
- This gives Mila early warning without changing the priority of truly failing students
- *This was a productive back-and-forth between me and AI. AI pushed back on my reactive approach, I kept my priority order but accepted the early warning addition.*

**Decision 6: Withdrawn students visible but separated**
- S023 (Nemanja) should not appear in the active student list
- But dashboard should acknowledge "1 withdrawn student" somewhere, with ability to view details
- *My decision.*

**Decision 8: Progressive disclosure — compact cards with expand on click**
- Initial card design had 5-6 layers of information: name, grade, group, signal badge, item tags (Q1, Q2, A1...), and action — all visible at once
- This made cards "data heavy" and hard to scan — the eye doesn't know where to look
- Decision: cards show only 3 things by default: (1) name + grade, (2) one-line signal, (3) this week's action
- Full detail (item breakdown, score history, notes) appears on click/expand
- Card height reduced from ~90px to ~70px, fitting more students in the grid
- *My decision. I noticed the cards were too noisy and pushed for simplification.*

**Decision 9: Signal labels are descriptive, not data-heavy**
- Instead of showing raw data on the card surface (e.g. "Q1, Q2, A1" tags), the signal is a human-readable label: "Late enrollment", "Late pattern", "All categories low"
- Clicking the signal or the card reveals the underlying data
- Future iteration: signal labels could be hoverable/clickable for a quick inline peek without full expand
- *My decision. Keeps the card scannable while preserving access to detail.*

**Decision 10: AI-generated weekly briefing — the "AI-native" element**
- The task is for an "AI-Native Product Designer" role, but the brief explicitly says NO chatbot/AI-ask feature
- Instead of a chatbot, the dashboard pre-computes a natural language weekly summary from the data (in the prototype the text is generated by rules from the data, not by a language model, because there is no backend; see README)
- Placed between stat cards and timeline — the first thing Mila reads after the numbers
- Example: "This week: Focus on Nour — she's been inactive for 5 weeks and will miss A3 and Q7 if not contacted. Ivan needs a 1-on-1 before Q7 (quiz avg 28%). Katarina submitted her last 2 assignments 2 days late — early reminder for A3 recommended."
- This is "AI-native" because: (1) it synthesizes multiple data signals into actionable prose, (2) it prioritizes by urgency and deadline proximity, (3) it changes every week as deadlines shift — the dashboard never feels stale
- Crucially, it's NOT a chatbot — it's a pre-computed insight that respects the task constraint while demonstrating AI-native thinking
- *This idea came from a conversation with AI about how to make the dashboard feel "AI-native" without violating the no-chatbot rule. The concept and placement were my decisions.*

**Decision 11: Remove the stat row**
- The 4 stat cards (Critical 3 / Warning 5 / Trending 2 / On track 21) were a classic dashboard pattern, but Mila couldn't do anything with them, and the numbers repeated what the cards below already showed
- The counts moved to where they're useful: the header of each triage widget ("Critical · 3") and the first sentence of the AI briefing ("10 students need attention, 21 on track")
- The withdrawn banner was folded into the header subtitle ("1 withdrawn · View")
- This freed ~130px, so the whole triage area now fits above the fold
- *My critique. AI agreed and suggested where the counts should go instead.*

**Decision 12: Three triage widgets side by side instead of a card grid**
- Critical (left) → Warning (middle) → Trending down (right), so priority reads left to right, like Linear triage or a Jira/Trello board
- Each widget is a compact list (2 lines per student: name + signal + grade / this week's action), not separate cards, which makes it faster to scan
- Widgets have equal height (sized to the longest column, Warning with 5), with a "View all in list" link at the bottom
- Stacks vertically on smaller screens
- *My idea. AI added the equal-height rule to deal with columns filling unevenly (3/5/2).*

**Decision 13: All Students — search, status chips, Jira-style TA avatars, sortable headers**
- Added a search box (name or ID)
- The old filter row mixed group and status as identical chips, which was confusing
- AI first proposed generic `Status` / `Group` dropdowns. I rejected this: dropdowns hide the options and feel like a generic admin tool
- Final: status chips stay (All · Critical · Warning · Trending down · On track), and the group filter becomes a separate "TA" section with two avatars (Petar Simić, Selin Aydın), like assignee avatars on a Jira board. Clicking an avatar shows only that TA's students; hover shows the group and session day
- The table's Group column also shows the TA avatar, so the two are visually linked
- Column headers are clickable to sort
- *My decision. Avatars make the filter about people (who Mila would talk to), not an abstract group code.*

**Decision 14: Every row ends in an action button**
- Each row in the All Students table ends with an action button whose label depends on the student: `Email`, `Schedule 1-on-1`, `Send reminder`, `Offer makeup`
- To avoid a wall of identical buttons, at-risk students get a tinted button and on-track students get a quiet ghost `View` button
- *My requirement (every row needs an action). AI suggested the two-level emphasis.*

**Decision 15: Verbs are buttons, reasons are text**
- In v3 the action line ("Contact: will miss A3 and Q7") was blue text, so it read as secondary text and didn't look clickable
- Split into two parts: the reason stays as grey context text ("Will miss A3 and Q7"), and the verb becomes a small button on the right (`Email`)
- Widget rows and table rows now share the same anatomy: information on the left, one button on the right
- *My critique (the action didn't look clickable). AI proposed separating the verb from the reason.*

**Decision 16: "Within 10 points of the pass mark" counts as a warning**
- With real data, my original rules flagged only 1 warning student. Three students (Ana Jovanović S017, Olena Kovalenko, Mateo García López) sat at 55–56% with no missing work and weren't flagged at all
- But at 5–6 points above the pass mark, one bad assessment could tip them under, and A3 + Q7 are due this week
- New rule: a passing student within 10 points of the pass mark (below 60%) is a warning
- *AI noticed the gap when checking the engine output and proposed the rule; I approved it.*

**Decision 17: Widgets are an action queue, the list is a status register**
- The two areas answer different questions, so their rows have a different hierarchy
- **Widgets** ("what do I do?"): the action is the main element, a button right under the name. Rows only show what is specific to that student, never what the widget title already says (no "Activity −61%" on every Trending row). The deadline is the action's context ("Check in · before Q7 · Sun"), not a tag on every row
- **List** ("who is where?"): the status chip is the loudest element. Actions are quiet text links ("Schedule 1-on-1 →"), because filled buttons got their size from the label length, so a warning student's long label looked more urgent than a critical student's status
- *My decision. I noticed the actions were louder than the risk, and that the widgets repeated the same signals; AI proposed text links for the list.*

**Decision 18: Missing work shown as weighted item chips**
- A "Missing: 4" count didn't say what was missing, and treated 4 quizzes the same as a midterm
- The list now shows the missing items themselves, ordered and colored by weight in the final grade: midterm (20%) solid red, assignment (10%) light red, quiz (2.9%) grey
- A quiz covered by the lowest-quiz drop is shown faded and struck through, because it has no effect on the grade
- Work that's submitted but not yet graded is a dashed "A2 · ungraded" chip: it's Mila's task, not the student's problem
- The "Why" column was removed to save space; the reason lives in the status tooltip, the widgets and the detail panel. Trade-off: warning students with no missing work show only "—" in the list
- *My critique (the count was meaningless); AI proposed the weighted chips and the dropped/ungraded states.*

**Decision 19: Remove the timeline**
- I redesigned the timeline three times: as a filter, as a popover, and as a read-only strip. Each time the problem was the same: it looked clickable and didn't help answer the question
- Checking every fact it showed: A3/Q7 deadlines are in the briefing and in every widget action; Q4's 43% class average is in the briefing; "week 8 of 14" is in the header; other class averages belong in the detail panel. The only thing it showed nowhere else was Aleksandra's M1 make-up, which moved to her row in the list
- Removing it moved the action widgets ~80px up and made the page less data-heavy
- *My decision. AI listed where each piece of timeline information already appeared.*

**Decision 20: "This week" is the landing page, not a separate dashboard**
- I considered a separate "Dashboard" with "Who needs you this week" as its own menu item
- Rejected: a separate dashboard would need content we don't have (or invented data), and the brief asks for no landing page, so Mila should land on the answer
- The menu item is renamed "This week" with a count badge, matching the page title. Other pages are shown muted with a "Not part of this prototype" hover, so the menu feels real but nobody clicks into an empty page
- *My question; AI argued against the separate page, I agreed.*

**Decision 21: Widget rows read down the left edge**
- In v8 the grade sat on the far right of the row and the action under the name, so the eye zig-zagged: name → grade (right edge) → back to the action (left)
- Things that belong together were far apart (name and grade), things that are separate were close (name and action)
- Now: name, grade and a short reason on the first line, the action button on the second line, everything starting at the left edge. Reading order is who → how they're doing → what to do
- Trade-off: grades no longer line up in a column, so comparing grades within a widget is harder. Accepted, because students in the same widget share a risk tier; the question there is what to do for each one, not who is lowest
- *My critique (I struggled to read the rows). AI proposed the left-edge layout.*

**Decision 22: The briefing is a quiet two-line summary, not an alert**
- The full-width purple box read as an alert and competed with the red Critical widget below it. With a headline and 3 lines, it was also the densest text on the screen
- Now: white background, thin purple left edge, a small "✦ Summary" label, two lines. Line 1 is the week's main message; line 2 holds the two facts that appear nowhere else on the page (Mila's own grading queue, and Q4 as a class-wide problem). Extra explanation sits behind "More"
- The two lines are always visible: collapsing the whole briefing could hide Mila's grading queue, which has no other place on the page
- *My critique and idea (two lines, expandable). AI added the rule that the two lines never collapse.*

**Decision 23: Grade in a fixed column before the name**
- With the grade right after the name (v9), long names pushed grades to different positions, so they didn't line up
- Now the grade sits in its own column at the left edge: `30%  Ivan Sokolov`. Grades line up, and the reading order stays left to right: how they're doing → who → what to do
- *My critique. AI proposed putting the grade first.*

**Decision 24: Click a row to see why, instead of a detail panel**
- The "why" opens inline under the student, one row at a time. Click, not hover: hover would open rows as the mouse passes over, and doesn't work on touch
- The open row is two plain sentences, e.g. "Missed A2 and 3 quizzes. Low activity all term: 48 vs 155 min/wk". AI's first version had grade bars, chips and an activity chart; I rejected it as too data-heavy
- The second sentence matters: it tells a long-running problem (Ivan) from a sudden drop (Daniel, "since week 5"), which need different actions
- *My idea (expand inline, keep it simple). AI suggested click instead of hover.*

**Decision 25: Actions use Mila's real levers, and share the work with the TA**
- Re-reading the brief, AI pointed out that it lists exactly what Mila can do: office hours, write to the student, ask a TA to follow up, give an extension, change something in the course. And that she has 15 minutes and can't get more people
- Our labels ("Check in", "Offer A3 help") didn't say which of these to use. They became: "Book office hours", "Email", "Ask Selin", "Email A3 reminder", plus "offer an A3 extension" for Nour
- The data showed Selin's G2 lab is tomorrow, before the A3 deadline, and 4 of the 9 flagged students are in G2. So the summary says "You handle 5; the other 4 are in G2, and Selin's lab is tomorrow", with one action: "Email Selin about the 4"
- Q4 (class average 43%) links to the "change something in the course" lever: "Ask TAs to revisit probability"
- I decided the prototype doesn't need to do anything after a click (the brief says sending real messages isn't needed), so pre-filled emails and a "done" state are left for later
- *AI's suggestion from re-reading the brief; I approved it and cut the post-click features.*

**Decision 26: Widget rows are as simple as possible**
- Removed the widget subtitles ("Passing, but close to the line") and the reason text after each name
- A row is now: grade, avatar, name, one action button and a 1–2 word reason next to it ("Low quizzes", "Late pattern"). The full reason appears when the row is opened
- Button labels were shortened ("Ask Selin", "Book office hours") so the short reason fits next to them
- *My decision: the screen had too much text and tired my eyes.*

**Decision 27: Status never relies on color alone**
- Until v10, red / orange / blue / green were the only way to tell Critical, Warning, Trending down and On track apart. That fails WCAG 1.4.1 (Use of Color); red–green color blindness affects about 8% of men
- Each status now has its own icon **shape**, not just its own color: Critical = circle with "!", Warning = triangle with "!", Trending down = down arrow, On track = check. Used in widget headers, the status chips in the list and the filter chips
- Checked by rendering the screen in grayscale: the states are still distinguishable by shape
- Not changed: grades inside widgets (they're grouped under an icon header), and missing-work chips (they carry their letter: M, A, Q)
- The grayscale check also showed that the orange text (#F57F17) has about 2.6:1 contrast on white, below the 4.5:1 WCAG asks for text. In the visual design, orange text needs a darker shade (e.g. #B45309); the lighter orange can stay for fills and icons
- *My idea. AI tied it to WCAG, ran the grayscale check and found the orange contrast issue.*

**Decision 28: Show what changed since last week**
- The brief says Mila is never sure she caught everyone, and last term two failing students were only noticed in week 13. A gradebook shows this week's picture; it can't show change
- The data has `submitted_at` and `graded_at`, so the engine rebuilds the course as it looked one week earlier (Wed 21 Oct) and compares tiers. Result: Daniel and Milica are **new** (both dropped after the midterm grades came in), Nour got **worse** (warning → critical), Olena got **better** (critical → warning), nobody left the list
- Shown in two small places instead of a separate block: summary line 1 ("Since last week: 2 new, 1 worse, 1 better; the other 22 are still on track") and New / Worse / Better tags on the rows. Unchanged students get no tag
- "The other 22 are still on track" is the part that gives Mila confidence she hasn't missed anyone
- Approximation: `last_active_at` is a single latest timestamp, so last week's activity date can't be known exactly. Stated in the README
- *My idea (change is what Mila really needs). I first proposed a separate "new this week" block; AI argued it would repeat the widgets and add text, and proposed the summary line + row tags. I agreed.*

**Decision 29: In widget rows, the reason comes before the action**
- With a large button under each name, the eye went to "Ask Selin" first and the reason ("Low assignments") stayed faint grey. But the action only makes sense once you know why
- Now the second line starts with the reason in a readable dark grey, and the action is a smaller, lighter button aligned to the right edge. Reading goes left to right: who → why → what to do, and the buttons form a tidy column whatever the reason's length
- This updates Decision 17: in the widgets the action is still the thing to do, but it no longer outweighs the reason
- *My critique; AI proposed the right-aligned compact button.*

### What was left for later (out of v1 scope)
- Hoverable/clickable signal labels for quick inline detail peek (without full card expand)
- Nov 4 notification system for Aleksandra's makeup exam
- Makeup quiz suggestion system for late-enrolled students
- Historical trend comparison (this week vs last week)
- Course timeline / class-level item view (removed from the dashboard, see Decision 19)
- Gradebook, Students and Schedule pages
- Pre-filled emails per student, and a "done" state after an action (see Decision 25)
- TA-specific views (filter by Group/TA)

---

## Phase 3: UI Design & Information Architecture

### Core UX Principle: "Overview first, details on demand" — but item-driven

**Insight:** Mila's mental model revolves around assessment items (quizzes, assignments, exams), not abstract student lists. She thinks "who struggled with this week's quiz?" before "who is failing overall?" So the navigation should follow the course timeline, not a generic dashboard.

### Layout Decision: Three-layer information architecture

**Layer 1 — Top bar: Item timeline navigation**
- Horizontal row of all assessment items in chronological order (Q1, Q2, A1, Q3, ... FP)
- Each item shows a small risk badge (e.g. 🔴3 🟡2) so Mila sees at a glance which items have problems
- Upcoming items (this week) are visually highlighted with a deadline indicator
- Clicking an item reveals the students who are "falling behind" on that specific item — as mini cards or an avatar list with names, without requiring a full page load
- Past items are muted, upcoming items are prominent

**Layer 2 — "This Week" summary widget (no scroll needed)**
- Fixed/prominent area showing:
  - How many students are critical/warning right now
  - Which deadlines are approaching this week
  - Ghost students (zero activity alert)
  - Top 5 students needing attention, with expandable "show more"
- This answers the "what should I do this week?" question at a glance

**Layer 3 — Full student list (bottom/scrollable)**
- All 31 active students sorted by risk tier (critical first)
- Filterable by group (G1/G2), risk tier, or specific issue
- Clicking a student opens detail panel with grade breakdown, activity chart, missing items, and suggested actions

### Why this order?
- Layer 1 (items) = Mila's natural mental model, how she plans her week
- Layer 2 (summary) = answers the task question "what should I do?" in 15 seconds
- Layer 3 (full list) = deep dive when needed, not required for quick check-in

### Key layout iteration: Single-column → Grid cards
- AI's initial wireframe used single-column stacked cards (1 card per row)
- 10 action cards at ~150px each = ~1500px — far exceeds the ~630px viewport after the top section
- I suggested using 2-3 column grid instead of a single column list — same as Notion gallery view, Trello boards, Google Classroom
- This cut vertical space by ~40% and made 8+ students visible without scrolling
- *Grid layout was my idea. AI agreed and implemented it.*

**Decision 7: Forward-looking deadline connections in student cards**
- Dashboard should not just show "who is behind" — it should connect each student's issues to upcoming deadlines
- Example: Katarina has a late pattern + A3 is due in 3 days → card shows "A3 due in 3 days — last 2 assignments were 2 days late"
- This turns the dashboard from a retrospective report into a proactive weekly action planner
- Upcoming deadline context is merged into the action line (no extra card height)
- When no deadline is imminent, the action stays general ("Review progress", "Schedule check-in")
- *This was my idea. I wanted the dashboard to never feel "stale" — it should change with each week's deadlines.*

### Wireframe evolution
All versions are kept in [`docs/wireframes/`](docs/wireframes/) so the design iteration is visible, not just the final result.

| Version | What changed | My prompt to AI (translated from Turkish) | Decisions |
|---------|-------------|--------------|-----------|
| [v1](docs/wireframes/v1-initial-layout.svg) | Stat row, timeline, 3-column card grid by risk tier, full student list | *"Why are you putting everyone in a single row across such a wide area? Maybe show them as cards in twos or threes."* / *"Connect these students to Mila's upcoming tasks. I want a dashboard that won't sit idle every week."* / *"The cards shouldn't be data heavy."* | Grid layout, 7, 8, 9 |
| [v2](docs/wireframes/v2-ai-briefing.svg) | Added AI weekly briefing between stats and timeline | *"To impress them, do I need a more AI-native pattern instead of this one? How can I do it?"* | 10 |
| [v3](docs/wireframes/v3-triage-widgets.svg) | Removed stat row; cards became 3 equal-height triage widgets; search added to list | *"Critical 3, warning 5, trending down 2, on track 21 is a very classic stat row and the user can't take any action there. Do we even need it?"* / *"I'd rather see 3 widgets side by side: critical, warning, trending down."* / *"There's no search in All Students, and G1/G2 filters next to critical/warning make no sense."* | 11, 12 |
| [v4](docs/wireframes/v4-action-buttons-ta-filter.svg) | Verbs became buttons; every table row has an action; status chips + Jira-style TA avatars | *"I don't want something generic like status and group dropdowns. Keep the chips."* / *"Every row needs an action button at the end."* / *"The 'contact' parts don't look clickable at all, they look like secondary text."* / *"Like Jira: TA avatars, click one and see only their students."* | 13, 14, 15 |
| [v5](docs/wireframes/v5-question-title-deadline-tags.svg) | Title became the question ("Who needs you this week"), course name moved to context; widget rows got the same `A3` / `Q7` deadline tags as the timeline | *"As it is, it just looks like a tracking screen for the course."* / *"The timeline and the parts below are completely separated. I can't see the connection."* | — |
| [v6](docs/wireframes/v6-real-data.svg) | Every number now comes from the tested engine: course title, Sunday deadlines, real grades and tiers (3 / 4 / 2 / 22). Duplicate name shown with ID. Timeline shows the class average per item, so Q4 (43%) stands out as a class-wide problem. Briefing adds Mila's own grading queue (6 A2 submissions, 11 days) | *"Update the wireframe based on the latest things you did, so I can take it straight into Figma."* | 16 |
| [v7](docs/wireframes/v7-action-queue-weighted-chips.svg) | List: missing work as weighted item chips (dropped quiz faded, ungraded dashed), Why column removed, actions as quiet text links, status loudest. Widgets: action button first, no repeated signals, deadline as action context | *"In the list it says 'missing', but I can't tell what's missing."* / *"I see 'Schedule' more than the fact that someone is critical. My eye goes there."* / *"In the list status matters, but in critical, warning and trending down the actions matter."* | 17, 18 |
| [v8](docs/wireframes/v8-no-timeline.svg) | Timeline removed; the M1 make-up moved to Aleksandra's row. Menu: "Dashboard" became "This week" (the landing page, with a count badge); Gradebook, Students and Schedule are muted ("Not part of this prototype") | *"Under 'Who needs you this week', I don't think we need a timeline."* / *"Should Dashboard be separate, with 'Who needs you this week' as another menu item?"* | 19, 20 |
| [v9](docs/wireframes/v9-left-reading-quiet-summary.svg) | Widget rows read down the left edge: name, grade and reason on one line, the action under it. Briefing became a quiet two-line summary with "More" instead of a purple alert box | *"We look left to right. I read the action under the name, then I have to go back to the right to see 30%. I'm struggling with this."* / *"The weekly insight looks too much like a warning. Two lines makes more sense, maybe expandable."* | 21, 22 |
| [v10](docs/wireframes/v10-simple-rows-real-levers.svg) | Grade moved into a fixed column before the name; student avatars; a row opens to two plain sentences of why; widget rows reduced to grade, avatar, name, one action and a 1–2 word reason; actions use Mila's real levers, with 4 G2 students handed to Selin; summary ends in two actions | *"The names are long, so the 55%s and 59%s sit in odd places. They're not aligned."* / *"Don't show data-heavy things like in Ivan. Everything should be very simple."* / *"Do you really think Mila can understand in 15 minutes who is falling behind and what to do this week?"* / *"Too much text. Remove 'Passing, but close to the line'… I want a very simple interface."* | 23–26 |
| [v11](docs/wireframes/v11-accessible-status-icons.svg) | Every status has its own icon shape (circle with !, triangle with !, down arrow, check) in widget headers, status chips and filter chips, so status never depends on color alone | *"We coded everything only with color. For color-blind people, red and green alone may not be enough. Add a small icon. This matters for accessibility."* | 27 |
| [v12](docs/wireframes/v12-change-since-last-week.svg) | Summary line 1 says what changed since last week (2 new, 1 worse, 1 better, 22 still on track); small New / Worse / Better tags on rows in the widgets and the list. Widget rows: the reason comes first, the action is a compact button on the right | *"Mila's biggest fear is missing someone. The wireframe is a static snapshot, but what she really needs to know is the change: who wasn't on the list last week but dropped this week?"* / *"Under Lea Horvat it says a huge 'Ask Selin', and 'Low assignments' barely shows. Shouldn't she read the reason first, then see the action?"* | 28, 29 |

### What I decided vs. what AI suggested
- AI initially proposed a static snapshot dashboard (summary cards + prioritized list + detail panel)
- I wanted item-driven navigation because that matches how a teacher thinks about their week
- The "this week" widget was my idea to ensure the weekly action question is answered without scrolling
- AI helped refine the badge system (risk indicators per item) and the mini-card pattern

### Design constraints from the task brief
- Desktop only (no mobile responsive needed)
- Must be usable in 15 minutes
- No chatbot/AI-ask feature
- No landing page/onboarding — Mila lands directly on the dashboard

---

## Phase 4: Visual design (Figma, with a second Claude chat)

- I started the visual design with AI too: in a separate Claude chat I gave it wireframe v12 and asked for a teacher dashboard with a **notebook / FigJam feel**. It produced a first version directly in Figma
- I then changed that design by hand. It felt too colorful and too busy for a dashboard, so I reduced the decoration and the colors. The priority is that Mila sees at a glance who is Critical, Warning, Trending down or On track. I kept it playful on purpose (sticky notes, tape, handwritten notes, "start here" arrow), because a tool she opens every week shouldn't feel like a spreadsheet
- Final design: Figma frame "Teacher Dashboard — v16 FigJam notebook (sticky)"

## Phase 5: Prototype (React + Vite, built from the Figma design)

- Claude read the Figma file through the Figma MCP connector and built the page in React, with every number computed from `course.json` in the browser (no backend)
- **Checking the design's content against the data** (because the design was made in another chat, some text could be wrong):

| In the design | In the data | What the prototype does |
|---|---|---|
| Ana Jovanović (S017): "Low quizzes" | Quizzes 56%, assignments 57%, midterm 53%: no single weak area | "Low across the board · Nothing missing · all ~55%" |
| On-track preview rows: Amara, Ana (S001), Aleksandra | These were hand-picked in the wireframe; the three lowest on-track grades are Jelena Marić, Omar Haddad and Luka Petrović (65–66%) | Preview shows the lowest on-track students (the next ones to watch); "Show all" reveals everyone, including Aleksandra's excused M1 |
| Ana's sticky shows only her name | There are two Ana Jovanović; only S017 is flagged | Kept the name-only sticky as designed; the list shows the ID for both, and the email goes to S017's address |
| "Ask Selin" buttons | The data has no TA email addresses | Opens the mail app with subject and body ready, recipient left empty (no invented address) |
| "above here: no scroll needed" | A designer note, not UI | Became a link: "all students below ↓" |
| Tooltip examples, version note | Designer notes | Real hover tooltips on chips and status; notes removed |

- All card texts (short reason, one-line why, action) are generated by rules in `src/lib/recommend.js`, not written per student. Example: Lea's activity line is "41 vs 155 min/wk" (her average is below half the class average), where the design said "29 min last week". Both are true; the rule highlights that her activity is low all term
- **Assets:** the Figma asset server (figma.com) is blocked from the build environment, so the normal download links failed. AI's first workaround was approximations (Solar icons from npm, a CSS corner fold, a hand-drawn arrow). I noticed the "start here" arrow and the sticky corners didn't match Figma. Fix: AI ran a read-only script inside Figma through the connector (`exportAsync` as SVG text) and saved the exact vectors into `src/assets/figma/`: the arrow, the corner fold (with each tier's flap color), the week sticker, the notebook logo and all status icons. Mila's photo I exported and uploaded myself
- I also noticed the sticky notes didn't tilt like in Figma. AI had shifted the tilt pattern between sections, so some Warning and Trending cards leaned the wrong way. Fixed by reading each card's rotation from Figma (Figma's angle is the opposite sign of CSS) and using the same pattern in every section
- I updated the design while the prototype was being built (dark "This week" menu item, Ana's sticky without her ID); the prototype was re-synced to the latest frame
- Final check before sending: everything had been tested at 1440px only. At 1366 and 1280px (common laptop widths; the brief says Mila uses a laptop) the stickies fell into one column, the three sections no longer fit the screen, and the page scrolled sideways. Fixed with a narrower sidebar and padding below 1400px, stickies at half their section's width, and a flexible "Missing work" column. Now the sections end at ~670–685px on all three widths with no sideways scroll
- Tested in headless Chrome: search, status filters, TA filter, sorting, show all, tooltips, withdrawn popover, mail links. No console errors. The three action columns end at 692px, inside a 1440×900 laptop screen


## Phase 6: Deployment

- I had never used GitHub. AI created the public repo `cerentinin/mila-dashboard` in the browser after I signed in (I did the Google sign-in and 2-step verification myself), and pushed the work as 6 commits in the order it was done. Commit dates are all on the same day: I didn't backdate anything, the order is explained in this file
- I connected GitHub to Claude and installed the Claude GitHub App myself (only for this repo), so AI could push
- Vercel: I signed up with GitHub; AI imported the repo (Vite detected automatically) and pressed Deploy. Vercel asked for an email verification code, which I entered myself
- Live: https://mila-dashboard-eight.vercel.app. Checked that it opens without signing in and that the browser console shows no errors


## Mistakes & Course Corrections

| When | What happened | How I fixed it |
|------|--------------|----------------|
| Phase 2 | AI's first analysis had Maria Konstantinidou (90.5% grade) flagged as WARNING just because her activity dropped 52%. | I decided activity decline alone shouldn't count as "falling behind" — only when combined with low grades. |
| Phase 2 | My initial priority list was purely reactive (only flag when grade < 50%). AI pointed out this misses students trending toward failure. | Added "trending down" indicator as a compromise — keeps my priority order but adds early warning. |
| Phase 3 → 4 | AI wrote "Introduction to Statistics" as the course title in every wireframe. The data says the course is **Data Analysis 1** (DA101). | Caught when the real data was loaded into the prototype; the prototype reads the title from `course.json`. |
| Phase 3 → 4 | AI assumed A3 and Q7 were due on Thursday. The data says **Sunday 1 November, 23:59**. | Prototype reads deadlines from the data instead of hard-coding them. |
| Phase 3 → 4 | Grades in the wireframes came from AI's early rough analysis and some were wrong (e.g. Daniel Okafor shown at 53%, real current grade 70.6%; Amara shown as "warning", but she is at 73.8% once pre-enrollment items are excluded). | Rebuilt the calculation as a tested engine; checked 4 students by hand against an independent script. |

---

## Time Log

Times for the parts I did alone are my estimates; the rest come from the chat timestamps.

| Phase | Time |
|---|---|
| Understanding the brief, defining "falling behind", wireframes v1–v4 | ~2 h |
| Data engine on the real data + wireframes v5–v12 | ~1 h 15 min |
| Visual inspiration (Pinterest) | ~30 min |
| Visual design in Figma (with Claude's first draft) | ~1 h 30 min |
| Building the prototype from Figma + design fixes | ~40 min |
| GitHub + Vercel | ~30 min |
| Final checks (laptop widths), README and this log | ~15 min |
| **Total** | **~6 h 40 min** |

I went over the 6-hour budget, mostly in the wireframe rounds (12 versions). I chose to spend the time there because product thinking weighs the most in the review; the cost was less time left for polish.
