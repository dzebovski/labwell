"use client";

import { Check, ChevronDown } from "lucide-react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { useEffect, useRef, type FocusEvent, type ReactNode } from "react";

import styles from "@/components/labwell-ui.module.css";
import { locales, type Locale } from "@/i18n/config";
import { languageVersionPath, LOCALE_COOKIE_NAME } from "@/lib/locale-routing";

export type LanguageSwitcherProps = {
  currentLocale: Locale;
  label: string;
  /** Accessible name of the closed menu: "Language: English". */
  currentLabel: string;
  names: Record<Locale, string>;
};

const compactNames: Record<Locale, string> = { uk: "УКР", en: "EN" };

function rememberLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE_NAME}=${locale}; Max-Age=31536000; Path=/; SameSite=Lax`;
}

/** A real link to this page in one of the languages: crawlers follow it, and it works without JavaScript. */
function LanguageLink({ locale, currentLocale, className, onFollow, children }: {
  locale: Locale;
  currentLocale: Locale;
  className: string;
  onFollow?: () => void;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const href = languageVersionPath(pathname, useParams(), locale);

  return (
    <Link
      href={href}
      hrefLang={locale}
      lang={locale}
      aria-current={locale === currentLocale ? "true" : undefined}
      className={className}
      onClick={() => {
        rememberLocale(locale);
        onFollow?.();
      }}
      // The language of this very page is only remembered: there is nowhere to go.
      onNavigate={(event) => {
        if (href === pathname) event.preventDefault();
      }}
    >
      {children}
    </Link>
  );
}

/** Language menu of the full header. `<details>` opens without JavaScript and keeps the links in the HTML. */
export function LanguageMenu({ currentLocale, label, currentLabel, names }: LanguageSwitcherProps) {
  const menuRef = useRef<HTMLDetailsElement>(null);
  const triggerRef = useRef<HTMLElement>(null);

  function close() {
    if (menuRef.current) menuRef.current.open = false;
  }

  useEffect(() => {
    function closeOnOutsidePointer(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) close();
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape" || !menuRef.current?.open) return;
      close();
      triggerRef.current?.focus();
    }

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  function closeOnFocusLeave(event: FocusEvent<HTMLElement>) {
    // relatedTarget is null for clicks on non-focusable areas; outside clicks are handled by pointerdown.
    const next = event.relatedTarget;
    if (next && !event.currentTarget.contains(next)) close();
  }

  return (
    <details ref={menuRef} className={styles.languageMenu} onBlur={closeOnFocusLeave}>
      <summary ref={triggerRef} aria-label={currentLabel} className={styles.languageTrigger}>
        <span>{compactNames[currentLocale]}</span>
        <ChevronDown aria-hidden="true" size={14} />
      </summary>
      <ul aria-label={label} className={styles.languagePopover}>
        {locales.map((locale) => {
          const isCurrent = locale === currentLocale;
          return (
            <li key={locale}>
              <LanguageLink
                locale={locale}
                currentLocale={currentLocale}
                className={`${styles.languageOption} ${isCurrent ? styles.languageOptionActive : ""}`}
                onFollow={close}
              >
                <span aria-hidden="true">{compactNames[locale]}</span>
                <span>{names[locale]}</span>
                {isCurrent ? <Check aria-hidden="true" size={16} /> : null}
              </LanguageLink>
            </li>
          );
        })}
      </ul>
    </details>
  );
}

/** Both languages side by side, for the mobile menu. */
export function LanguageOptions({ currentLocale, label, names }: LanguageSwitcherProps) {
  return (
    <ul aria-label={label} className={styles.languageMobileOptions}>
      {locales.map((locale) => (
        <li key={locale}>
          <LanguageLink locale={locale} currentLocale={currentLocale} className={styles.languageMobileOption}>
            {names[locale]}
          </LanguageLink>
        </li>
      ))}
    </ul>
  );
}
