import { useEffect, useState } from "react";

import type { ReleaseDownloadLinks } from "@/lib/github-release";

export type DownloadPlatform =
  | "mac-apple-silicon"
  | "mac-intel"
  | "windows"
  | "other";

type Browser = Pick<Navigator, "platform" | "userAgent" | "maxTouchPoints"> & {
  userAgentData?: {
    platform?: string;
    mobile?: boolean;
    getHighEntropyValues?: (hints: string[]) => Promise<{ architecture?: string }>;
  };
};

export async function detectPlatform(browser: Browser = globalThis.navigator): Promise<DownloadPlatform> {
  if (!browser) return "other";
  const hints = browser.userAgentData;
  const platform = hints?.platform || browser.platform;
  if (hints?.mobile || /Android|iPhone|iPad|iPod|Mobile|Windows Phone/i.test(browser.userAgent)) {
    return "other";
  }
  if (/^Win(dows|32|64)$/i.test(platform) || (!platform && /Windows NT/i.test(browser.userAgent))) {
    return "windows";
  }
  // iPadOS can report a desktop Mac platform. MacIntel and the legacy UA
  // also appear on Apple Silicon, so only trust an explicit architecture hint.
  if (!/^Mac/i.test(platform) || browser.maxTouchPoints > 1) return "other";
  try {
    const details = await hints?.getHighEntropyValues?.(["architecture"]);
    const arch = details?.architecture;
    if (arch === "arm" || arch === "arm64" || arch === "aarch64") return "mac-apple-silicon";
    if (arch === "x86" || arch === "x86_64" || arch === "x64") return "mac-intel";
  } catch {
    // A browser may decline to disclose the architecture.
  }
  return "other";
}

export function useDownloadPlatform() {
  const [platform, setPlatform] = useState<DownloadPlatform>();
  useEffect(() => {
    let active = true;
    void detectPlatform().then(value => {
      if (active) setPlatform(value);
    });
    return () => { active = false; };
  }, []);
  return platform;
}

export type DownloadAssets = Pick<
  ReleaseDownloadLinks,
  "macAppleSiliconUrl" | "macIntelUrl" | "windowsInstallerUrl"
>;

export function getDownloadUrl(
  platform: DownloadPlatform | undefined,
  assets: DownloadAssets,
  requested?: string,
) {
  // A legacy ?platform=mac link specifies an OS, not a CPU architecture.
  if (requested && requested !== platform && !(requested === "mac" && platform?.startsWith("mac-"))) {
    return undefined;
  }
  if (platform === "mac-apple-silicon") return assets.macAppleSiliconUrl;
  if (platform === "mac-intel") return assets.macIntelUrl;
  if (platform === "windows") return assets.windowsInstallerUrl;
  return undefined;
}
