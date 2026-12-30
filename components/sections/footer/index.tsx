import { LanguageSwitcher } from "@/components/language-switcher";
import { docsHref, docsSplit, siteHref } from "@/lib/docs-url";
import { canonicalPath, defaultLanguage, isI18nEnabled, locales, type Language } from "@/lib/i18n";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";
import { ArrowUpRight } from "lucide-react";
import { getLocale } from "next-intl/server";

interface FooterProps {
  className?: string;
  locale?: string;
  docs?: boolean;
  availableLocales?: Language[];
}

type FooterColumn = {
  title: string;
  links: {
    label: string;
    href: string;
    external?: boolean;
  }[];
};

function localizeHref(href: string, locale: Language, docs: boolean) {
  if (!href.startsWith("/")) return href;
  const localized = canonicalPath(locale, href);
  if (href === "/docs" || href.startsWith("/docs/")) return docsHref(localized);
  return docs ? siteHref(localized) : localized;
}

const footerColumns: FooterColumn[] = [
  {
    title: "Product",
    links: [
      { label: "Download", href: "/download" },
      { label: "Docs", href: "/docs" },
      { label: "Blog", href: "/blog" },
      { label: "Release notes", href: "/docs/release-notes" },
    ],
  },
  {
    title: "Guides",
    links: [
      { label: "Quick start", href: "/docs/getting-started/quick-start" },
      { label: "SQL Workspace", href: "/docs/core-features" },
      { label: "Agent Workspaces", href: "/docs/agents" },
      { label: "MCP setup", href: "/docs/agents/mcp-setup" },
    ],
  },
  {
    title: "Deploy",
    links: [
      { label: "Self-hosting", href: "/docs/deploy" },
      { label: "Docker", href: "/docs/deploy/docker" },
      { label: "Environment variables", href: "/docs/deploy/environment-variables" },
      { label: "Auth", href: "/docs/deploy/auth-sso" },
    ],
  },
  {
    title: "Partner",
    links: [
      { label: "Oumomo", href: "https://www.oumomo.ai/", external: true },
      { label: "FastMoss", href: "https://www.fastmoss.com/dashboard", external: true },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Policies", href: "/policies" },
      { label: "Privacy policy", href: "/policies/privacy-policy" },
      { label: "Terms of service", href: "/policies/terms-of-service" },
      { label: "Rules and policies", href: "/policies/rules-and-policies" },
    ],
  },
  {
    title: "Connect",
    links: [
      { label: "GitHub", href: siteConfig.links.github, external: true },
      { label: "X", href: siteConfig.links.twitter, external: true },
      { label: "Email", href: siteConfig.links.email },
    ],
  },
];

export default async function FooterSection({
  className,
  locale: localeProp,
  docs = false,
  availableLocales,
}: FooterProps) {
  const requestedLocale = localeProp ?? await getLocale();
  const locale = locales.includes(requestedLocale as Language)
    ? (requestedLocale as Language)
    : defaultLanguage;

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
              <h3 className="text-sm font-semibold text-dory-ink">{column.title}</h3>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.external ? link.href : localizeHref(link.href, locale, docs)}
                      target={link.external ? "_blank" : undefined}
                      rel={link.external ? "noreferrer noopener" : undefined}
                      className="group inline-flex items-center gap-1.5 text-sm text-dory-muted transition-colors hover:text-dory-ink"
                    >
                      {link.label}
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
              Open source
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            <a href="https://siftfox.com/tool/dory" target="_blank">
              <img src="https://siftfox.com/badges/live-light.svg" alt="Live on SiftFox" width="168" height="56" loading="lazy" />
            </a>
            <a href="https://newtoolsweekly.com/tool/dory" target="_blank" title="Ranked on NewToolsWeekly">
              <img src="https://newtoolsweekly.com/badge/ranked-light.svg" alt="Ranked on NewToolsWeekly" width="258" height="56" loading="lazy" />
            </a>
            {isI18nEnabled ? (
              <LanguageSwitcher onDocsHost={docs && docsSplit} availableLocales={availableLocales} />
            ) : null}
          </div>
        </div>
      </div>
    </footer>
  );
}
