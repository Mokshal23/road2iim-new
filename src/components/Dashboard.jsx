import { useState } from 'react';
import WeeklyTrends from './WeeklyTrends';
import SectionBalance from './SectionBalance';
import MistakePatterns from './MistakePatterns';
import TopicBreakdown from './TopicBreakdown';
import DayDrilldown from './DayDrilldown';
import GoalsPanel from './GoalsPanel';
import CommentsPanel from './CommentsPanel';
import StreakCalendar from './StreakCalendar';
import WeekComparison from './WeekComparison';
import RevisionQueue from './RevisionQueue';
import TaskBoard from './TaskBoard';
import { todayStr, weekRange } from '../utils/dates';

export default function Dashboard({ entries, goals, comments, readOnly = false, canWriteComments = false, canManageTasks = false }) {
  const [anchorDate, setAnchorDate] = useState(todayStr());
  const { start, end } = weekRange(anchorDate);
  const weekEntries = entries.filter((e) => e.date >= start && e.date <= end);

  return (
    <div className="dashboard">
      <CommentsPanel comments={comments} canWrite={canWriteComments} />

      <StreakCalendar entries={entries} />

      <WeeklyTrends entries={entries} anchorDate={anchorDate} onAnchorChange={setAnchorDate} />

      <WeekComparison entries={entries} />

      <div className="dashboard__row">
        <SectionBalance entries={weekEntries} />
        <MistakePatterns entries={weekEntries} />
      </div>

      <TopicBreakdown entries={weekEntries} />

      <GoalsPanel goals={goals} entries={entries} readOnly={readOnly} />

      <RevisionQueue entries={entries} />

      <TaskBoard canAdd={canManageTasks} />

      <DayDrilldown entries={entries} readOnly={readOnly} />
    </div>
  );
}
