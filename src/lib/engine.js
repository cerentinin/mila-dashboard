// Grading + risk engine for the DA101 dashboard.
// Pure functions over course.json, so the same code runs in the browser and in Node checks.

const DAY = 24 * 60 * 60 * 1000;
const toDate = (s) => new Date(s.length === 10 ? `${s}T00:00` : s);

export function analyze(course) {
  const now = toDate(course.as_of);
  const policy = course.grading_policy;
  const weights = Object.fromEntries(policy.categories.map((c) => [c.category, c.weight_pct]));
  const passMark = policy.pass_mark_pct;
  const completedWeeks = course.current_week - 1; // the current week is only partly recorded

  const items = course.items.filter((i) => i.counts_toward_grade);
  const quizCount = items.filter((i) => i.category === 'quiz').length;
  const assignmentCount = items.filter((i) => i.category === 'assignment').length;
  // Share of the final grade one item is worth (one quiz is dropped at the end of term).
  const itemWeight = {
    quiz: weights.quiz / (quizCount - 1),
    assignment: weights.assignment / assignmentCount,
    exam: weights.exam,
    project: weights.project,
  };

  const groups = Object.fromEntries(course.course.groups.map((g) => [g.id, g]));
  const subsBy = new Map();
  for (const s of course.submissions) {
    const key = `${s.student_id}|${s.item_id}`;
    if (!subsBy.has(key)) subsBy.set(key, []);
    subsBy.get(key).push(s);
  }
  const activityBy = new Map();
  for (const a of course.activity) {
    if (!activityBy.has(a.student_id)) activityBy.set(a.student_id, {});
    activityBy.get(a.student_id)[a.week] = a;
  }

  // Names that appear more than once need an ID next to them (two students are called Ana Jovanović).
  const nameCount = {};
  for (const s of course.students) nameCount[s.name] = (nameCount[s.name] || 0) + 1;

  const dueItems = items.filter((i) => toDate(i.due_at) < now);
  const upcoming = items
    .filter((i) => toDate(i.due_at) >= now)
    .sort((a, b) => toDate(a.due_at) - toDate(b.due_at));
  const thisWeekEnd = new Date(now.getTime() + 7 * DAY);
  const dueSoon = upcoming.filter((i) => toDate(i.due_at) <= thisWeekEnd);

  const students = course.students.map((st) => {
    const enrolled = toDate(st.enrolled_on);
    const results = items.map((item) => itemResult(item, st, enrolled, now, subsBy));
    const counted = results.filter((r) => r.state === 'graded' || r.state === 'missing');

    // The lowest quiz is dropped. On a tie (e.g. two missed quizzes) the earliest one is marked as the dropped one.
    const countedQuizzes = counted.filter((r) => r.item.category === 'quiz');
    if (countedQuizzes.length >= 2) {
      const lowest = countedQuizzes.reduce((m, r) => (r.pct < m.pct ? r : m));
      lowest.dropped = true;
    }

    // Category percentages
    const cat = {};
    for (const c of ['quiz', 'assignment', 'exam']) {
      const pcts = counted.filter((r) => r.item.category === c && !r.dropped).map((r) => r.pct);
      cat[c] = pcts.length ? avg(pcts) : null;
    }
    let wSum = 0;
    let gSum = 0;
    for (const c of ['quiz', 'assignment', 'exam']) {
      if (cat[c] !== null) {
        wSum += weights[c];
        gSum += weights[c] * cat[c];
      }
    }
    const grade = wSum ? gSum / wSum : null;

    // Missing work and its weight in the final grade
    const missing = results.filter((r) => r.state === 'missing');
    const missingQuizzes = missing.filter((r) => r.item.category === 'quiz').length;
    const weightLost =
      Math.max(0, missingQuizzes - 1) * itemWeight.quiz + // the first missing quiz is covered by the drop
      missing
        .filter((r) => r.item.category !== 'quiz')
        .reduce((sum, r) => sum + itemWeight[r.item.category], 0);

    const lateItems = results.filter((r) => r.state === 'graded' && r.lateDays > 0);
    const pointsLostToLate = lateItems.reduce((s, r) => s + r.penaltyPct, 0);

    // Activity: compare the first 4 completed weeks the student was enrolled with the last 2 completed weeks
    const act = activityBy.get(st.id) || {};
    const weekly = [];
    for (let w = 1; w <= course.current_week; w++) weekly.push({ week: w, minutes: act[w]?.minutes_active ?? null, partial: w > completedWeeks });
    const complete = weekly.filter((w) => !w.partial && w.minutes !== null);
    const baseline = complete.length ? avg(complete.slice(0, 4).map((w) => w.minutes)) : null;
    const recent = complete.length >= 2 ? avg(complete.slice(-2).map((w) => w.minutes)) : null;
    const activityChange = baseline ? (recent - baseline) / baseline : null;
    const daysInactive = st.last_active_at ? Math.floor((now - toDate(st.last_active_at)) / DAY) : null;

    // Recent performance vs earlier performance (graded items in due order)
    const gradedSeq = results.filter((r) => r.state === 'graded');
    const scoreTrend =
      gradedSeq.length >= 4
        ? avg(gradedSeq.slice(-3).map((r) => r.pct)) - avg(gradedSeq.slice(0, 3).map((r) => r.pct))
        : null;

    const pending = results.filter((r) => r.state === 'pending');
    const excused = results.filter((r) => r.state === 'excused');
    const notEnrolled = results.filter((r) => r.state === 'before_enrollment');

    // Upcoming work this student has not handed in yet
    const openSoon = dueSoon.filter((item) => {
      const recs = subsBy.get(`${st.id}|${item.id}`) || [];
      return !recs.some((s) => s.status === 'submitted' || s.status === 'graded');
    });

    const student = {
      ...st,
      displayName: nameCount[st.name] > 1 ? `${st.name} (${st.id})` : st.name,
      group: groups[st.group_id],
      results,
      cat,
      grade,
      missing,
      weightLost,
      lateItems,
      pointsLostToLate,
      weekly,
      baseline,
      recent,
      activityChange,
      daysInactive,
      scoreTrend,
      pending,
      excused,
      notEnrolled,
      openSoon,
    };
    if (st.status === 'active') Object.assign(student, classify(student, passMark));
    return student;
  });

  const active = students.filter((s) => s.status === 'active');
  const withdrawn = students.filter((s) => s.status !== 'active');

  // Work waiting for Mila to grade
  const ungraded = [];
  for (const item of items) {
    const waiting = course.submissions.filter(
      (s) => s.item_id === item.id && s.status === 'submitted' && active.some((a) => a.id === s.student_id),
    );
    if (waiting.length) {
      const oldest = waiting.reduce((m, s) => (s.submitted_at < m ? s.submitted_at : m), waiting[0].submitted_at);
      ungraded.push({ item, count: waiting.length, daysWaiting: Math.floor((now - toDate(oldest)) / DAY), pastDue: toDate(item.due_at) < now });
    }
  }

  // Class-wide average per past item, so Mila can tell an individual problem from a class-wide one
  const itemStats = dueItems.map((item) => {
    const pcts = active.map((s) => s.results.find((r) => r.item.id === item.id)).filter((r) => r && r.state === 'graded').map((r) => r.pct);
    return { item, classAvg: pcts.length ? avg(pcts) : null, graded: pcts.length };
  });

  // Other dated events from notes (e.g. make-up exams)
  const events = [];
  for (const s of course.submissions) {
    const m = s.note && s.note.match(/make-up exam on (\d{4}-\d{2}-\d{2})/);
    const st = students.find((x) => x.id === s.student_id);
    if (m && st.status === 'active') events.push({ date: m[1], label: `${s.item_id} make-up`, student: st });
  }

  return { now, passMark, itemWeight, students: active, withdrawn, upcoming, dueSoon, ungraded, itemStats, events, groups };
}

function itemResult(item, st, enrolled, now, subsBy) {
  const due = toDate(item.due_at);
  const recs = subsBy.get(`${st.id}|${item.id}`) || [];
  const base = { item, attempts: recs.length };
  if (due < enrolled) return { ...base, state: 'before_enrollment' };
  if (recs.some((r) => r.status === 'excused')) return { ...base, state: 'excused', note: recs.find((r) => r.status === 'excused').note };
  const graded = recs.filter((r) => r.status === 'graded');
  if (graded.length) {
    const best = graded.reduce((b, r) => (r.score > b.score ? r : b)); // best attempt counts
    return {
      ...base,
      state: 'graded',
      score: best.score,
      pct: (best.score / best.max_points) * 100, // bonus points can push this above 100, kept as awarded
      lateDays: best.late_days,
      penaltyPct: best.penalty_pct,
      extension: best.extension_until,
      note: best.note,
    };
  }
  if (recs.some((r) => r.status === 'submitted')) return { ...base, state: 'pending' };
  if (due >= now) return { ...base, state: 'upcoming' };
  // Deadline passed with no hand-in (the platform records "missing"; a missing row is treated the same)
  return { ...base, state: 'missing', pct: 0 };
}

// "Falling behind" rules, in priority order (see README):
// 1. Critical: current grade below the pass mark, or no activity for 14+ days.
// 2. Warning: passing, but missing graded work worth 5%+ of the final grade, a late pattern (2+ late assignments),
//    or within 10 points of the pass mark (one bad assessment could tip them under).
// 3. Trending down: passing and no warning, but platform activity fell by half AND recent scores dropped or grade is under 65%.
//    Activity on its own never flags a student.
function classify(s, passMark) {
  const reasons = [];
  let tier = 'ok';
  if (s.grade !== null && s.grade < passMark) reasons.push({ code: 'below_pass', text: `Grade below ${passMark}%` });
  if (s.daysInactive !== null && s.daysInactive >= 14) reasons.push({ code: 'inactive', text: `No activity for ${s.daysInactive} days` });
  if (reasons.length) tier = 'critical';

  const lateAssignments = s.lateItems.filter((r) => r.item.category === 'assignment');
  if (tier === 'ok') {
    if (s.weightLost >= 5) reasons.push({ code: 'missing', text: `${fmt(s.weightLost)}% of final grade lost to missing work` });
    if (lateAssignments.length >= 2) reasons.push({ code: 'late', text: `Late on ${lateAssignments.length} assignments` });
    if (s.grade < passMark + 10) reasons.push({ code: 'close', text: `Within 10 points of the pass mark` });
    if (reasons.length) tier = 'warning';
  }
  if (tier === 'ok' && s.activityChange !== null && s.activityChange <= -0.5) {
    const scoresDropping = s.scoreTrend !== null && s.scoreTrend <= -10;
    if (scoresDropping || s.grade < 65) {
      reasons.push({ code: 'trending', text: `Activity down ${Math.round(-s.activityChange * 100)}%` });
      tier = 'trending';
    }
  }
  return { tier, reasons };
}

const avg = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
export const fmt = (n, d = 0) => (n === null || n === undefined ? '–' : n.toFixed(d));

// ---------------------------------------------------------------------------
// Last week vs this week
// Rebuilds the course as it looked exactly 7 days earlier, using the dates in the data:
// a submission only counts if it was handed in before then, a grade only counts if graded_at
// is before then, activity only up to the previous week. Approximation: last_active_at is a
// single "latest" timestamp, so a student who was active after that date is treated as active.
const TIER_RANK = { ok: 0, trending: 1, warning: 2, critical: 3 };

export function snapshotBefore(course, days = 7) {
  const then = new Date(toDate(course.as_of).getTime() - days * DAY);
  const iso = then.toISOString().slice(0, 16);
  const earlier = (s) => s && toDate(s) < then;
  return {
    ...course,
    as_of: iso,
    current_week: course.current_week - Math.round(days / 7),
    submissions: course.submissions
      .filter((s) => !s.submitted_at || earlier(s.submitted_at))
      .map((s) => (s.status === 'graded' && s.graded_at && !earlier(s.graded_at) ? { ...s, status: 'submitted', score: null } : s)),
    activity: course.activity.filter((a) => a.week <= course.current_week - Math.round(days / 7)),
    students: course.students.map((s) => ({
      ...s,
      status: s.status !== 'active' && earlier(s.status_changed_on) ? s.status : 'active',
      last_active_at: s.last_active_at && earlier(s.last_active_at) ? s.last_active_at : iso,
    })),
  };
}

export function compareWithLastWeek(course, current = analyze(course)) {
  const before = analyze(snapshotBefore(course));
  const prevById = Object.fromEntries(before.students.map((s) => [s.id, s]));
  const changes = { new: [], worse: [], better: [], left: [], same: [] };
  for (const s of current.students) {
    const p = prevById[s.id];
    const was = p ? p.tier : 'ok';
    let change = 'same';
    if (was === 'ok' && s.tier !== 'ok') change = 'new';
    else if (was !== 'ok' && s.tier === 'ok') change = 'left';
    else if (TIER_RANK[s.tier] > TIER_RANK[was]) change = 'worse';
    else if (TIER_RANK[s.tier] < TIER_RANK[was]) change = 'better';
    s.change = change;
    s.lastWeek = p ? { tier: p.tier, grade: p.grade } : null;
    changes[change].push(s);
  }
  return changes;
}
