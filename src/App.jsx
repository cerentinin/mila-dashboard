import { useMemo } from 'react';
import course from './data/course.json';
import { analyze, compareWithLastWeek } from './lib/engine.js';
import { recommend } from './lib/recommend.js';
import Sidebar from './components/Sidebar.jsx';
import Header from './components/Header.jsx';
import Summary from './components/Summary.jsx';
import Sections from './components/Sections.jsx';
import StudentTable from './components/StudentTable.jsx';

export default function App() {
  // All numbers come from course.json, computed once in the browser. "Now" is the snapshot time in the data.
  const { analysis, changes, rec } = useMemo(() => {
    const analysis = analyze(course);
    const changes = compareWithLastWeek(course, analysis);
    const rec = recommend(analysis, course);
    return { analysis, changes, rec };
  }, []);

  return (
    <div className="app" id="top">
      <Sidebar course={course.course} flaggedCount={rec.flagged.length} activeCount={analysis.students.length} />
      <main className="content">
        <Header
          course={course.course}
          now={analysis.now}
          week={course.current_week}
          weeks={course.course.weeks_in_term}
          activeCount={analysis.students.length}
          withdrawn={analysis.withdrawn}
          teacher={course.course.teacher}
        />
        <Summary analysis={analysis} rec={rec} changes={changes} week={course.current_week} weeks={course.course.weeks_in_term} />
        <Sections students={rec.flagged} nextDue={rec.nextDue} />
        <a className="fold-note" href="#all-students">
          <span className="fold-line" aria-hidden="true" />
          <span className="hand">all students below ↓</span>
        </a>
        <StudentTable analysis={analysis} rec={rec} groups={course.course.groups} />
      </main>
    </div>
  );
}
