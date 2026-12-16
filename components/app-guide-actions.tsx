'use client';

import { Check, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import guides from '@/content/app-guide-actions.json';

export function AppGuideActions({ locale }: { locale: keyof typeof guides }) {
  const guide = guides[locale];
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [copied, setCopied] = useState('');
  const [manual, setManual] = useState('');

  async function copy(value: string) {
    setCopied('');
    setManual('');
    try {
      await navigator.clipboard.writeText(value);
      setCopied(value);
    } catch {
      setManual(value);
    }
  }

  return (
    <div className="not-prose my-4 flex flex-wrap items-center gap-2" data-app-guide={locale}>
      {(['task', 'install', 'create'] as const).map((action) => {
        const { label, value } = guide[action];
        return (
          <Button
            key={action}
            type="button"
            disabled={!ready}
            variant={action === 'task' ? 'default' : 'outline'}
            size="sm"
            className="gap-2"
            onClick={() => copy(value)}
            onBlur={() => setCopied('')}
            aria-label={label}
          >
            {copied === value ? <Check size={15} /> : <Copy size={15} />}
            <span>{label}</span>
            <span aria-live="polite" className="sr-only">{copied === value ? guide.done : ''}</span>
          </Button>
        );
      })}
      {manual && (
        <div role="alert" className="w-full space-y-2 text-sm">
          {guide.failed}
          <pre className="select-all whitespace-pre-wrap break-words">{manual}</pre>
        </div>
      )}
    </div>
  );
}
