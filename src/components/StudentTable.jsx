import { Fragment, useMemo, useState } from 'react';
import Icon from './Icon.jsx';
import { ChangeTag, actionHref } from './Sections.jsx';
import { TIERS, TIER_ORDER, TA_STYLE, initials } from '../lib/tiers.js';

const CAT_ORDER = { exam: 0, assignment: 1, quiz: 2 };
const CAT_NAME = { exam: 'Midterm', assignment: 'Assignment', quiz: 'Quiz' };
const fmtDay = (s) => new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const fmtWeekday = (s) => new Date(s).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '');
const pct = (n) => `${n.toFixed(1)}%`;
const ON_TRACK_PREVIEW = 3;

function Chip({ kind, label, tip }) {
  return (
    <span className={`chip chip-${kind}`} tabIndex={0}>
      {label}
      <span className="tooltip chip-tooltip" role="tooltip">
        <strong>{tip[0]}</strong>
        <span>{tip[1]}</span>
      </span>
    </span>
  );
}

function MissingCell({ s, itemWeight, events, now }) {
  const missing = s.results.filter((r) => r.state === 'missing');
  const heavy = missing.filter((r) => !r.dropped).sort((a, b) => CAT_ORDER[a.item.category] - CAT_ORDER[b.item.category] || a.item.due_at.localeCompare(b.item.due_at));
  const dropped = missing.filter((r) => r.dropped);
  const pending = s.results.filter((r) => r.state === 'pending' && new Date(r.item.due_at) < now && r.item.category !== 'quiz');
  const excused = s.results.filter((r) => r.state === 'excused');
  const nothing = !heavy.length && !dropped.length && !pending.length && !excused.length;
  const w = (c) => `${(Math.round(itemWeight[c] * 10) / 10).toString()}% of final grade`;
  return (
    <div className="missing-cell">
      {heavy.map((r) => (
        <Chip
          key={r.item.id}
          kind={r.item.category}
          label={r.item.id}
          tip={[`${r.item.id} · ${r.item.category === 'exam' ? 'Midterm' : r.item.title.split(' - ')[1] ?? r.item.title}`, `${w(r.item.category)} · missed ${fmtDay(r.item.due_at)}`]}
        />
      ))}
      {pending.map((r) => (
        <Chip key={r.item.id} kind="ungraded" label={`${r.item.id} · ungraded`} tip={[`${r.item.id} · handed in, not graded yet`, 'Waiting for you to grade it']} />
      ))}
      {excused.map((r) => {
        const ev = events.find((e) => e.student.id === s.id && e.label.startsWith(r.item.id));
        return (
          <Chip
            key={r.item.id}
            kind="excused"
            label={`${r.item.id} · excused${ev ? `, make-up ${fmtWeekday(ev.date)}` : ''}`}
            tip={[`${r.item.id} · excused`, r.note || 'Not counted in the grade']}
          />
        );
      })}
      {dropped.map((r) => (
        <Chip key={r.item.id} kind="dropped" label={r.item.id} tip={[`${r.item.id} · dropped`, 'Lowest quiz is dropped · no effect on grade']} />
      ))}
      {nothing && <span className="muted-dash" aria-label="Nothing missing">—</span>}
    </div>
  );
}

function StatusPill({ s }) {
  const t = TIERS[s.tier];
  const why =
    s.tier === 'ok'
      ? ['On track', s.notEnrolled?.length ? `Joined ${fmtDay(s.enrolled_on)} · earlier items not counted` : 'No risk signals']
      : [`Why ${t.label.toLowerCase()}`, [...s.reasons.map((r) => r.text), s.missing.filter((m) => !m.dropped).length ? `${s.missing.filter((m) => !m.dropped).length} missed items` : null].filter(Boolean).join(' · ')];
  return (
    <span className="status-pill" style={{ background: t.pillBg, borderColor: t.pillBorder, color: t.strong }} tabIndex={0}>
      <Icon name={t.icon} size={12} color={t.ink} />
      {t.label}
      <span className="tooltip chip-tooltip" role="tooltip">
        <strong>{why[0]}</strong>
        <span>{why[1]}</span>
      </span>
    </span>
  );
}

const COLUMNS = [
  { key: 'name', label: 'Student', width: 236, sort: (a, b) => a.name.localeCompare(b.name) },
  { key: 'ta', label: 'TA', width: 52 },
  { key: 'grade', label: 'Grade', width: 84, sort: (a, b) => a.grade - b.grade },
  { key: 'missing', label: 'Missing work', width: 252, sort: (a, b) => b.weightLost - a.weightLost },
  { key: 'week', label: 'Last week', width: 104, sort: (a, b) => a.lastWeekMinutes - b.lastWeekMinutes },
  { key: 'status', label: 'Status', width: 140, sort: (a, b) => TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier) || a.grade - b.grade },
  { key: 'action', label: 'Action' },
];

export default function StudentTable({ analysis, rec, groups }) {
  const [query, setQuery] = useState('');
  const [tier, setTier] = useState('all');
  const [tas, setTas] = useState([]);
  const [sort, setSort] = useState({ key: 'status', dir: 1 });
  const [showAll, setShowAll] = useState(false);
  const [open, setOpen] = useState(null);
  const { students, itemWeight, events, now } = analysis;

  const counts = useMemo(() => Object.fromEntries(TIER_ORDER.map((t) => [t, students.filter((s) => s.tier === t).length])), [students]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const col = COLUMNS.find((c) => c.key === sort.key);
    return students
      .filter((s) => tier === 'all' || s.tier === tier)
      .filter((s) => !tas.length || tas.includes(s.group_id))
      .filter((s) => !q || s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q))
      .sort((a, b) => col.sort(a, b) * sort.dir);
  }, [students, tier, tas, query, sort]);

  const isDefaultView = !query && tier === 'all' && !tas.length && sort.key === 'status' && sort.dir === 1;
  const flaggedCount = filtered.filter((s) => s.tier !== 'ok').length;
  const visible = isDefaultView && !showAll ? filtered.slice(0, flaggedCount + ON_TRACK_PREVIEW) : filtered;
  const hidden = filtered.length - visible.length;

  const toggleSort = (key) => setSort((s) => (s.key === key ? { key, dir: -s.dir } : { key, dir: 1 }));
  const toggleTa = (g) => setTas((t) => (t.includes(g) ? t.filter((x) => x !== g) : [...t, g]));

  return (
    <section className="all-students" id="all-students" aria-label="All students">
      <div className="all-title">
        <h2 className="all-pill">All students</h2>
        <span className="all-count">{students.length}</span>
      </div>

      <div className="filters">
        <label className="search">
          <Icon name="search" size={14} color="#6b6b6b" />
          <input type="search" placeholder="Search by name or ID" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search by name or ID" />
        </label>
        <button className={`filter-pill all${tier === 'all' ? ' selected' : ''}`} onClick={() => setTier('all')} aria-pressed={tier === 'all'}>
          All <span className="pill-count">{students.length}</span>
        </button>
        {TIER_ORDER.map((t) => (
          <button
            key={t}
            className={`filter-pill${tier === t ? ' selected' : ''}`}
            style={{ background: TIERS[t].pillBg, borderColor: tier === t ? TIERS[t].strong : TIERS[t].pillBorder, color: TIERS[t].strong }}
            onClick={() => setTier(tier === t ? 'all' : t)}
            aria-pressed={tier === t}
          >
            <Icon name={TIERS[t].icon} size={13} color={TIERS[t].ink} />
            {TIERS[t].label} <span>{counts[t]}</span>
          </button>
        ))}
        <div className="ta-filter" role="group" aria-label="Filter by TA">
          <span className="ta-label">TA</span>
          {groups.map((g) => {
            const st = TA_STYLE[g.id];
            const on = tas.includes(g.id);
            return (
              <button
                key={g.id}
                className={`ta-avatar${on ? ' selected' : ''}`}
                style={{ background: st.bg, borderColor: on ? st.ink : st.border, color: st.ink }}
                onClick={() => toggleTa(g.id)}
                aria-pressed={on}
                aria-label={`${g.ta}, ${g.id}`}
              >
                {initials(g.ta)}
                <span className="tooltip chip-tooltip below" role="tooltip">
                  <strong>{g.ta}</strong>
                  <span>{g.id} · {g.lab}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="table" role="table" aria-label="All students">
        <div className="tr th" role="row">
          {COLUMNS.map((c) => (
            <div key={c.key} className="td" role="columnheader" style={c.key === 'missing' ? { flex: '1 1 252px' } : c.width ? { width: c.width, flexShrink: 0 } : { flex: '1 0 150px' }} aria-sort={sort.key === c.key ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined}>
              {c.sort ? (
                <button className="sort-button" onClick={() => toggleSort(c.key)}>
                  {c.label} <span aria-hidden="true">{sort.key === c.key ? (sort.dir === 1 ? '↓' : '↑') : '↓'}</span>
                </button>
              ) : (
                c.label
              )}
            </div>
          ))}
        </div>
        {visible.map((s) => {
          const t = TIERS[s.tier];
          const st = TA_STYLE[s.group_id];
          const href = actionHref(s, rec.nextDue);
          const isOpen = open === s.id;
          const gradeColor = s.tier === 'trending' ? '#3d3d3d' : t.ink;
          return (
            <Fragment key={s.id}>
              <div className={`tr${isOpen ? ' open' : ''}`} role="row">
                <div className="td name-cell" role="cell" style={{ width: 236, flexShrink: 0 }}>
                  <button className="name-button" onClick={() => setOpen(isOpen ? null : s.id)} aria-expanded={isOpen}>
                    {s.name}
                  </button>
                  <span className="student-id">{s.id}</span>
                  <ChangeTag change={s.change} compact />
                </div>
                <div className="td" role="cell" style={{ width: 52, flexShrink: 0 }}>
                  <span className="ta-mini" style={{ background: st.bg, borderColor: st.border, color: st.ink }} title={s.group.ta}>
                    {initials(s.group.ta)}
                  </span>
                </div>
                <div className="td grade" role="cell" style={{ width: 84, flexShrink: 0, color: gradeColor }}>{pct(s.grade)}</div>
                <div className="td" role="cell" style={{ flex: '1 1 252px' }}>
                  <MissingCell s={s} itemWeight={itemWeight} events={events} now={now} />
                </div>
                <div className="td week" role="cell" style={{ width: 104, flexShrink: 0, color: s.lastWeekMinutes === 0 ? '#d2412b' : undefined }}>
                  {s.lastWeekMinutes} min
                </div>
                <div className="td" role="cell" style={{ width: 140, flexShrink: 0 }}>
                  <StatusPill s={s} />
                </div>
                <div className="td" role="cell" style={{ flex: '1 0 150px' }}>
                  {href ? (
                    <a className="action-pill" href={href}>{s.action.label} →</a>
                  ) : (
                    <button className="view-link" onClick={() => setOpen(isOpen ? null : s.id)} aria-expanded={isOpen}>View</button>
                  )}
                </div>
              </div>
              {isOpen && (
                <div className="tr detail" role="row">
                  <div className="td" role="cell" style={{ flex: 1 }}>
                    {['quiz', 'assignment', 'exam'].filter((c) => s.cat[c] !== null).map((c) => `${CAT_NAME[c]} ${Math.round(s.cat[c])}%`).join(' · ')}
                    {' · '}
                    {Math.round(s.avgMinutes)} min/week online (class {Math.round(rec.classAvgMinutes)})
                    {s.tier !== 'ok' && <> · <span className="detail-why">{s.why}</span></>}
                  </div>
                </div>
              )}
            </Fragment>
          );
        })}
        {visible.length === 0 && (
          <div className="tr" role="row">
            <div className="td empty" role="cell" style={{ flex: 1 }}>No students match these filters.</div>
          </div>
        )}
      </div>

      <div className="legend">
        <span className="hand legend-label">missing work, by weight:</span>
        <span className="chip chip-exam">M1</span> <span className="legend-text">exam 20%</span>
        <span className="chip chip-assignment">A2</span> <span className="legend-text">assignment 10%</span>
        <span className="chip chip-quiz">Q5</span> <span className="legend-text">quiz {Math.round(itemWeight.quiz * 10) / 10}%</span>
        <span className="chip chip-ungraded">A2 · ungraded</span>
        <span className="chip chip-dropped">Q1</span> <span className="legend-text">dropped</span>
      </div>

      <div className="table-footer">
        <span className="hand">
          {isDefaultView ? 'sorted by risk, then grade' : `${filtered.length} of ${students.length} students`}
          {hidden > 0 && ` · ${hidden} more on-track students`}
        </span>
        {isDefaultView && (
          <button className="show-all" onClick={() => setShowAll((v) => !v)}>
            {showAll ? 'Show fewer' : `Show all ${students.length} students`}
          </button>
        )}
      </div>
    </section>
  );
}
