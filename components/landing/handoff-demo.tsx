'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import { BriefcaseBusiness, Code2, RotateCw } from 'lucide-react';

const stages = [
  { asset: 'work', Icon: BriefcaseBusiness },
  { asset: 'edited-sql', Icon: Code2 },
  { asset: 'updated-report', Icon: RotateCw },
] as const;

export function HandoffDemo({
  question,
  labels,
  notes,
  locale,
}: {
  question: string;
  labels: string[];
  notes: string[];
  locale: string;
}) {
  const [active, setActive] = useState(0);
  const controls = useRef<(HTMLButtonElement | null)[]>([]);
  const images = useRef<(HTMLImageElement | null)[]>([]);
  const requestedStage = useRef(0);

  async function selectStage(index: number) {
    requestedStage.current = index;
    const image = images.current[index];
    if (index === active || !image) return;

    try {
      await image.decode();
    } catch {
      // Keep the current screenshot visible if the next image cannot be decoded.
      return;
    }
    if (requestedStage.current === index) setActive(index);
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const destinations: Record<string, number> = {
      ArrowLeft: (index + 2) % 3,
      ArrowRight: (index + 1) % 3,
      Home: 0,
      End: 2,
    };
    const next = destinations[event.key];
    if (next === undefined) return;
    event.preventDefault();
    void selectStage(next);
    controls.current[next]?.focus();
  }
  return (
    <div className="handoff-demo">
      <div className="handoff-demo-bar">
        <span className="font-medium">{question}</span>
        <div className="handoff-tabs" role="tablist" aria-label={question}>
          {stages.map(({ Icon, asset }, i) => (
            <button
              key={asset}
              id={`tab-${asset}`}
              role="tab"
              aria-selected={i === active}
              aria-controls={`panel-${asset}`}
              tabIndex={i === active ? 0 : -1}
              ref={(el) => {
                controls.current[i] = el;
              }}
              onClick={() => void selectStage(i)}
              onKeyDown={(e) => navigate(e, i)}
            >
              <Icon size={15} aria-hidden />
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
          <picture>
            <source media="(max-width: 650px)" width={860} height={780} srcSet={`/images/refunds/${locale}/${asset}-mobile.webp`} />
            <img
              ref={(el) => {
                images.current[i] = el;
              }}
              className="handoff-shot"
              src={`/images/refunds/${locale}/${asset}.webp`}
              alt={notes[i]}
              width="1440"
              height="800"
              loading="eager"
              fetchPriority={i === 0 ? 'high' : 'low'}
            />
          </picture>
          <p className="handoff-caption">{notes[i]}</p>
        </div>
      ))}
    </div>
  );
}
