import { useMemo } from 'react';

const DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function toStr(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function StreakCalendar({ entries }) {
  const { weeks, maxCount, currentStreak, longestStreak, totalDays } = useMemo(() => {
    const counts = {};
    for (const e of entries) {
      if (e.date) counts[e.date] = (counts[e.date] || 0) + 1;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Go back 18 full weeks from the start of the current week (Sunday)
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - today.getDay() - 18 * 7);

    const weeks = [];
    const d = new Date(startDate);
    while (d <= today) {
      const week = [];
      for (let i = 0; i < 7; i++) {
        const ds = toStr(d);
        week.push({ date: ds, count: counts[ds] || 0, future: d > today });
        d.setDate(d.getDate() + 1);
      }
      weeks.push(week);
    }

    const maxCount = Math.max(...Object.values(counts), 1);

    let currentStreak = 0;
    const check = new Date(today);
    while (counts[toStr(check)]) {
      currentStreak++;
      check.setDate(check.getDate() - 1);
    }

    const sortedDates = Object.keys(counts).sort();
    let longest = 0, cur = 0;
    let prev = null;
    for (const ds of sortedDates) {
      if (prev) {
        const diff = (new Date(ds + 'T00:00:00') - new Date(prev + 'T00:00:00')) / 86400000;
        cur = diff === 1 ? cur + 1 : 1;
      } else {
        cur = 1;
      }
      longest = Math.max(longest, cur);
      prev = ds;
    }

    return { weeks, maxCount, currentStreak, longestStreak: longest, totalDays: Object.keys(counts).length };
  }, [entries]);

  function cellColor(count, future) {
    if (future || !count) return 'var(--surface-raised)';
    const t = Math.min(count / maxCount, 1);
    if (t < 0.25) return 'rgba(232,163,61,0.35)';
    if (t < 0.5) return 'rgba(232,163,61,0.58)';
    if (t < 0.75) return 'rgba(232,163,61,0.78)';
    return '#E8A33D';
  }

  return (
    <div className="card">
      <div className="card__head">
        <h3>🔥 Study streak</h3>
        <div className="streak-badges">
          <span className="streak-badge streak-badge--fire">
            <span className="streak-badge__num">{currentStreak}</span> day run
          </span>
          <span className="streak-badge">
            <span className="streak-badge__num">{longestStreak}</span> best
          </span>
          <span className="streak-badge">
            <span className="streak-badge__num">{totalDays}</span> days logged
          </span>
        </div>
      </div>
      <div className="heatmap-wrap">
        <div className="heatmap-days">
          {DAYS.map((d, i) => (
            <div key={i} className="heatmap-day-label">{i % 2 === 1 ? d : ''}</div>
          ))}
        </div>
        <div className="heatmap-grid">
          {weeks.map((week, wi) => (
            <div key={wi} className="heatmap-col">
              {week.map((day, di) => (
                <div
                  key={di}
                  className="heatmap-cell"
                  style={{ background: cellColor(day.count, day.future) }}
                  title={day.future ? '' : `${day.date}: ${day.count} session${day.count !== 1 ? 's' : ''}`}
                />
              ))}
            </div>
          ))}
        </div>
        <div className="heatmap-legend">
          <span>Less</span>
          {[0, 0.3, 0.58, 0.78, 1].map((t, i) => (
            <div
              key={i}
              className="heatmap-cell"
              style={{ background: t === 0 ? 'var(--surface-raised)' : `rgba(232,163,61,${t})` }}
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
