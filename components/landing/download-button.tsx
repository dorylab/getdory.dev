"use client";

import { Download } from "lucide-react";
import { useTranslations } from "next-intl";
import posthog from "posthog-js";

import { buttonVariants } from "@/components/landing/variants";
import { Button } from "@/components/ui/button";
import { getDownloadUrl, useDownloadPlatform, type DownloadAssets } from "@/lib/download-platform";
import { cn } from "@/lib/utils";

type DownloadButtonProps = DownloadAssets & {
  fallbackUrl: string;
  className?: string;
};

export function DownloadButton({ fallbackUrl, className, ...assets }: DownloadButtonProps) {
  const t = useTranslations();
  const platform = useDownloadPlatform() ?? "other";
  const url = getDownloadUrl(platform, assets);
  const label = !url
    ? t("downloadCenter.choosePlatform")
    : platform === "windows"
      ? t("landing.downloadForWindows")
      : t("landing.downloadForMac");

  function handleDownload() {
    posthog.capture(
      "download_button_click",
      { platform },
      { transport: "sendBeacon" },
    );
  }

  return (
    <Button
      asChild
      className={cn(buttonVariants(), "shadow-none max-sm:text-sm", className)}
      onClick={handleDownload}
    >
      <a href={url ?? fallbackUrl}>
        <span className="min-w-0 truncate">{label}</span>
        <Download className="ml-2 h-4 w-4 shrink-0" />
      </a>
    </Button>
  );
}
