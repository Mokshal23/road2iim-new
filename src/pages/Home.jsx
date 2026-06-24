import { useState } from 'react';
import SectionTabs from '../components/SectionTabs';
import EntryForm from '../components/EntryForm';
import Dashboard from '../components/Dashboard';
import DailyGoalMeter from '../components/DailyGoalMeter';
import { useEntries } from '../hooks/useEntries';
import { useGoals } from '../hooks/useGoals';
import { useComments } from '../hooks/useComments';
import { useArticles } from '../hooks/useArticles';
import ConfigWarning from '../components/ConfigWarning';
import { firebaseConfigured } from '../firebase';

export default function Home() {
  const [tab, setTab] = useState('log');
  const [logSection, setLogSection] = useState('VARC');

  const { entries, loading, error } = useEntries();
  const { goals } = useGoals();
  const { comments } = useComments();
  const { articles } = useArticles();

  if (!firebaseConfigured) return <ConfigWarning />;

  return (
    <div className="page">
      {!loading && (
        <DailyGoalMeter entries={entries} articles={articles} />
      )}

      <div className="tab-row">
        <button className={`tab ${tab === 'log' ? 'tab--active' : ''}`} onClick={() => setTab('log')}>Log session</button>
        <button className={`tab ${tab === 'dashboard' ? 'tab--active' : ''}`} onClick={() => setTab('dashboard')}>Dashboard</button>
      </div>

      {error && <div className="status status--error">{error}</div>}
      {loading ? (
        <p className="empty">Loading your data…</p>
      ) : tab === 'log' ? (
        <>
          <SectionTabs value={logSection} onChange={setLogSection} />
          <EntryForm key={logSection} sectionKey={logSection} />
        </>
      ) : (
        <Dashboard
          entries={entries}
          goals={goals}
          comments={comments}
          readOnly={false}
          canWriteComments={false}
          canManageTasks={false}
        />
      )}
    </div>
  );
}
