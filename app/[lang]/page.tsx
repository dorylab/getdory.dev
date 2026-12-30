import type { Metadata } from 'next';
import Image from 'next/image';
import {
  ArrowRight,
  ArrowUpRight,
  ChartNoAxesCombined,
  Code2,
  Laptop,
  Plus,
  Server,
  Sparkles,
  Table2,
} from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { HandoffDemo } from '@/components/landing/handoff-demo';
import { buttonVariants } from '@/components/landing/variants';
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
  ['Cloudflare D1', 'cloudflare-d1', 'cloudflare'],
  ['Snowflake', 'snowflake'],
] as const;

export default async function Page({ params }: PageProps) {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: 'landing.handoffHome' });
  const faq = await getTranslations({ locale: lang, namespace: 'landing.faq' });
  const actions = (placement: 'hero' | 'bottom') => (
    <div className="handoff-actions">
      <a
        className={buttonVariants({ className: 'gap-2' })}
        href="https://app.getdory.dev/"
        target="_blank"
        rel="noreferrer"
        data-site-action="try_online"
        data-placement={placement}
      >
        {t('demo')}
        <ArrowUpRight size={17} aria-hidden />
      </a>
      <Link
        className={buttonVariants({ variant: 'secondary', className: 'gap-2' })}
        href="/docs/agents/mcp-setup"
        data-site-action="agent_setup"
        data-placement={placement}
      >
        {t('connect')}
        <ArrowRight size={16} aria-hidden />
      </Link>
    </div>
  );
  return (
    <MarketingLayout lang={lang}>
      <div className="handoff-home" lang={lang}>
        <section className="handoff-hero">
          <div className="handoff-intro">
            <h1>{t('title')}</h1>
            <p className="handoff-lead">{t('lead')}</p>
            {actions('hero')}
          </div>
          <HandoffDemo
            question={t('question')}
            labels={[t('inspect'), t('sql'), t('rerun')]}
            notes={[t('inspectNote'), t('sqlNote'), t('rerunNote')]}
            periods={[t('allSnapshots'), t('lastWeek')]}
          />
          <Link className="handoff-textlink mt-6" href="/docs/getting-started/first-query-in-3-minutes">
            {t('tryQuery')}
            <ArrowRight size={16} aria-hidden />
          </Link>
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
        <section className="handoff-section handoff-split">
          <div>
            <h2>{t('agent')}</h2>
            <p>{t('agentText')}</p>
            <Link className="handoff-textlink mt-6" href="/for-agents">
              {t('agentLink')}
              <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
          <div className="handoff-agent-links">
            {['desktop-mcp', 'hosted-dory-bridge'].map((anchor, index) => (
              <Link
                key={anchor}
                href={`/docs/agents/mcp-setup#${anchor}`}
                data-site-action="agent_setup"
                data-placement={anchor}
              >
                {index === 0 ? <Laptop aria-hidden /> : <Server aria-hidden />}
                <strong>{index === 0 ? 'Dory Desktop' : 'Dory Web'}</strong>
                <span>{index === 0 ? t('desktopMcp') : t('webMcp')}</span>
                <ArrowRight size={18} aria-hidden />
              </Link>
            ))}
          </div>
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
        <section id="databases" aria-labelledby="databases-title" className="handoff-section">
          <h2 id="databases-title">{t('stack')}</h2>
          <ul className="handoff-databases">
            {databases.map(([name, slug, icon = slug]) => (
              <li key={slug}>
                <Link href={`/docs/database-support/${slug}`}>
                  <Image width={40} height={40} alt="" src={`/icons/databases/${icon}.svg`} />
                  {name}
                </Link>
              </li>
            ))}
          </ul>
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
                {i === 3 && (
                  <div className="mt-4 flex flex-wrap gap-5">
                    <Link className="handoff-textlink" href="/download">{t('download')}</Link>
                    <Link className="handoff-textlink" href="/docs/deploy">{t('selfhost')}</Link>
                  </div>
                )}
              </details>
            ))}
          </div>
        </section>
        <section aria-labelledby="start-title" className="handoff-section handoff-cta">
          <h2 id="start-title">{t('start')}</h2>
          {actions('bottom')}
        </section>
      </div>
      <FooterSection locale={lang} />
    </MarketingLayout>
  );
}
