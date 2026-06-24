import { useState, useMemo } from 'react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from 'recharts';
import { useMocks, addMock, removeMock } from '../hooks/useMocks';
import { todayStr, formatPretty, formatShort } from '../utils/dates';
import { firebaseConfigured } from '../firebase';
import ConfigWarning from '../components/ConfigWarning';

const SERIES = ['SimCAT', 'Cracku', 'TIME AIMCAT', 'Career Launcher', 'MBAVault', 'Other'];
const SECTIONS_M = [
  { key: 'varc', label: 'VARC', color: '#E8A33D' },
  { key: 'lrdi', label: 'LRDI', color: '#5B8DEF' },
  { key: 'qa', label: 'QA', color: '#2BB3A3' },
];

function blankSec() {
  return { score: '', percentile: '', attempted: '', correct: '', wrong: '', time: '' };
}
function blankForm() {
  return {
    date: todayStr(),
    series: 'SimCAT',
    number: '',
    overall: { score: '', percentile: '', attempted: '', correct: '', wrong: '' },
    varc: blankSec(),
    lrdi: blankSec(),
    qa: blankSec(),
    notes: '',
  };
}

export default function Mocks() {
  const { mocks, loading } = useMocks();
  const [form, setForm] = useState(blankForm());
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  if (!firebaseConfigured) return <ConfigWarning />;

  function patchForm(patch) { setForm(f => ({ ...f, ...patch })); }
  function patchSection(sec, patch) { setForm(f => ({ ...f, [sec]: { ...f[sec], ...patch } })); }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      await addMock({
        ...form,
        number: Number(form.number) || null,
        name: `${form.series}${form.number ? ` #${form.number}` : ''}`,
      });
      setStatus({ type: 'success', msg: 'Mock result saved!' });
      setForm(blankForm());
      setShowForm(false);
    } catch (err) {
      setStatus({ type: 'error', msg: err.message });
    } finally {
      setSaving(false);
    }
  }

  const chartData = useMemo(() =>
    [...mocks].sort((a, b) => a.date.localeCompare(b.date)).map(m => ({
      date: formatShort(m.date),
      overall: Number(m.overall?.percentile) || null,
      varc: Number(m.varc?.percentile) || null,
      lrdi: Number(m.lrdi?.percentile) || null,
      qa: Number(m.qa?.percentile) || null,
      name: m.name,
    })),
    [mocks]
  );

  const best = mocks.reduce((b, m) => Math.max(b, Number(m.overall?.percentile) || 0), 0);
  const avg = mocks.length
    ? Math.round(mocks.reduce((s, m) => s + (Number(m.overall?.percentile) || 0), 0) / mocks.length * 10) / 10
    : 0;
  const latest = mocks[0];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">🎯 Mock Test Analyzer</h1>
          <p className="page-subtitle">{mocks.length} mock{mocks.length !== 1 ? 's' : ''} logged
            {mocks.length > 0 && ` · Best: ${best}%ile · Avg: ${avg}%ile`}
          </p>
        </div>
        <button className="btn btn--primary" onClick={() => setShowForm(v => !v)}>
          {showForm ? 'Cancel' : '+ Log mock'}
        </button>
      </div>

      {showForm && (
        <div className="card">
          <h3>Log mock test result</h3>
          <form onSubmit={handleSubmit}>
            <div className="mock-form-top">
              <label>
                Date
                <input type="date" max={todayStr()} value={form.date} onChange={e => patchForm({ date: e.target.value })} required />
              </label>
              <label>
                Series
                <select value={form.series} onChange={e => patchForm({ series: e.target.value })}>
                  {SERIES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>
              <label>
                Number <span className="optional">(optional)</span>
                <input type="number" min="1" value={form.number} placeholder="e.g. 3" onChange={e => patchForm({ number: e.target.value })} />
              </label>
            </div>

            <div className="mock-section-block">
              <h4 className="mock-section-head" style={{ color: 'var(--text)' }}>Overall</h4>
              <div className="mock-row-grid">
                {['score', 'percentile', 'attempted', 'correct', 'wrong'].map(f => (
                  <label key={f}>
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                    <input
                      type="number" min="0" step="0.01"
                      value={form.overall[f]}
                      onChange={e => patchSection('overall', { [f]: e.target.value })}
                      required={f === 'score' || f === 'percentile'}
                    />
                  </label>
                ))}
              </div>
            </div>

            {SECTIONS_M.map(s => (
              <div key={s.key} className="mock-section-block">
                <h4 className="mock-section-head" style={{ color: s.color }}>{s.label}</h4>
                <div className="mock-row-grid">
                  {['score', 'percentile', 'attempted', 'correct', 'wrong', 'time'].map(f => (
                    <label key={f}>
                      {f === 'time' ? 'Time (min)' : f.charAt(0).toUpperCase() + f.slice(1)}
                      <input
                        type="number" min="0" step="0.01"
                        value={form[s.key][f]}
                        onChange={e => patchSection(s.key, { [f]: e.target.value })}
                      />
                    </label>
                  ))}
                </div>
              </div>
            ))}

            <label className="article-form-full" style={{ marginTop: 10 }}>
              Notes <span className="optional">(optional)</span>
              <textarea
                className="article-textarea"
                rows={2}
                value={form.notes}
                placeholder="What went well, what to focus on next…"
                onChange={e => patchForm({ notes: e.target.value })}
              />
            </label>

            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 8 }}>
              <button type="submit" className="btn btn--primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save result'}
              </button>
              {status && <span className={`status-inline status-inline--${status.type}`}>{status.msg}</span>}
            </div>
          </form>
        </div>
      )}

      {mocks.length > 0 && (
        <div className="card">
          <div className="card__head"><h3>Percentile trend</h3></div>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={chartData} margin={{ top: 5, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" stroke="var(--text-secondary)" fontSize={12} />
              <YAxis stroke="var(--text-secondary)" fontSize={12} domain={[0, 100]} />
              <Tooltip
                contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
                formatter={(v, name) => [`${v}%ile`, name]}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="overall" name="Overall" stroke="var(--text)" strokeWidth={2.5} dot={{ r: 4 }} connectNulls />
              {SECTIONS_M.map(s => (
                <Line key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={s.color} strokeWidth={1.5} dot={{ r: 3 }} connectNulls strokeDasharray="4 2" />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {loading ? (
        <p className="empty">Loading mocks…</p>
      ) : mocks.length === 0 ? (
        <p className="empty">No mock tests logged yet. Log your first SimCAT or Cracku result above.</p>
      ) : (
        <div className="mock-list">
          {mocks.map(m => {
            const isOpen = expandedId === m.id;
            const pct = Number(m.overall?.percentile);
            const score = Number(m.overall?.score);
            return (
              <div key={m.id} className="mock-card">
                <div className="mock-card__top">
                  <div>
                    <div className="mock-card__name">{m.name}</div>
                    <div className="mock-card__date">{formatPretty(m.date)}</div>
                  </div>
                  <div className="mock-card__overall">
                    {score ? <span className="mock-score">{score}</span> : null}
                    {pct ? <span className="mock-pct">{pct}%ile</span> : null}
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn--ghost btn--sm" onClick={() => setExpandedId(isOpen ? null : m.id)}>
                      {isOpen ? 'Collapse' : 'Details'}
                    </button>
                    <button className="icon-btn" onClick={() => removeMock(m.id)} aria-label="Delete mock">🗑</button>
                  </div>
                </div>

                <div className="mock-card__sections">
                  {SECTIONS_M.map(s => {
                    const sp = Number(m[s.key]?.percentile);
                    const ss = Number(m[s.key]?.score);
                    if (!sp && !ss) return null;
                    return (
                      <div key={s.key} className="mock-section-pill" style={{ borderColor: s.color }}>
                        <span style={{ color: s.color }}>{s.label}</span>
                        {ss ? <span>{ss} pts</span> : null}
                        {sp ? <span>{sp}%ile</span> : null}
                      </div>
                    );
                  })}
                </div>

                {isOpen && (
                  <div className="mock-details">
                    {SECTIONS_M.map(s => {
                      const d = m[s.key] || {};
                      return (
                        <div key={s.key} className="mock-detail-row">
                          <span className="mock-detail-label" style={{ color: s.color }}>{s.label}</span>
                          {['score','percentile','attempted','correct','wrong','time'].map(f => (
                            d[f] ? <span key={f} className="mock-detail-stat"><span className="mock-detail-key">{f === 'time' ? 'time' : f}</span> {d[f]}{f === 'percentile' ? '%ile' : f === 'time' ? 'min' : ''}</span> : null
                          ))}
                        </div>
                      );
                    })}
                    {m.notes && <p className="mock-notes">{m.notes}</p>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
