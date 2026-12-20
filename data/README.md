# DA101 course data

Data for the take-home task. Kestrel Polytechnic, the course, the teacher and all students are made up, so it's fine to publish this data in your public repo.

The snapshot was taken on **Wednesday 28 October 2026, 10:00** - week 8 of 14. Treat that moment as "now". All times are local course time.

Same data in 2 shapes, use whichever is easier:

- `course.json` - everything in one file (course, grading policy, students, items, submissions, activity)
- `students.csv`, `groups.csv`, `items.csv`, `submissions.csv`, `activity.csv` - one table each. Course details and the grading policy are in `course.json` and below

It looks like a real export from a learning platform. That means it is not perfectly clean. If something looks off, decide what to do with it and tell us what you decided.

## Grading policy

Also in `course.json` under `grading_policy`.

- final grade = 20% quizzes + 30% assignments + 20% midterm + 30% final project
- quizzes - 2 attempts allowed, the best attempt counts, the lowest quiz is dropped
- quizzes close at the deadline - no late attempts
- assignments - late work loses 10% per day, up to 3 days, after that it is not accepted
- practice sets don't count toward the grade
- excused items are left out of the calculation
- pass mark is 50% overall

## students.csv

| field | meaning |
|---|---|
| id | student id |
| name | full name |
| email | student email |
| group_id | `G1` or `G2` - each group has its own weekly lab and TA (see `groups.csv`) |
| status | `active` or `withdrawn` |
| status_changed_on | date of the last status change, if any |
| enrolled_on | date the student joined the course |
| last_active_at | last time the student did anything in the course |

## groups.csv

| field | meaning |
|---|---|
| id | `G1` or `G2` |
| name | group name |
| lab | weekly lab slot |
| ta | the TA who runs the lab |

## items.csv

Everything students hand in or take - quizzes, assignments, exams, the project, practice sets.

| field | meaning |
|---|---|
| id | item id |
| title | item title |
| category | `quiz`, `assignment`, `exam`, `project` or `practice` |
| max_points | maximum score |
| due_at | deadline |
| attempts_allowed | how many attempts a student gets |
| counts_toward_grade | `False` for practice sets |

## submissions.csv

One row per attempt. The platform creates a row when a student submits, and when a deadline passes without a submission.

| field | meaning |
|---|---|
| student_id | student id |
| item_id | item id |
| attempt | attempt number, `1` or `2` |
| status | `graded`, `submitted` (waiting for the teacher to grade it), `missing` or `excused` |
| submitted_at | when it was submitted |
| score | points, after any late penalty - empty if not graded |
| max_points | maximum score for the item |
| late_days | days late, `0` if on time |
| penalty_pct | late penalty already applied to the score |
| extension_until | new deadline, if the teacher gave an extension |
| graded_at | when it was graded |
| note | free text from the teacher or the platform |

## activity.csv

One row per student per week.

| field | meaning |
|---|---|
| student_id | student id |
| week | week of term, 1 to 14 |
| week_start | Monday of that week |
| sessions | number of visits to the course that week |
| minutes_active | minutes spent in the course that week |
