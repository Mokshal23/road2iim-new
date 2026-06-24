import { useMemo } from 'react';
import { todayStr } from '../utils/dates';

// Targets set by mentor — edit here if they change
const DAILY_TARGETS = [
  {
    id: 'varc_sets',
    label: 'VARC Sets',
    icon: '📖',
    section: 'VARC',
    metric: 'sessions',
    target: 4,
    unit: 'sets',
    color: '#E8A33D',
  },
  {
    id: 'lrdi_time',
    label: 'LRDI Time',
    icon: '🧩',
    section: 'LRDI',
    metric: 'time',
    target: 240,
    unit: 'min',
    displayTarget: '4 hr',
    color: '#5B8DEF',
  },
  {
    id: 'qa_time',
    label: 'QA Time',
    icon: '🔢',
    section: 'QA',
    metric: 'time',
    target: 180,
    unit: 'min',
    displayTarget: '3 hr',
    color: '#2BB3A3',
  },
  {
    id: 'articles',
    label: 'Aeon Article',
    icon: '🌐',
    section: null,
    metric: 'articles',
    target: 1,
    unit: 'article',
    color: '#A78BFA',
  },
];

export default function DailyGoalMeter({ entries, articles }) {
  const today = todayStr();

  const progress = useMemo(() => {
    const todayEntries = entries.filter(e => e.date === today);
    const todayArticles = (articles || []).filter(a => a.date === today);

    return {
      varc_sets: todayEntries.filter(e => e.section === 'VARC').length,
      lrdi_time: todayEntries.filter(e => e.section === 'LRDI').reduce((s, e) => s + (Number(e.timeTaken) || 0), 0),
      qa_time: todayEntries.filter(e => e.section === 'QA').reduce((s, e) => s + (Number(e.timeTaken) || 0), 0),
      articles: todayArticles.length,
    };
  }, [entries, articles, today]);

  const allDone = DAILY_TARGETS.every(t => progress[t.id] >= t.target);

  return (
    <div className="daily-meter">
      <div className="daily-meter__head">
        <div>
          <h2 className="daily-meter__title">
            {allDone ? '🎯 All targets hit today!' : "Today's targets"}
          </h2>
          <p className="daily-meter__date">{new Date(today + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        </div>
      </div>
      <div className="daily-meter__grid">
        {DAILY_TARGETS.map(t => {
          const cur = progress[t.id] || 0;
          const pct = Math.min((cur / t.target) * 100, 100);
          const done = cur >= t.target;
          const displayUnit = t.metric === 'time' ? formatMin(cur) : `${cur}`;
          const targetDisplay = t.displayTarget || `${t.target} ${t.unit}`;

          return (
            <div key={t.id} className={`daily-goal ${done ? 'daily-goal--done' : ''}`}>
              <div className="daily-goal__top">
                <span className="daily-goal__icon">{t.icon}</span>
                <div className="daily-goal__info">
                  <span className="daily-goal__label">{t.label}</span>
                  <span className="daily-goal__progress-text">
                    {t.metric === 'time' ? displayUnit : `${cur} / ${t.target} ${t.unit}`}
                    {t.metric === 'time' && ` / ${targetDisplay}`}
                  </span>
                </div>
                {done && <span className="daily-goal__check">✓</span>}
              </div>
              <div className="daily-goal__bar-track">
                <div
                  className="daily-goal__bar-fill"
                  style={{
                    width: `${pct}%`,
                    background: done ? 'var(--success)' : t.color,
                  }}
                />
              </div>
              <div className="daily-goal__pct" style={{ color: done ? 'var(--success)' : 'var(--text-secondary)' }}>
                {Math.round(pct)}%{done ? ' ✓' : ''}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function formatMin(min) {
  if (!min) return '0 min';
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} hr`;
  return `${h} hr ${m} min`;
}
