"use client";

import { Globe } from "lucide-react";
import Link from "next/link";
import { useLocale } from "next-intl";
import posthog from "posthog-js";
import { useEffect, useRef, type KeyboardEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usePathname } from "@/i18n/navigation";
import { canonicalPath, type Language, languages, locales } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface LanguageSwitcherProps {
  onDocsHost?: boolean;
  availableLocales?: Language[];
}

function handleMenuKey(event: KeyboardEvent<HTMLDetailsElement>) {
  const menu = event.currentTarget;
  if (event.key === "Escape" && menu.open) {
    menu.open = false;
    menu.querySelector("summary")?.focus();
    return;
  }
  if (event.key === " " && event.target instanceof HTMLAnchorElement) {
    event.preventDefault();
    event.target.click();
    return;
  }
  if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
  event.preventDefault();
  menu.open = true;
  const links = Array.from(menu.querySelectorAll("a"));
  const current = links.findIndex((link) => link === event.target);
  if (event.key === "Home") links[0]?.focus();
  else if (event.key === "End") links.at(-1)?.focus();
  else if (event.key === "ArrowDown") links[(current + 1) % links.length]?.focus();
  else links[current <= 0 ? links.length - 1 : current - 1]?.focus();
}

export function LanguageSwitcher({
  onDocsHost = false,
  availableLocales = locales,
}: LanguageSwitcherProps) {
  const pathname = usePathname();
  const pagePath = pathname === "/" ? "" : pathname;
  const locale = useLocale() as Language;
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const element = menu.current;
    if (!element) return;
    const dismiss = (event: PointerEvent) => {
      if (element.open && !event.composedPath().includes(element)) element.open = false;
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, []);

  const trackChange = (nextLocale: Language) => {
    if (nextLocale !== locale) posthog.capture("language_changed", { from: locale, to: nextLocale });
  };

  const label = (
    <>
      <Globe className="h-4 w-4" />
      {languages[locale]}
    </>
  );

  // Docs paths are rewritten. Use the public URL and keep its query and fragment.
  if (onDocsHost) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">{label}</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          {availableLocales.map((code) => (
            <DropdownMenuItem
              key={code}
              onClick={() => {
                if (code === locale) return;
                trackChange(code);
                const url = new URL(window.location.href);
                url.pathname = canonicalPath(code, pagePath);
                window.location.assign(url.href);
              }}
              className={locale === code ? "bg-accent" : ""}
            >
              {languages[code]}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  // Keep the actual locale links in the initial HTML, even before hydration.
  return (
    <details
      ref={menu}
      className="relative"
      onKeyDown={handleMenuKey}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          event.currentTarget.open = false;
        }
      }}
    >
      <Button
        asChild
        variant="outline"
        size="sm"
        className="cursor-pointer list-none gap-2 [&::-webkit-details-marker]:hidden"
      >
        <summary>{label}</summary>
      </Button>
      <div className="border-border dark:border-border/15 bg-popover text-popover-foreground absolute right-0 bottom-full z-50 mb-1 w-full rounded-md border p-1 shadow-md sm:w-48">
        {availableLocales.map((code) => (
          <Link
            key={code}
            href={canonicalPath(code, pagePath)}
            hrefLang={code}
            lang={code}
            aria-current={locale === code ? "page" : undefined}
            prefetch={false}
            className={cn(
              "hover:bg-accent focus:bg-accent focus:text-accent-foreground block rounded-sm px-2 py-1.5 text-sm outline-hidden",
              locale === code && "bg-accent",
            )}
            onClick={(event) => {
              if (code === locale) event.preventDefault();
              trackChange(code);
              if (menu.current) menu.current.open = false;
            }}
          >
            {languages[code]}
          </Link>
        ))}
      </div>
    </details>
  );
}
