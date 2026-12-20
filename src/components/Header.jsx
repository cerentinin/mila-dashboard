import { useState } from 'react';

const fmtDate = (d) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '');

export default function Header({ course, now, week, weeks, activeCount, withdrawn, teacher }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="header">
      <div className="header-text">
        <h1 className="title">Who needs you this week</h1>
        <p className="subtitle">
          {course.title} ({course.code}) · Week {week} of {weeks} · {fmtDate(now)} · {activeCount} active students
          {withdrawn.length > 0 && <> · {withdrawn.length} withdrawn</>}
          {withdrawn.length > 0 && (
            <span className="popover-anchor">
              <button className="link-button" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
                View
              </button>
              {open && (
                <span className="popover" role="dialog" aria-label="Withdrawn students">
                  {withdrawn.map((s) => (
                    <span key={s.id} className="popover-line">
                      <strong>{s.name}</strong> ({s.id}) withdrew on {fmtDate(new Date(s.status_changed_on))}.
                    </span>
                  ))}
                  <span className="popover-note">Not counted in any list or average.</span>
                </span>
              )}
            </span>
          )}
        </p>
      </div>
      <div className="collaborator">
        <img className="avatar-mn" src="/mila-novak.png" alt="" width="32" height="32" />
        <span>{teacher.name}</span>
      </div>
    </header>
  );
}
