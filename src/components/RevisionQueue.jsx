import { useMemo, useState } from 'react';
import { SECTIONS } from '../constants';
import { formatPretty } from '../utils/dates';
import { updateEntry } from '../hooks/useEntries';

export default function RevisionQueue({ entries }) {
  const [filter, setFilter] = useState('ALL');
  const [marking, setMarking] = useState({});

  const pending = useMemo(() =>
    entries
      .filter(e => e.needsRevision && !e.revisionDone)
      .sort((a, b) => b.date.localeCompare(a.date)),
    [entries]
  );

  const filtered = filter === 'ALL' ? pending : pending.filter(e => e.section === filter);
  const sections = [...new Set(pending.map(e => e.section))];

  async function markDone(id) {
    setMarking(m => ({ ...m, [id]: true }));
    await updateEntry(id, { revisionDone: true });
    setMarking(m => ({ ...m, [id]: false }));
  }

  return (
    <div className="card">
      <div className="card__head">
        <h3>📚 Revision queue</h3>
        <span className="revision-count">
          {pending.length} topic{pending.length !== 1 ? 's' : ''} pending
        </span>
      </div>

      {pending.length > 0 && sections.length > 1 && (
        <div className="revision-filter">
          <button
            className={`rev-filter-btn ${filter === 'ALL' ? 'rev-filter-btn--active' : ''}`}
            onClick={() => setFilter('ALL')}
          >
            All ({pending.length})
          </button>
          {sections.map(s => (
            <button
              key={s}
              className={`rev-filter-btn ${filter === s ? 'rev-filter-btn--active' : ''}`}
              style={filter === s ? { borderColor: SECTIONS[s]?.color, color: SECTIONS[s]?.color } : {}}
              onClick={() => setFilter(s)}
            >
              {s} ({pending.filter(e => e.section === s).length})
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="empty">
          {pending.length === 0
            ? 'No topics flagged for revision. Keep it up!'
            : 'No items in this section.'}
        </p>
      ) : (
        <div className="revision-list">
          {filtered.map(e => {
            const sec = SECTIONS[e.section];
            return (
              <div key={e.id} className="revision-item">
                <div className="revision-item__left">
                  <span className="dot" style={{ background: sec?.color }} />
                  <div>
                    <div className="revision-item__topic">
                      {e.topic}
                      {e.subsection && e.subsection !== e.section &&
                        <span className="revision-item__sub"> · {e.subsection}</span>}
                    </div>
                    <div className="revision-item__meta">
                      {formatPretty(e.date)} · Acc: <span style={{ color: 'var(--danger)' }}>{e.accuracy}%</span> · {e.attempted} Qs
                      {e.mistakeTags?.length > 0 && ` · ${e.mistakeTags.join(', ')}`}
                    </div>
                    {e.notes && <div className="revision-item__notes">{e.notes}</div>}
                  </div>
                </div>
                <button
                  className="btn btn--ghost btn--sm revision-done-btn"
                  onClick={() => markDone(e.id)}
                  disabled={marking[e.id]}
                >
                  {marking[e.id] ? '…' : '✓ Done'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {entries.filter(e => e.revisionDone).length > 0 && (
        <p className="hint" style={{ marginTop: 8 }}>
          {entries.filter(e => e.revisionDone).length} topic{entries.filter(e => e.revisionDone).length > 1 ? 's' : ''} marked as revised
        </p>
      )}
    </div>
  );
}
