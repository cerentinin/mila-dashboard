import Icon from './Icon.jsx';
import { relativeDay } from '../lib/recommend.js';
import { mailto } from '../lib/mailto.js';

export default function Summary({ analysis, rec, changes, week, weeks }) {
  const flagged = rec.flagged.length;
  const onTrack = analysis.students.filter((s) => s.tier === 'ok').length;
  const ungraded = analysis.ungraded.filter((u) => u.pastDue);

  const line2 = [];
  for (const h of rec.handoffs) {
    line2.push(`${h.students.length} of the ${flagged} are in ${h.lab.id} and ${h.lab.ta.split(' ')[0]}'s lab is ${relativeDay(h.lab.next, analysis.now)}`);
  }
  for (const u of ungraded) line2.push(`${u.count} ${u.item.id} submissions have waited ${u.daysWaiting} days to be graded`);
  for (const c of rec.classWide) line2.push(`${c.item.id}: ${Math.round(c.classAvg)}% class average`);

  const changeText = [
    changes.new.length && `${changes.new.length} new`,
    changes.worse.length && `${changes.worse.length} worse`,
    changes.better.length && `${changes.better.length} better`,
    changes.left.length && `${changes.left.length} off the list`,
  ].filter(Boolean);

  const tas = analysis.groups ? Object.values(analysis.groups).map((g) => g.ta.split(' ')[0]) : [];

  return (
    <section className="summary-row" aria-label="Summary">
      <div className="summary-card">
        <span className="tag-summary">
          <Icon name="sparkle" size={11} color="#6a4fe0" />
          Summary
        </span>
        <p className="summary-main">
          {flagged} students need attention.
          {changeText.length > 0 && <> Since last week: {changeText.join(', ')}; the other {onTrack} are still on track.</>}
        </p>
        <p className="summary-sub">{line2.join(' · ')}.</p>
        <svg className="week-sticker" width="89" height="51" viewBox="0 0 89 51" role="img" aria-label={`Week ${week} of ${weeks}`}>
          <rect y="11.6905" width="84" height="39" rx="19.5" transform="rotate(-8 0 11.6905)" fill="#fff" />
          <text transform="translate(22.4897 10.0445) rotate(-8)" fill="#6A4FE0" fontFamily="Architects Daughter" fontSize="13" letterSpacing="0.08em">
            <tspan x="0" y="12.7896">WEEK</tspan>
          </text>
          <text transform="translate(21.0337 28.4261) rotate(-8)" fill="#6A4FE0" fontFamily="Figtree" fontSize="15" fontWeight="600">
            <tspan x="0" y="14.25">{week} of {weeks}</tspan>
          </text>
          <rect x="0.847081" y="12.3289" width="82.5" height="37.5" rx="18.75" transform="rotate(-8 0.847081 12.3289)" fill="none" stroke="#7B61FF" strokeWidth="1.5" />
        </svg>
      </div>

      <div className="next-steps">
        {rec.handoffs.map((h, i) => (
          <div key={h.lab.id} className="next-step" style={{ transform: `rotate(${i % 2 ? 0.8 : -1}deg)` }}>
            <span className="hand next-label">next step</span>
            <a
              className="next-button"
              href={mailto({
                subject: `Follow-up at ${relativeDay(h.lab.next, analysis.now)}'s lab`,
                body: `Hi ${h.lab.ta.split(' ')[0]},\n\nCould you check in with these students at the lab?\n\n${h.students
                  .map((s) => `- ${s.name} (${s.id}): ${s.why}`)
                  .join('\n')}\n\nThanks,\nMila`,
              })}
            >
              Email {h.lab.ta.split(' ')[0]} about the {h.students.length} →
            </a>
          </div>
        ))}
        {rec.classWide.map((c, i) => {
          const topic = c.item.title.split(' - ')[1] ?? c.item.title;
          return (
            <div key={c.item.id} className="next-step" style={{ transform: `rotate(${(i + rec.handoffs.length) % 2 ? 0.8 : -1}deg)` }}>
              <span className="hand next-label">next step</span>
              <a
                className="next-button"
                href={mailto({
                  subject: `Revisit ${topic.toLowerCase()} in labs`,
                  body: `Hi ${tas.join(' and ')},\n\n${c.item.id} (${topic}) averaged ${Math.round(c.classAvg)}% across the class. Could you spend some time on it in this week's labs?\n\nThanks,\nMila`,
                })}
              >
                Ask TAs to revisit {topic.toLowerCase()} →
              </a>
            </div>
          );
        })}
      </div>
    </section>
  );
}
