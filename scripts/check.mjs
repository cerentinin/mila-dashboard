// Prints the engine's view of every student so the rules can be checked by hand.
import { readFileSync } from 'node:fs';
import { analyze, fmt } from '../src/lib/engine.js';

const course = JSON.parse(readFileSync(new URL('../src/data/course.json', import.meta.url)));
const r = analyze(course);

const order = { critical: 0, warning: 1, trending: 2, ok: 3 };
const rows = [...r.students].sort((a, b) => order[a.tier] - order[b.tier] || a.grade - b.grade);
for (const s of rows) {
  console.log(
    s.tier.padEnd(9),
    s.id,
    s.displayName.slice(0, 26).padEnd(26),
    s.group_id,
    'grade', fmt(s.grade, 1).padStart(5),
    'Q', fmt(s.cat.quiz).padStart(3), 'A', fmt(s.cat.assignment).padStart(3), 'M', fmt(s.cat.exam).padStart(3),
    'miss', s.missing.map((m) => m.item.id).join(',').padEnd(12),
    'lost', fmt(s.weightLost, 1).padStart(4),
    'late', s.lateItems.map((m) => m.item.id).join(',').padEnd(6),
    'act', s.activityChange === null ? '  –' : `${Math.round(s.activityChange * 100)}%`.padStart(4),
    'trend', fmt(s.scoreTrend).padStart(4),
    'idle', String(s.daysInactive).padStart(2),
    'pend', s.pending.map((m) => m.item.id).join(','),
    'soon', s.openSoon.map((m) => m.id).join(','),
    '|', s.reasons.map((x) => x.text).join('; '),
  );
}
console.log('\nWithdrawn:', r.withdrawn.map((s) => `${s.name} (${s.status_changed_on})`).join(', '));
console.log('Due this week:', r.dueSoon.map((i) => `${i.id} ${i.due_at}`).join(', '));
console.log('Ungraded:', r.ungraded.map((u) => `${u.item.id} x${u.count} (${u.daysWaiting}d)`).join(', '));
console.log('Events:', r.events.map((e) => `${e.date} ${e.label} ${e.student.name}`).join(', '));
console.log('Class avg per item:', r.itemStats.map((s) => `${s.item.id} ${fmt(s.classAvg)}`).join(', '));
console.log('Counts:', Object.entries(rows.reduce((m, s) => ((m[s.tier] = (m[s.tier] || 0) + 1), m), {})));
