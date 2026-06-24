import { useState } from 'react';
import { useArticles, addArticle, removeArticle } from '../hooks/useArticles';
import { todayStr, formatPretty } from '../utils/dates';
import { firebaseConfigured } from '../firebase';
import ConfigWarning from '../components/ConfigWarning';

const ARTICLE_TOPICS = [
  'Philosophy', 'Science & Tech', 'Psychology', 'Sociology', 'History',
  'Economics', 'Politics', 'Environment', 'Arts & Culture', 'Biology',
  'Mathematics', 'Other',
];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
const DIFF_COLOR = { Easy: 'var(--teal)', Medium: 'var(--amber)', Hard: 'var(--danger)' };

function blankForm() {
  return {
    date: todayStr(),
    title: '',
    topic: '',
    difficulty: 'Medium',
    vocabulary: '',
    summary: '',
    notes: '',
  };
}

export default function Articles() {
  const { articles, loading } = useArticles();
  const [form, setForm] = useState(blankForm());
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);
  const [expanded, setExpanded] = useState({});
  const [filterTopic, setFilterTopic] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  if (!firebaseConfigured) return <ConfigWarning />;

  function patchForm(patch) { setForm(f => ({ ...f, ...patch })); }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    setStatus(null);
    try {
      const vocabArr = form.vocabulary
        ? form.vocabulary.split(',').map(v => v.trim()).filter(Boolean)
        : [];
      await addArticle({ ...form, vocabulary: vocabArr, title: form.title.trim() });
      setStatus({ type: 'success', msg: 'Article logged!' });
      setForm(blankForm());
      setShowForm(false);
    } catch (err) {
      setStatus({ type: 'error', msg: err.message });
    } finally {
      setSaving(false);
    }
  }

  const topics = [...new Set(articles.map(a => a.topic).filter(Boolean))];

  const filtered = articles.filter(a => {
    const topicOk = filterTopic === 'ALL' || a.topic === filterTopic;
    const q = searchQuery.toLowerCase();
    const searchOk = !q || a.title.toLowerCase().includes(q) || (a.summary || '').toLowerCase().includes(q);
    return topicOk && searchOk;
  });

  const vocabAll = articles.flatMap(a => a.vocabulary || []);
  const vocabBank = [...new Set(vocabAll)].sort();

  function toggleExpanded(id) {
    setExpanded(ex => ({ ...ex, [id]: !ex[id] }));
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">🌐 Aeon Article Log</h1>
          <p className="page-subtitle">{articles.length} article{articles.length !== 1 ? 's' : ''} logged · {vocabBank.length} unique vocabulary words</p>
        </div>
        <button className="btn btn--primary" onClick={() => setShowForm(v => !v)}>
          {showForm ? 'Cancel' : '+ Log article'}
        </button>
      </div>

      {showForm && (
        <div className="card article-form-card">
          <h3>Log a new article</h3>
          <form onSubmit={handleSubmit}>
            <div className="article-form-grid">
              <label>
                Date
                <input type="date" max={todayStr()} value={form.date} onChange={e => patchForm({ date: e.target.value })} required />
              </label>
              <label>
                Topic
                <select value={form.topic} onChange={e => patchForm({ topic: e.target.value })} required>
                  <option value="">Select topic…</option>
                  {ARTICLE_TOPICS.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </label>
              <label>
                Difficulty
                <select value={form.difficulty} onChange={e => patchForm({ difficulty: e.target.value })}>
                  {DIFFICULTIES.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </label>
            </div>

            <label className="article-form-full">
              Article title
              <input
                value={form.title}
                placeholder="e.g. The case for slow thinking"
                onChange={e => patchForm({ title: e.target.value })}
                required
              />
            </label>

            <label className="article-form-full">
              New vocabulary <span className="optional">(comma-separated)</span>
              <input
                value={form.vocabulary}
                placeholder="e.g. sycophant, obfuscate, epistemic"
                onChange={e => patchForm({ vocabulary: e.target.value })}
              />
            </label>

            <label className="article-form-full">
              Summary <span className="optional">(what was the article about?)</span>
              <textarea
                className="article-textarea"
                value={form.summary}
                placeholder="Key arguments, examples used, what the author was trying to establish…"
                rows={4}
                onChange={e => patchForm({ summary: e.target.value })}
              />
            </label>

            <label className="article-form-full">
              Notes <span className="optional">(optional)</span>
              <textarea
                className="article-textarea"
                value={form.notes}
                placeholder="Tricky inferences, questions to follow up, links to CAT passage types…"
                rows={2}
                onChange={e => patchForm({ notes: e.target.value })}
              />
            </label>

            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 4 }}>
              <button type="submit" className="btn btn--primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save article'}
              </button>
              {status && <span className={`status-inline status-inline--${status.type}`}>{status.msg}</span>}
            </div>
          </form>
        </div>
      )}

      {articles.length > 0 && (
        <div className="article-filters">
          <input
            className="search-input"
            placeholder="Search articles…"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
          <div className="filter-chips">
            <button
              className={`filter-chip ${filterTopic === 'ALL' ? 'filter-chip--active' : ''}`}
              onClick={() => setFilterTopic('ALL')}
            >
              All ({articles.length})
            </button>
            {topics.map(t => (
              <button
                key={t}
                className={`filter-chip ${filterTopic === t ? 'filter-chip--active' : ''}`}
                onClick={() => setFilterTopic(t)}
              >
                {t} ({articles.filter(a => a.topic === t).length})
              </button>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <p className="empty">Loading articles…</p>
      ) : filtered.length === 0 ? (
        <p className="empty">{articles.length === 0 ? 'No articles logged yet. Log your first one above.' : 'No articles match your search.'}</p>
      ) : (
        <div className="article-list">
          {filtered.map(a => {
            const isOpen = expanded[a.id];
            const vocab = a.vocabulary || [];
            return (
              <div key={a.id} className="article-card">
                <div className="article-card__top">
                  <div className="article-card__meta">
                    <span className="article-date">{formatPretty(a.date)}</span>
                    {a.topic && <span className="article-topic-badge">{a.topic}</span>}
                    {a.difficulty && (
                      <span className="article-diff-badge" style={{ color: DIFF_COLOR[a.difficulty], borderColor: DIFF_COLOR[a.difficulty] }}>
                        {a.difficulty}
                      </span>
                    )}
                  </div>
                  <button className="icon-btn" onClick={() => removeArticle(a.id)} aria-label="Delete article">🗑</button>
                </div>

                <h4 className="article-card__title">{a.title}</h4>

                {vocab.length > 0 && (
                  <div className="vocab-row">
                    <span className="vocab-label">Vocab:</span>
                    <div className="vocab-chips">
                      {vocab.map((w, i) => <span key={i} className="vocab-chip">{w}</span>)}
                    </div>
                  </div>
                )}

                {(a.summary || a.notes) && (
                  <>
                    <button
                      className="article-expand-btn"
                      onClick={() => toggleExpanded(a.id)}
                    >
                      {isOpen ? '▲ Hide details' : '▼ Show summary & notes'}
                    </button>
                    {isOpen && (
                      <div className="article-card__details">
                        {a.summary && (
                          <div className="article-section">
                            <span className="article-section__label">Summary</span>
                            <p className="article-section__text">{a.summary}</p>
                          </div>
                        )}
                        {a.notes && (
                          <div className="article-section">
                            <span className="article-section__label">Notes</span>
                            <p className="article-section__text">{a.notes}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}

      {vocabBank.length > 0 && (
        <div className="card" style={{ marginTop: 24 }}>
          <h3>📚 Vocabulary bank ({vocabBank.length} words)</h3>
          <div className="vocab-chips" style={{ marginTop: 10 }}>
            {vocabBank.map((w, i) => <span key={i} className="vocab-chip">{w}</span>)}
          </div>
        </div>
      )}
    </div>
  );
}
