"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import posthog from "posthog-js";

import { usePathname, useRouter } from "@/i18n/navigation";
import { canonicalPath, type Language, languages } from "@/lib/i18n";
import { Globe } from "lucide-react";
import { useLocale } from "next-intl";

export function LanguageSwitcher({ onDocsHost = false }: { onDocsHost?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale() as Language;

  const handleSelect = (nextLocale: Language) => {
    if (nextLocale === locale) return;
    posthog.capture("language_changed", { from: locale, to: nextLocale });
    if (onDocsHost) {
      // next-intl strips the current locale from the public path, including on rewritten docs pages.
      const url = new URL(window.location.href);
      url.pathname = canonicalPath(nextLocale, pathname === "/" ? "" : pathname);
      window.location.assign(url.href);
      return;
    }
    router.push(pathname, { locale: nextLocale });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Globe className="h-4 w-4" />
          {languages[locale]}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {Object.entries(languages).map(([code, name]) => (
          <DropdownMenuItem
            key={code}
            onClick={() => handleSelect(code as Language)}
            className={locale === code ? "bg-accent" : ""}
          >
            {name}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
