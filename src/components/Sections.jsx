import Icon from './Icon.jsx';
import arrowSvg from '../assets/figma/arrow.svg?raw';
import { TIERS } from '../lib/tiers.js';
import { mailto } from '../lib/mailto.js';

// Tilts read from the Figma frame (Figma rotation r = CSS rotate(-r)). Same pattern in every section.
const TILTS = [1, -0.8, -0.7, 0.9];
const TAPE_TILTS = [4, -3, 4, -3];

const CHANGE = {
  new: { label: 'New', ink: '#5f45d6', icon: 'sparkle' },
  worse: { label: 'Worse ↓', ink: '#c0392b' },
  better: { label: 'Better ↑', ink: '#2e7d45' },
};

export function ChangeTag({ change, compact }) {
  const c = CHANGE[change];
  if (!c) return null;
  return (
    <span className={`change-tag${compact ? ' compact' : ''}`} style={{ color: c.ink }}>
      {c.label}
      {c.icon && <Icon name={c.icon} size={10} color={c.ink} />}
    </span>
  );
}

export function actionHref(s, nextDue) {
  const a = s.action;
  if (a.kind === 'ta') {
    return mailto({ subject: a.subject, body: `Hi ${a.ta.split(' ')[0]},\n\nCould you check in with ${s.name} (${s.id}) at the lab? ${s.why}.\n\nThanks,\nMila` });
  }
  if (a.kind === 'office') {
    return mailto({ to: a.to, subject: a.subject, body: `Hi ${s.name.split(' ')[0]},\n\nCould you come to my office hours this week? I'd like to talk about how the course is going${nextDue ? ` before ${nextDue.id} is due` : ''}.\n\nBest,\nMila` });
  }
  if (a.kind === 'email') return mailto({ to: a.to, subject: a.subject });
  return null;
}

function StickyCard({ s, index, nextDue }) {
  const t = TIERS[s.tier];
  const href = actionHref(s, nextDue);
  return (
    <article
      className="sticky"
      style={{ '--card': t.card, '--tier': t.ink, '--strong': t.strong, '--divider': t.divider, '--btn-border': t.btnBorder, transform: `rotate(${TILTS[index % TILTS.length]}deg)` }}
      aria-label={`${s.displayName}, ${Math.round(s.grade)}%, ${t.label}`}
    >
      <span className="tape" style={{ background: t.tape, transform: `rotate(${TAPE_TILTS[index % TAPE_TILTS.length]}deg)` }} aria-hidden="true" />
      <div className="sticky-top">
        <span className="sticky-grade">{Math.round(s.grade)}%</span>
        <ChangeTag change={s.change} />
      </div>
      <h3 className="sticky-name">{s.name}</h3>
      <p className="sticky-short">{s.short}</p>
      <span className="sticky-divider" aria-hidden="true" />
      <p className="sticky-why">{s.why}</p>
      <div className="sticky-footer">
        {href && (
          <a className="sticky-button" href={href}>
            {s.action.label} →
          </a>
        )}
      </div>
      <svg className="fold" width="23" height="23" viewBox="0 0 23 23" aria-hidden="true">
        <path d="M22.3806 0.383953L21.9966 22.3806L0 21.9966L22.3806 0.383953Z" fill="#fff" />
        <path d="M22.3806 0.383953L0 21.9966L4.27863 6.0689L22.3806 0.383953Z" fill={t.fold} />
      </svg>
    </article>
  );
}

function Section({ tier, students, nextDue, note }) {
  const t = TIERS[tier];
  return (
    <section className="tier-section" aria-label={`${t.label}, ${students.length} students`}>
      <h2 className="tier-pill" style={{ background: t.pillBg, borderColor: t.pillBorder }}>
        <Icon name={t.icon} size={13} color={t.ink} />
        <span>{t.label}</span>
        <span className="tier-count" style={{ color: t.ink }}>{students.length}</span>
      </h2>
      <div className="tier-body">
        <Icon name="smile" size={22} color="#8a8a8a" style={{ position: 'absolute', right: 10, top: -11, background: '#fff', borderRadius: '50%' }} />
        <div className="stickies">
          {students.map((s, i) => (
            <StickyCard key={s.id} s={s} index={i} nextDue={nextDue} />
          ))}
          {students.length === 0 && <p className="hand empty-note">nobody here this week</p>}
        </div>
        {note && <p className="hand tier-note">{note}</p>}
      </div>
    </section>
  );
}

export default function Sections({ students, nextDue }) {
  const by = (tier) =>
    students.filter((s) => s.tier === tier).sort((a, b) => a.grade - b.grade);
  const trending = by('trending');
  const newTrending = trending.filter((s) => s.change === 'new');
  const note =
    newTrending.length && newTrending.length === trending.length
      ? `${trending.length === 2 ? 'both are' : trending.length === 1 ? 'this one is' : 'all are'} new since last week — worth a quick check-in`
      : null;

  return (
    <div className="sections-wrap">
      <span className="start-arrow" aria-hidden="true" dangerouslySetInnerHTML={{ __html: arrowSvg }} />
      <span className="hand start-note" aria-hidden="true">start here</span>
      <div className="sections">
        <Section tier="critical" students={by('critical')} nextDue={nextDue} />
        <Section tier="warning" students={by('warning')} nextDue={nextDue} />
        <Section tier="trending" students={trending} nextDue={nextDue} note={note} />
      </div>
    </div>
  );
}
