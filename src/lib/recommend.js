// Turns the engine's numbers into the words on the screen: a short reason, a one-line "why",
// and the one action that fits Mila's real levers (office hours, email, ask the TA, change the course).
// Everything here is derived from the data, nothing is hand-written per student.

const DAY = 24 * 60 * 60 * 1000;
const CAT_LABEL = { quiz: 'quizzes', assignment: 'assignments', exam: 'midterm' };
const WEEKDAY = { Mondays: 1, Tuesdays: 2, Wednesdays: 3, Thursdays: 4, Fridays: 5 };
const fmtDay = (d) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

export function nextLab(group, now) {
  const [day, time] = group.lab.split(' ');
  const [h, m] = time.split(':').map(Number);
  const d = new Date(now);
  d.setHours(h, m, 0, 0);
  const diff = (WEEKDAY[day] - d.getDay() + 7) % 7;
  d.setDate(d.getDate() + diff);
  if (d <= now) d.setDate(d.getDate() + 7);
  return d;
}

export function relativeDay(date, now) {
  const days = Math.round((startOfDay(date) - startOfDay(now)) / DAY);
  if (days === 0) return 'today';
  if (days === 1) return 'tomorrow';
  return fmtDay(date);
}
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

const firstName = (s) => s.name.split(' ')[0];

function weakestCategory(s) {
  const entries = Object.entries(s.cat).filter(([, v]) => v !== null);
  entries.sort((a, b) => a[1] - b[1]);
  const [lowest, second] = entries;
  // If the categories are within 5 points of each other, no single area is the problem.
  if (second && second[1] - lowest[1] < 5) return null;
  return lowest[0];
}

function missingSummary(s) {
  const heavy = s.missing.filter((r) => r.item.category !== 'quiz').sort((a, b) => b.item.category.localeCompare(a.item.category));
  const quizzes = s.missing.filter((r) => r.item.category === 'quiz');
  const exam = heavy.find((r) => r.item.category === 'exam');
  if (exam) {
    const rest = heavy.filter((r) => r !== exam).map((r) => r.item.id);
    return `Missed ${exam.item.id} (20%)${rest.length ? ' + ' + rest.join(' + ') : ''}`;
  }
  if (heavy.length && quizzes.length >= 2) return `Missed ${heavy.map((r) => r.item.id).join(' + ')} + ${quizzes.length} quizzes`;
  if (heavy.length === 1) return `${heavy[0].item.id} missing (10%)`;
  if (heavy.length > 1) return `Missed ${heavy.map((r) => r.item.id).join(' + ')}`;
  if (quizzes.length >= 2) return `Missed ${quizzes.length} quizzes`;
  return null;
}

export function recommend(analysis, course) {
  const { now, students, dueSoon, itemStats } = analysis;
  const completeWeek = course.current_week - 1;
  const classAvgMinutes = students.reduce((sum, s) => sum + avgMinutes(s, completeWeek), 0) / students.length;
  const nextDue = dueSoon[0];
  const labs = Object.fromEntries(course.course.groups.map((g) => [g.id, { ...g, next: nextLab(g, now) }]));

  for (const s of students) {
    const lab = labs[s.group_id];
    const lastWeek = s.weekly.find((w) => w.week === completeWeek)?.minutes ?? 0;
    const myAvg = avgMinutes(s, completeWeek);
    const weak = weakestCategory(s);
    const late = s.reasons?.some((r) => r.code === 'late');
    const inactive = s.daysInactive !== null && s.daysInactive >= 14;
    const pending = s.pending.filter((r) => r.item.category !== 'quiz');

    // Short reason (1–2 words)
    let short;
    if (inactive) short = `Inactive ${s.daysInactive} days`;
    else if (s.missing.length >= 3) short = `${s.missing.length} missed`;
    else if (late) short = 'Late pattern';
    else if (s.tier === 'trending') short = s.scoreTrend <= -30 ? 'Scores dropping' : 'Activity dropped';
    else if (weak) short = `Low ${CAT_LABEL[weak]}`;
    else short = 'Low across the board';

    // One-line why
    const parts = [];
    const miss = missingSummary(s);
    if (miss) parts.push(miss);
    if (!miss) {
      if (late && nextDue) parts.push('Often late', `${nextDue.id} is due next`);
      else if (s.change === 'better') parts.push('Improving', `${weak ? CAT_LABEL[weak] : 'scores'} still low`);
      else if (s.tier === 'warning' && pending.length) parts.push(`${pending[0].item.id} ungraded`, 'grade may change');
      else if (s.tier === 'trending' && short === 'Scores dropping') parts.push('Scores dropping', `${lastWeek} min last week`);
      else if (s.tier === 'trending') parts.push(`Activity fell to ${lastWeek} min`, ...(pending.length ? [`${pending[0].item.id} ungraded`] : []));
      else parts.push('Nothing missing', weak ? `${CAT_LABEL[weak].replace('zes', 'z')} scores low` : `all ~${Math.round(s.grade)}%`);
    } else if (inactive) parts.push(`0 min in ${s.daysInactive} days`);
    else if (myAvg < classAvgMinutes / 2) parts.push(`${Math.round(myAvg)} vs ${Math.round(classAvgMinutes)} min/wk`);
    else parts.push(`${lastWeek} min last week`);
    const why = parts.join(' · ');

    // One action, using Mila's levers
    let action;
    const labBeforeDeadline = nextDue && lab.next < new Date(nextDue.due_at);
    if (inactive) action = { kind: 'email', label: `Email ${firstName(s)}`, to: s.email, subject: `DA101: checking in before ${nextDue?.id ?? 'the next deadline'}` };
    else if (labBeforeDeadline && s.tier !== 'ok') action = { kind: 'ta', label: `Ask ${lab.ta.split(' ')[0]}`, ta: lab.ta, subject: `Follow-up at ${relativeDay(lab.next, now)}'s lab: ${s.name}` };
    else if (s.tier === 'critical' || (s.tier === 'trending' && short === 'Activity dropped')) action = { kind: 'office', label: 'Book office hours', to: s.email, subject: 'DA101: office hours this week' };
    else if (late && nextDue) action = { kind: 'email', label: `Email ${nextDue.id} reminder`, to: s.email, subject: `DA101: ${nextDue.id} is due ${fmtDay(new Date(nextDue.due_at))}` };
    else if (s.tier !== 'ok') action = { kind: 'email', label: nextDue ? `Email about ${nextDue.id}` : 'Email', to: s.email, subject: `DA101: ${nextDue?.id ?? 'checking in'}` };
    else action = { kind: 'view', label: 'View' };

    Object.assign(s, { short, why, action, lastWeekMinutes: lastWeek, avgMinutes: myAvg });
  }

  // Summary
  const flagged = students.filter((s) => s.tier !== 'ok');
  const handoffs = Object.values(labs)
    .map((lab) => ({ lab, students: flagged.filter((s) => s.action.kind === 'ta' && s.group_id === lab.id) }))
    .filter((h) => h.students.length);
  const classWide = itemStats.filter((i) => i.classAvg !== null && i.classAvg < 60);

  return {
    flagged,
    handoffs,
    classWide,
    classAvgMinutes,
    nextDue,
    labs,
  };
}

function avgMinutes(s, completeWeek) {
  const weeks = s.weekly.filter((w) => w.week <= completeWeek && w.minutes !== null);
  return weeks.length ? weeks.reduce((a, w) => a + w.minutes, 0) / weeks.length : 0;
}
