import { getTranslations } from "next-intl/server";

import { DownloadRedirect } from "@/components/landing/download-redirect";
import { MarketingLayout } from "@/components/marketing-layout";
import FooterSection from "@/components/sections/footer";
import { getLatestReleaseDownloads } from "@/lib/github-release";
import { canonicalPath } from "@/lib/i18n";

type DownloadRedirectPageProps = {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ platform?: string }>;
};

export default async function DownloadRedirectPage({
  params,
  searchParams,
}: DownloadRedirectPageProps) {
  const [{ lang }, { platform }, downloads] = await Promise.all([
    params,
    searchParams,
    getLatestReleaseDownloads(),
  ]);
  const t = await getTranslations({ locale: lang, namespace: "downloadCenter" });

  return (
    <MarketingLayout lang={lang}>
      <div lang={lang} className="relative overflow-hidden px-6 py-12 md:px-10 md:py-16">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(111,177,255,0.18),_transparent_32%),linear-gradient(180deg,_rgba(255,255,255,0.06),_transparent_45%)]" />
        <div className="relative mx-auto flex min-h-[calc(100vh-10rem)] w-full max-w-[1300px] items-center">
          <section className="w-full rounded-[36px] border border-white/10 bg-white/85 p-8 shadow-[0_35px_120px_rgba(15,23,42,0.18)] backdrop-blur-2xl md:p-14 dark:bg-slate-950/70 dark:shadow-[0_35px_120px_rgba(2,6,23,0.65)]">
            <div className="max-w-3xl space-y-8">
              <h1 className="text-landing-foreground dark:text-landing-foreground-dark text-4xl font-medium tracking-tight md:text-6xl">
                {t("title")} {downloads.version}
              </h1>
              <DownloadRedirect
                requestedPlatform={platform}
                downloads={downloads}
                fallbackUrl={canonicalPath(lang, "/download#packages")}
              />
            </div>
          </section>
        </div>
      </div>
      <FooterSection locale={lang} />
    </MarketingLayout>
  );
}
