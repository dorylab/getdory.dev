import type { Metadata } from 'next';
import Image from 'next/image';
import {
  ArrowRight,
  ArrowUpRight,
  Download,
  ChartNoAxesCombined,
  Sparkles,
  Table2,
  Plus,
  SquareTerminal,
  Code2,
} from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { HandoffDemo } from '@/components/landing/handoff-demo';
import { MarketingLayout } from '@/components/marketing-layout';
import FooterSection from '@/components/sections/footer';
import { Link } from '@/i18n/navigation';
import { generateMarketingMetadata } from '@/lib/marketing-og';
import workspace from '@/public/actions.png';
import './handoff-home.css';

type PageProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  return generateMarketingMetadata({ page: 'home', lang: (await params).lang });
}

const features = [
  [Sparkles, 'ai'],
  [Code2, 'completion'],
  [Table2, 'largeResults'],
  [ChartNoAxesCombined, 'results'],
] as const;

const databases = [
  ['PostgreSQL', 'postgresql'],
  ['ClickHouse', 'clickhouse'],
  ['MySQL', 'mysql'],
  ['SQLite', 'sqlite'],
  ['DuckDB', 'duckdb'],
  ['MariaDB', 'mariadb'],
  ['SQL Server', 'sqlserver'],
  ['Oracle', 'oracle'],
  ['Neon', 'neon'],
  ['Supabase', 'supabase'],
  ['Cloudflare D1', 'cloudflare'],
  ['Snowflake', 'snowflake'],
];

export default async function Page({ params }: PageProps) {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: 'landing.handoffHome' });
  const faq = await getTranslations({ locale: lang, namespace: 'landing.faq' });
  const actions = (
    <div className="handoff-actions">
      <Link className="handoff-primary" href="/download">
        <Download size={17} />
        {t('download')}
      </Link>
      <Link className="handoff-secondary" href="/docs/agents/mcp-setup">
        {t('connect')}
        <ArrowRight size={16} />
      </Link>
    </div>
  );
  return (
    <MarketingLayout lang={lang}>
      <div className="handoff-home" lang={lang}>
        <section className="handoff-hero">
          <div className="handoff-intro">
            <p className="handoff-category">{t('category')}</p>
            <h1>{t('title')}</h1>
            <p className="handoff-lead">{t('lead')}</p>
            {actions}
          </div>
          <HandoffDemo
            question={t('question')}
            labels={[t('inspect'), t('sql'), t('rerun')]}
            notes={[t('inspectNote'), t('sqlNote'), t('rerunNote')]}
            locale={lang}
          />
          <a
            className="handoff-textlink mt-5"
            href="https://app.getdory.dev"
            target="_blank"
            rel="noreferrer"
          >
            {t('demo')}
            <ArrowUpRight size={15} />
          </a>
        </section>
        <section className="handoff-section handoff-split handoff-client">
          <div>
            <h2>{t('human')}</h2>
            <ul className="handoff-features">
              {features.map(([Icon, key]) => (
                <li key={key}>
                  <Icon size={18} aria-hidden />
                  <div>
                    <strong>{t(`clientFeatures.${key}.title`)}</strong>
                    <p>{t(`clientFeatures.${key}.detail`)}</p>
                  </div>
                </li>
              ))}
            </ul>
            <Link className="handoff-textlink" href="/sql-client">
              {t('humanLink')}
              <ArrowRight size={16} />
            </Link>
          </div>
          <Image
            src={workspace}
            alt={t('workspaceAlt')}
            sizes="(max-width: 870px) 96vw, (max-width: 1228px) 61vw, 720px"
            className="handoff-workspace"
          />
        </section>
        <section id="knowledge" aria-labelledby="knowledge-title" className="handoff-section handoff-knowledge">
          <div>
            <h2 id="knowledge-title">{t('knowledge.title')}</h2>
            <p>{t('knowledge.description')}</p>
          </div>
          <Image
            src={`/images/knowledge/team-sources-${lang}.webp`}
            alt={t('knowledge.imageAlt')}
            width={2160}
            height={1080}
            sizes="(max-width: 1228px) 96vw, 1180px"
            className="handoff-workspace"
          />
        </section>
        <section className="handoff-section handoff-split">
          <div>
            <h2>{t('agent')}</h2>
            <p>{t('agentText')}</p>
          </div>
          <div className="handoff-agent-links">
            {['Codex CLI', 'Claude Code'].map((agent) => (
              <Link href="/docs/agents/mcp-setup#desktop-mcp" key={agent}>
                <SquareTerminal />
                <strong>{agent}</strong>
                <span>{t('guide')}</span>
                <ArrowRight size={18} />
              </Link>
            ))}
          </div>
        </section>
        <section className="handoff-section">
          <h2>{t('stack')}</h2>
          <ul className="handoff-databases">
            {databases.map(([name, slug]) => (
              <li key={slug}>
                <Image width={22} height={22} alt="" src={`/icons/databases/${slug}.svg`} />
                {name}
              </li>
            ))}
          </ul>
          <div className="handoff-links">
            {[
              ['clickhouse', '/docs/database-support/clickhouse'],
              ['download', '/download'],
              ['selfhost', '/docs/deploy/self-hosting'],
            ].map(([key, href]) => (
              <Link key={key} className="handoff-textlink" href={href}>
                {t(key)}
                <ArrowRight size={15} />
              </Link>
            ))}
          </div>
        </section>
        <section id="faq" aria-labelledby="faq-title" className="handoff-section handoff-split handoff-faq">
          <h2 id="faq-title">{faq('headerLabel')}</h2>
          <div>
            {[1, 2, 3].map((i) => (
              <details key={i}>
                <summary>
                  {t(`q${i}`)}
                  <Plus size={17} aria-hidden />
                </summary>
                <p>{t(`a${i}`)}</p>
              </details>
            ))}
          </div>
        </section>
        <section aria-labelledby="start-title" className="handoff-section handoff-cta">
          <h2 id="start-title">{t('start')}</h2>
          {actions}
        </section>
      </div>
      <FooterSection locale={lang} />
    </MarketingLayout>
  );
}
