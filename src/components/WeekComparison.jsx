import { useMemo } from 'react';
import { weekRange, shiftWeek, todayStr } from '../utils/dates';
import { aggregate } from '../utils/calc';
import { SECTION_LIST } from '../constants';

export default function WeekComparison({ entries }) {
  const today = todayStr();
  const thisWeek = weekRange(today);
  const lastWeek = weekRange(shiftWeek(today, -1));

  const data = useMemo(() => {
    const thisAll = entries.filter(e => e.date >= thisWeek.start && e.date <= thisWeek.end);
    const lastAll = entries.filter(e => e.date >= lastWeek.start && e.date <= lastWeek.end);

    return SECTION_LIST.map(s => {
      const thisE = thisAll.filter(e => e.section === s.key);
      const lastE = lastAll.filter(e => e.section === s.key);
      return {
        section: s,
        this: { ...aggregate(thisE), sessions: thisE.length },
        last: { ...aggregate(lastE), sessions: lastE.length },
      };
    });
  }, [entries, thisWeek.start, thisWeek.end, lastWeek.start, lastWeek.end]);

  const overallThis = useMemo(() => {
    const thisAll = entries.filter(e => e.date >= thisWeek.start && e.date <= thisWeek.end);
    return { ...aggregate(thisAll), sessions: thisAll.length };
  }, [entries, thisWeek.start, thisWeek.end]);

  const overallLast = useMemo(() => {
    const lastAll = entries.filter(e => e.date >= lastWeek.start && e.date <= lastWeek.end);
    return { ...aggregate(lastAll), sessions: lastAll.length };
  }, [entries, lastWeek.start, lastWeek.end]);

  return (
    <div className="card">
      <div className="card__head">
        <h3>This week vs last week</h3>
        <span className="hint">Mon–Sun windows</span>
      </div>

      <div className="wc-overall">
        <WCPill label="Sessions" cur={overallThis.sessions} prev={overallLast.sessions} higherBetter />
        <WCPill label="Total time" cur={overallThis.timeTaken} prev={overallLast.timeTaken} suffix=" min" higherBetter />
        <WCPill label="Overall acc." cur={overallThis.accuracy} prev={overallLast.accuracy} suffix="%" higherBetter />
        <WCPill label="Marks/min" cur={overallThis.marksPerMinute} prev={overallLast.marksPerMinute} higherBetter />
      </div>

      <div className="wc-sections">
        {data.map(({ section, this: cur, last }) => (
          <div key={section.key} className="wc-section">
            <div className="wc-section__head" style={{ color: section.color }}>
              <span className="dot" style={{ background: section.color }} />
              {section.label}
            </div>
            <div className="wc-metrics">
              <WCMini label="Acc" cur={cur.accuracy} prev={last.accuracy} suffix="%" higherBetter />
              <WCMini label="Mpm" cur={cur.marksPerMinute} prev={last.marksPerMinute} higherBetter />
              <WCMini label="Sets" cur={cur.sessions} prev={last.sessions} higherBetter />
              <WCMini label="Min" cur={cur.timeTaken} prev={last.timeTaken} higherBetter />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function WCPill({ label, cur, prev, suffix = '', higherBetter = true }) {
  const noData = cur === 0 && prev === 0;
  const diff = Number((cur - prev).toFixed(1));
  const isBetter = higherBetter ? diff > 0 : diff < 0;

  return (
    <div className="wc-pill">
      <div className="wc-pill__label">{label}</div>
      <div className="wc-pill__value">{cur}{suffix}</div>
      {!noData && diff !== 0 && (
        <div className={`wc-pill__delta ${isBetter ? 'wc-delta--good' : 'wc-delta--bad'}`}>
          {diff > 0 ? '▲' : '▼'} {Math.abs(diff)}{suffix}
        </div>
      )}
      {noData && <div className="wc-pill__delta" style={{ color: 'var(--text-secondary)' }}>No data</div>}
    </div>
  );
}

function WCMini({ label, cur, prev, suffix = '', higherBetter = true }) {
  const diff = Number((cur - prev).toFixed(1));
  const isBetter = higherBetter ? diff > 0 : diff < 0;
  const hasChange = diff !== 0 && (cur > 0 || prev > 0);

  return (
    <div className="wc-mini">
      <div className="wc-mini__label">{label}</div>
      <div className="wc-mini__value">{cur}{suffix}</div>
      {hasChange && (
        <div className={`wc-mini__delta ${isBetter ? 'wc-delta--good' : 'wc-delta--bad'}`}>
          {diff > 0 ? '▲' : '▼'}{Math.abs(diff)}{suffix}
        </div>
      )}
    </div>
  );
}
