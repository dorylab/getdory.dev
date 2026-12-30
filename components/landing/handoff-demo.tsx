'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import { ChartColumn, Code2, RotateCw } from 'lucide-react';
import { fullRankings, lastWeekRankings } from '@/lib/hacker-news-example';
import { captureSiteAction } from '@/lib/site-analytics';

const stages = [
  { asset: 'hn-report', Icon: ChartColumn },
  { asset: 'hn-sql', Icon: Code2 },
  { asset: 'hn-updated', Icon: RotateCw },
] as const;

function CompactReport({ index, periods }: { index: number; periods: [string, string] }) {
  const period = index === 0 ? 0 : 1;
  const rows = period === 0 ? fullRankings : lastWeekRankings;
  return (
    <div className="handoff-compact">
      <strong>{periods[period]}</strong>
      {index === 1 ? (
        <pre><code>{`AND r.snapshot_at > (
  SELECT MAX(snapshot_at)
    - INTERVAL '7 days'
  FROM hacker_news.top_rankings
)`}</code></pre>
      ) : (
        <ol>
          {rows.map(([domain, count]) => (
            <li key={domain}>
              {domain}
              <span style={{ width: `${(count / rows[0][1]) * 100}%` }} />
              <b>{count}</b>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export function HandoffDemo({
  question,
  labels,
  notes,
  periods,
}: {
  question: string;
  labels: [string, string, string];
  notes: [string, string, string];
  periods: [string, string];
}) {
  const [active, setActive] = useState(0);
  const controls = useRef<(HTMLButtonElement | null)[]>([]);
  const viewed = useRef(new Set([0]));

  function selectStage(index: number) {
    setActive(index);
    if (viewed.current.has(index)) return;
    viewed.current.add(index);
    if (viewed.current.size === stages.length) captureSiteAction('demo_complete', 'hero');
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const destinations: Record<string, number> = {
      ArrowLeft: (index + stages.length - 1) % stages.length,
      ArrowRight: (index + 1) % stages.length,
      Home: 0,
      End: stages.length - 1,
    };
    const next = destinations[event.key];
    if (next === undefined) return;
    event.preventDefault();
    selectStage(next);
    controls.current[next]?.focus();
  }
  return (
    <div className="handoff-demo">
      <div className="handoff-demo-bar">
        <span className="font-medium">{question}</span>
        <div className="handoff-tabs" role="tablist" aria-label={question}>
          {stages.map(({ Icon, asset }, i) => (
            <button
              type="button"
              key={asset}
              id={`tab-${asset}`}
              role="tab"
              aria-selected={i === active}
              aria-controls={`panel-${asset}`}
              tabIndex={i === active ? 0 : -1}
              ref={(el) => {
                controls.current[i] = el;
              }}
              onClick={() => selectStage(i)}
              onKeyDown={(e) => navigate(e, i)}
            >
              <Icon size={16} aria-hidden />
              {labels[i]}
            </button>
          ))}
        </div>
      </div>
      {stages.map(({ asset }, i) => (
        <div
          key={asset}
          id={`panel-${asset}`}
          role="tabpanel"
          aria-labelledby={`tab-${asset}`}
          hidden={i !== active}
          tabIndex={0}
        >
          <p className="handoff-caption">{notes[i]}</p>
          <CompactReport index={i} periods={periods} />
          <img
            className="handoff-shot"
            src={`/images/hacker-news/${asset}.png`}
            alt=""
            width={1800}
            height={i === 1 ? 1121 : 1096}
            loading="eager"
            fetchPriority={i === 0 ? 'high' : 'low'}
          />
        </div>
      ))}
    </div>
  );
}
