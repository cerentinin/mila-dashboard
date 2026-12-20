import Icon from './Icon.jsx';

export default function Sidebar({ flaggedCount, course, activeCount }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="logo">
          <Icon name="notebook" size={20} color="#282727" />
        </span>
        <span className="brand-name">{course.institution.replace(' (fictional)', '')}</span>
      </div>

      <nav aria-label="Main">
        <a className="nav-item active" href="#top" aria-current="page">
          This week
          <span className="nav-badge" aria-label={`${flaggedCount} students need attention`}>{flaggedCount}</span>
        </a>
        {['Gradebook', 'Students', 'Schedule'].map((label) => (
          <span key={label} className="nav-item muted" tabIndex={0} aria-disabled="true">
            {label}
            <span className="tooltip nav-tooltip" role="tooltip">Not part of this prototype</span>
          </span>
        ))}
      </nav>

      <p className="hand courses-label">my courses</p>
      <div className="nav-item course">
        <span className="course-name">
          <span className="course-dot" aria-hidden="true" />
          {course.title}
        </span>
        <span className="course-count" aria-label={`${activeCount} active students`}>{activeCount}</span>
      </div>
    </aside>
  );
}
