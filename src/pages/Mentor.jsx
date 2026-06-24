import Dashboard from '../components/Dashboard';
import ConfigWarning from '../components/ConfigWarning';
import { useEntries } from '../hooks/useEntries';
import { useGoals } from '../hooks/useGoals';
import { useComments } from '../hooks/useComments';
import { firebaseConfigured } from '../firebase';

export default function Mentor() {
  const { entries, loading, error } = useEntries();
  const { goals } = useGoals();
  const { comments } = useComments();

  if (!firebaseConfigured) return <ConfigWarning />;

  return (
    <div className="page">
      <div className="mentor-banner">
        👁 Mentor view — all data is live. Leave notes below and assign tasks from the Task Board.
      </div>
      {error && <div className="status status--error">{error}</div>}
      {loading ? (
        <p className="empty">Loading…</p>
      ) : (
        <Dashboard
          entries={entries}
          goals={goals}
          comments={comments}
          readOnly={true}
          canWriteComments={true}
          canManageTasks={true}
        />
      )}
    </div>
  );
}
