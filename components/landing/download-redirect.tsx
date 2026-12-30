"use client";

import { ArrowUpRight, Download, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import posthog from "posthog-js";
import { useEffect, useRef, useState } from "react";

import { buttonVariants } from "@/components/landing/variants";
import { getDownloadUrl, useDownloadPlatform } from "@/lib/download-platform";
import type { ReleaseDownloadLinks } from "@/lib/github-release";
import { cn } from "@/lib/utils";

type DownloadRedirectProps = {
  downloads: ReleaseDownloadLinks;
  requestedPlatform?: string;
  fallbackUrl: string;
};

export function DownloadRedirect({
  downloads,
  requestedPlatform,
  fallbackUrl,
}: DownloadRedirectProps) {
  const t = useTranslations("downloadPage");
  const center = useTranslations("downloadCenter");
  const platform = useDownloadPlatform();
  const url = getDownloadUrl(platform, downloads, requestedPlatform);
  const platformLabel = platform === "windows" ? "Windows" : "macOS";
  const timer = useRef<number | undefined>(undefined);
  const [status, setStatus] = useState<"waiting" | "started" | "cancelled">("waiting");

  useEffect(() => {
    if (!platform || status !== "waiting") return;
    if (!url) {
      window.location.replace(fallbackUrl);
      return;
    }
    timer.current = window.setTimeout(() => {
      setStatus("started");
      posthog.capture(
        "download_started",
        { platform: platformLabel },
        { transport: "sendBeacon" },
      );
      window.location.assign(url);
    }, 1400);

    return () => window.clearTimeout(timer.current);
  }, [fallbackUrl, platform, platformLabel, status, url]);

  function cancelAutomaticDownload() {
    window.clearTimeout(timer.current);
    setStatus("cancelled");
  }

  function downloadManually() {
    window.clearTimeout(timer.current);
    setStatus("started");
    posthog.capture(
      "manual_download_click",
      { platform: platformLabel },
      { transport: "sendBeacon" },
    );
  }

  if (!url || status === "cancelled") {
    return (
      <a href={fallbackUrl} className={buttonVariants()} onClick={cancelAutomaticDownload}>
        {center("allPlatformsTitle")}
      </a>
    );
  }

  return (
    <div className="rounded-[32px] border border-slate-200/80 bg-slate-50 p-7 text-slate-900 shadow-[0_12px_40px_rgba(15,23,42,0.08)] md:p-9 dark:border-white/10 dark:!bg-[#0c1323] dark:text-slate-50 dark:shadow-[0_20px_60px_rgba(2,6,23,0.35)]">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/15 bg-emerald-500/10 px-3 py-1 text-xs font-medium tracking-[0.18em] text-emerald-700 uppercase dark:border-emerald-400/15 dark:bg-emerald-400/10 dark:text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            {status === "started" ? t("statusStarted") : t("statusPreparing")}
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-medium text-current">
              {t("cardTitle", { platform: platformLabel })}
            </h2>
            <p className="max-w-xl text-base leading-7 text-slate-600 dark:text-slate-300">
              {t("cardDescription")}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <a
            href={url}
            className={cn(
              buttonVariants({ size: "compact", surface: "flat" }),
              "text-center",
            )}
            onClick={downloadManually}
          >
            <Download className="mr-2 h-4 w-4 shrink-0" />
            {t("manualDownload")}
          </a>
          <a
            href={downloads.releaseUrl}
            onClick={cancelAutomaticDownload}
            target="_blank"
            rel="noreferrer noopener"
            className={cn(
              buttonVariants({
                variant: "secondary",
                size: "compact",
                surface: "flat",
              }),
              "text-center",
            )}
          >
            <RefreshCw className="mr-2 h-4 w-4 shrink-0" />
            {t("retryFromRelease")}
          </a>
        </div>
      </div>

      <a
        href={url}
        onClick={downloadManually}
        className="text-brand dark:text-brand-200 mt-5 inline-flex items-center justify-center gap-2 text-sm hover:underline"
      >
        {t("fallbackLink", { platform: platformLabel })}
        <ArrowUpRight className="h-4 w-4 shrink-0" />
      </a>
    </div>
  );
}
