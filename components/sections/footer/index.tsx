import { LanguageSwitcher } from "@/components/language-switcher";
import { defaultLanguage, isI18nEnabled, locales, type Language } from "@/lib/i18n";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";
import { ArrowUpRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

interface FooterProps {
  className?: string;
  locale?: string;
}

type FooterColumn = {
  title: string;
  links: {
    label: string;
    href: string;
    external?: boolean;
  }[];
};

function localizeHref(href: string, locale: Language) {
  if (!href.startsWith("/")) return href;
  return locale === defaultLanguage ? href : `/${locale}${href}`;
}

const footerColumns: FooterColumn[] = [
  {
    title: "product",
    links: [
      { label: "sqlClient", href: "/sql-client" },
      { label: "forAgents", href: "/for-agents" },
      { label: "download", href: "/download" },
      { label: "docs", href: "/docs" },
      { label: "blog", href: "/blog" },
      { label: "releases", href: "/docs/release-notes" },
    ],
  },
  {
    title: "guides",
    links: [
      { label: "quickStart", href: "/docs/getting-started/quick-start" },
      { label: "firstQuery", href: "/docs/getting-started/first-query-in-3-minutes" },
      { label: "sqlWorkspace", href: "/docs/core-features" },
      { label: "agentRuns", href: "/docs/agents/agent-runs" },
      { label: "mcp", href: "/docs/agents/mcp-setup" },
    ],
  },
  {
    title: "deploy",
    links: [
      { label: "selfHost", href: "/docs/deploy" },
      { label: "Docker", href: "/docs/deploy/docker" },
      { label: "environment", href: "/docs/deploy/environment-variables" },
      { label: "auth", href: "/docs/deploy/auth-sso" },
    ],
  },
  {
    title: "partners",
    links: [
      { label: "Oumomo", href: "https://www.oumomo.ai/", external: true },
      { label: "FastMoss", href: "https://www.fastmoss.com/dashboard", external: true },
    ],
  },
  {
    title: "legal",
    links: [
      { label: "policies", href: "/policies" },
      { label: "privacy", href: "/policies/privacy-policy" },
      { label: "terms", href: "/policies/terms-of-service" },
      { label: "rules", href: "/policies/rules-and-policies" },
    ],
  },
  {
    title: "contact",
    links: [
      { label: "GitHub", href: siteConfig.links.github, external: true },
      { label: "X", href: siteConfig.links.twitter, external: true },
      { label: "email", href: siteConfig.links.email },
    ],
  },
];

export default async function FooterSection({ className, locale: localeProp }: FooterProps) {
  const requestedLocale = localeProp ?? await getLocale();
  const locale = locales.includes(requestedLocale as Language)
    ? (requestedLocale as Language)
    : defaultLanguage;

  const t = await getTranslations({ locale, namespace: "siteFooter" });

  return (
    <footer
      className={cn(
        "relative w-full border-t border-dory-line bg-dory-page-wash px-4 py-10 sm:px-6 md:px-10 md:py-14 dark:bg-dory-page",
        className,
      )}
    >
      <div className="relative mx-auto w-full max-w-[1300px]">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 pb-10 sm:grid-cols-3 lg:grid-cols-6">
          {footerColumns.map((column) => (
            <div key={column.title}>
              <h3 className="text-sm font-semibold text-dory-ink">{t(column.title)}</h3>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.external ? link.href : localizeHref(link.href, locale)}
                      data-site-action={link.label === "mcp" ? "agent_setup" : undefined}
                      data-placement={link.label === "mcp" ? "footer" : undefined}
                      target={link.external ? "_blank" : undefined}
                      rel={link.external ? "noreferrer noopener" : undefined}
                      className="group inline-flex items-center gap-1.5 text-sm text-dory-muted transition-colors hover:text-dory-ink"
                    >
                      {t.has(link.label) ? t(link.label) : link.label}
                      {link.external ? (
                        <ArrowUpRight className="size-3.5 opacity-55 transition-opacity group-hover:opacity-100" />
                      ) : null}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-5 text-sm text-dory-muted sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span>© {new Date().getFullYear()} DoryLab</span>
            <a
              href={siteConfig.links.github}
              target="_blank"
              rel="noreferrer noopener"
              className="transition-colors hover:text-dory-ink"
            >
              {t("openSource")}
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            <a href="https://siftfox.com/tool/dory" target="_blank" rel="noopener noreferrer">
              <img loading="lazy" src="https://siftfox.com/badges/live-light.svg" alt="Live on SiftFox" width="168" height="56" />
            </a>
            <a href="https://newtoolsweekly.com/tool/dory" target="_blank" title="Ranked on NewToolsWeekly">
              <img loading="lazy" src="https://newtoolsweekly.com/badge/ranked-light.svg" alt="Ranked on NewToolsWeekly" width="258" height="56" />
            </a>
            {isI18nEnabled ? <LanguageSwitcher /> : null}
          </div>
        </div>
      </div>
    </footer>
  );
}
