import { useState, useMemo } from 'react';
import { useConcepts, addConcept, removeConcept } from '../hooks/useConcepts';
import { SECTION_LIST, TOPIC_SUGGESTIONS } from '../constants';
import { todayStr, formatPretty } from '../utils/dates';
import { firebaseConfigured } from '../firebase';
import ConfigWarning from '../components/ConfigWarning';

const CONCEPT_TYPES = ['Formula', 'Technique', 'Rule', 'Vocabulary', 'Framework', 'Shortcut'];
const TYPE_ICON = {
  Formula: '∑', Technique: '🎯', Rule: '📐', Vocabulary: '🔤', Framework: '🗂', Shortcut: '⚡',
};
const TYPE_COLOR = {
  Formula: '#E8A33D', Technique: '#5B8DEF', Rule: '#2BB3A3', Vocabulary: '#A78BFA', Framework: '#E0566B', Shortcut: '#4caf7d',
};

function blankForm() {
  return { section: 'QA', topic: '', type: 'Formula', title: '', content: '', example: '', tags: '' };
}

export default function ConceptVault() {
  const { concepts, loading } = useConcepts();
  const [form, setForm] = useState(blankForm());
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);
  const [filterSection, setFilterSection] = useState('ALL');
  const [filterType, setFilterType] = useState('ALL');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  if (!firebaseConfigured) return <ConfigWarning />;

  function patchForm(patch) { setForm(f => ({ ...f, ...patch })); }

  const topicOptions = useMemo(() => {
    const all = [];
    Object.values(TOPIC_SUGGESTIONS).forEach(arr => all.push(...arr));
    return [...new Set(all)];
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) return;
    setSaving(true);
    setStatus(null);
    try {
      const tagsArr = form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [];
      await addConcept({ ...form, tags: tagsArr, title: form.title.trim(), content: form.content.trim() });
      setStatus({ type: 'success', msg: 'Saved to vault!' });
      setForm(blankForm());
      setShowForm(false);
    } catch (err) {
      setStatus({ type: 'error', msg: err.message });
    } finally {
      setSaving(false);
    }
  }

  const filtered = useMemo(() => {
    return concepts.filter(c => {
      const sOk = filterSection === 'ALL' || c.section === filterSection;
      const tOk = filterType === 'ALL' || c.type === filterType;
      const q = search.toLowerCase();
      const sQuery = !q || c.title.toLowerCase().includes(q) || c.content.toLowerCase().includes(q) || (c.tags || []).some(t => t.toLowerCase().includes(q));
      return sOk && tOk && sQuery;
    });
  }, [concepts, filterSection, filterType, search]);

  const counts = useMemo(() => {
    const byType = {};
    CONCEPT_TYPES.forEach(t => { byType[t] = concepts.filter(c => c.type === t).length; });
    return byType;
  }, [concepts]);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">🗂 Concept & Formula Vault</h1>
          <p className="page-subtitle">{concepts.length} concept{concepts.length !== 1 ? 's' : ''} stored</p>
        </div>
        <button className="btn btn--primary" onClick={() => setShowForm(v => !v)}>
          {showForm ? 'Cancel' : '+ Add concept'}
        </button>
      </div>

      {concepts.length > 0 && (
        <div className="vault-type-bar">
          {CONCEPT_TYPES.filter(t => counts[t] > 0).map(t => (
            <div key={t} className="vault-type-chip" style={{ borderColor: TYPE_COLOR[t], color: TYPE_COLOR[t] }}>
              {TYPE_ICON[t]} {t} <span className="vault-type-count">{counts[t]}</span>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="card">
          <h3>Add to vault</h3>
          <form onSubmit={handleSubmit}>
            <div className="vault-form-grid">
              <label>
                Section
                <select value={form.section} onChange={e => patchForm({ section: e.target.value })}>
                  {SECTION_LIST.map(s => <option key={s.key} value={s.key}>{s.label} — {s.full}</option>)}
                </select>
              </label>
              <label>
                Type
                <select value={form.type} onChange={e => patchForm({ type: e.target.value })}>
                  {CONCEPT_TYPES.map(t => <option key={t} value={t}>{TYPE_ICON[t]} {t}</option>)}
                </select>
              </label>
              <label>
                Topic <span className="optional">(optional)</span>
                <input
                  list="vault-topics"
                  value={form.topic}
                  placeholder="e.g. Arithmetic, Para jumbles"
                  onChange={e => patchForm({ topic: e.target.value })}
                />
                <datalist id="vault-topics">
                  {topicOptions.map(t => <option key={t} value={t} />)}
                </datalist>
              </label>
              <label>
                Tags <span className="optional">(comma-separated)</span>
                <input
                  value={form.tags}
                  placeholder="e.g. quadratic, speed, logs"
                  onChange={e => patchForm({ tags: e.target.value })}
                />
              </label>
            </div>

            <label className="article-form-full">
              Title
              <input
                value={form.title}
                placeholder="e.g. Sum of AP formula, Idiom: Bite the bullet"
                onChange={e => patchForm({ title: e.target.value })}
                required
              />
            </label>

            <label className="article-form-full">
              Content <span className="optional">(formula, rule, or explanation)</span>
              <textarea
                className="article-textarea"
                rows={4}
                value={form.content}
                placeholder="Write the formula, technique, or concept here. Use plain text or math notation."
                onChange={e => patchForm({ content: e.target.value })}
                required
              />
            </label>

            <label className="article-form-full">
              Example <span className="optional">(optional)</span>
              <textarea
                className="article-textarea"
                rows={2}
                value={form.example}
                placeholder="A worked example or sample usage…"
                onChange={e => patchForm({ example: e.target.value })}
              />
            </label>

            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 4 }}>
              <button type="submit" className="btn btn--primary" disabled={saving}>
                {saving ? 'Saving…' : 'Add to vault'}
              </button>
              {status && <span className={`status-inline status-inline--${status.type}`}>{status.msg}</span>}
            </div>
          </form>
        </div>
      )}

      <div className="vault-filters">
        <input
          className="search-input"
          placeholder="Search vault…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div className="filter-chips">
          <button className={`filter-chip ${filterSection === 'ALL' ? 'filter-chip--active' : ''}`} onClick={() => setFilterSection('ALL')}>All sections</button>
          {SECTION_LIST.map(s => (
            <button
              key={s.key}
              className={`filter-chip ${filterSection === s.key ? 'filter-chip--active' : ''}`}
              style={filterSection === s.key ? { background: s.color, borderColor: s.color, color: '#15161a' } : { borderColor: s.color, color: s.color }}
              onClick={() => setFilterSection(s.key)}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="filter-chips">
          <button className={`filter-chip ${filterType === 'ALL' ? 'filter-chip--active' : ''}`} onClick={() => setFilterType('ALL')}>All types</button>
          {CONCEPT_TYPES.filter(t => counts[t] > 0).map(t => (
            <button
              key={t}
              className={`filter-chip ${filterType === t ? 'filter-chip--active' : ''}`}
              style={filterType === t ? { background: TYPE_COLOR[t], borderColor: TYPE_COLOR[t], color: '#15161a' } : { borderColor: TYPE_COLOR[t], color: TYPE_COLOR[t] }}
              onClick={() => setFilterType(t)}
            >
              {TYPE_ICON[t]} {t}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="empty">Loading vault…</p>
      ) : filtered.length === 0 ? (
        <p className="empty">{concepts.length === 0 ? 'Vault is empty. Add your first formula or concept above.' : 'Nothing matches your filters.'}</p>
      ) : (
        <div className="vault-grid">
          {filtered.map(c => {
            const isOpen = expandedId === c.id;
            const sec = SECTION_LIST.find(s => s.key === c.section);
            return (
              <div key={c.id} className={`concept-card ${isOpen ? 'concept-card--open' : ''}`}>
                <div className="concept-card__head">
                  <div className="concept-card__badges">
                    <span className="concept-type-badge" style={{ background: TYPE_COLOR[c.type] + '22', color: TYPE_COLOR[c.type], borderColor: TYPE_COLOR[c.type] }}>
                      {TYPE_ICON[c.type]} {c.type}
                    </span>
                    {sec && <span className="concept-sec-badge" style={{ color: sec.color }}>{sec.label}</span>}
                    {c.topic && <span className="concept-topic">{c.topic}</span>}
                  </div>
                  <button className="icon-btn" onClick={() => removeConcept(c.id)} aria-label="Delete concept">🗑</button>
                </div>

                <h4 className="concept-card__title">{c.title}</h4>

                <div
                  className={`concept-card__content ${isOpen ? '' : 'concept-card__content--clamp'}`}
                  onClick={() => setExpandedId(isOpen ? null : c.id)}
                >
                  {c.content}
                </div>

                {c.example && isOpen && (
                  <div className="concept-example">
                    <span className="concept-example__label">Example</span>
                    <div className="concept-example__text">{c.example}</div>
                  </div>
                )}

                {c.tags?.length > 0 && (
                  <div className="concept-tags">
                    {c.tags.map((t, i) => <span key={i} className="concept-tag">#{t}</span>)}
                  </div>
                )}

                <button className="article-expand-btn" onClick={() => setExpandedId(isOpen ? null : c.id)}>
                  {isOpen ? '▲ Collapse' : '▼ Expand'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
