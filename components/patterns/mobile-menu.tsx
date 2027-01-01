"use client";

import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { IconButton } from "@/components/ui/primitives";
import type { HeaderNavigationItem, NavigationPage } from "@/lib/site-navigation";
import type { MegaMenuLabels } from "./mega-menu";
import styles from "./mobile-menu.module.css";

export type MobileMenuLabels = {
  menu: string;
  contact: string;
  /** "Back: {name}". */
  back: string;
  /** "All in “{name}”". */
  allIn: string;
};

type MegaItem = Extract<HeaderNavigationItem, { type: "mega" }>;

type Row = {
  id: string;
  label: string;
  meta?: string;
  /** A page listed under the one above it (reagents of an analyzer). */
  nested?: boolean;
} & ({ href: string } | { go: string[] });

/** One screen of the menu: what it shows and where "back" and "all" lead. */
type Screen = {
  title: string;
  backLabel: string;
  sections: Array<{ id: string; label?: string; rows: Row[] }>;
  all: { label: string; href: string };
};

function pageRow(page: NavigationPage, nested = false): Row {
  return { id: page.id, label: page.label, meta: page.keySpec ?? page.note, href: page.href, nested };
}

/**
 * The screen at `path`: [] is the root; [item] a menu; [item, id] a direction (its pages) or a brand (its directions).
 */
function buildScreen(
  navItems: HeaderNavigationItem[],
  path: string[],
  labels: { mobile: MobileMenuLabels; mega: MegaMenuLabels },
): Screen | undefined {
  const item = navItems.find((entry): entry is MegaItem => entry.type === "mega" && entry.id === path[0]);
  if (!item) return undefined;

  if (item.panel === "brands") {
    const brand = item.brands.find((entry) => entry.id === path[1]);
    if (!brand) {
      return {
        title: item.label,
        backLabel: labels.mobile.menu,
        sections: [{ id: item.id, rows: item.brands.map((entry) => ({ id: entry.id, label: entry.name, go: [item.id, entry.id] })) }],
        all: { label: labels.mega.allBrands, href: item.href },
      };
    }
    return {
      title: brand.name,
      backLabel: item.label,
      sections: [{ id: brand.id, rows: brand.directions.map(({ id, label, summary, href }) => ({ id, label, meta: summary, href })) }],
      all: { label: brand.allLabel, href: brand.allHref },
    };
  }

  const direction = item.directions.find((entry) => entry.id === path[1]);
  if (!direction) {
    return {
      title: item.label,
      backLabel: labels.mobile.menu,
      sections: [{ id: item.id, rows: item.directions.map(({ id, label }) => ({ id, label, go: [item.id, id] })) }],
      all: { label: labels.mega.allDirections, href: item.href },
    };
  }
  return {
    title: direction.label,
    backLabel: item.label,
    sections: direction.sections.map((section) => ({
      id: section.id,
      label: section.label,
      rows: section.pages.flatMap((page) => [pageRow(page), ...page.children.map((child) => pageRow(child, true))]),
    })),
    all: { label: labels.mobile.allIn.replace("{name}", direction.label), href: direction.href },
  };
}

/** Full-screen menu of phones and tablets (mockups V13-B6-1…3): root, directions or brands, pages. */
export function MobileMenu({
  navItems,
  pathname,
  labels,
  home,
  closeLabel,
  menuLabel,
  contact,
  search,
  language,
  onClose,
  onNavigate,
}: {
  navItems: HeaderNavigationItem[];
  pathname: string;
  labels: { mobile: MobileMenuLabels; mega: MegaMenuLabels };
  home: { label: string; href: string };
  closeLabel: string;
  menuLabel: string;
  contact?: { label: string; href: string };
  search?: { label: string; onOpen: () => void };
  language?: ReactNode;
  /** Close and give focus back to the burger. */
  onClose: () => void;
  /** A link was followed: close without moving focus. */
  onNavigate: () => void;
}) {
  const [path, setPath] = useState<string[]>([]);
  const layerRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const screen = buildScreen(navItems, path, labels);

  // The page behind the layer must not scroll; a wider window (full header) closes the layer.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const wide = window.matchMedia("(min-width: 77.5rem)");
    const onChange = () => wide.matches && onClose();
    wide.addEventListener("change", onChange);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
      wide.removeEventListener("change", onChange);
    };
  }, [onClose]);

  function goTo(next: string[]) {
    const from = path.at(-1);
    const back = next.length < path.length;
    setPath(next);
    // The new screen starts at its top. Going back returns to the row that was opened; otherwise the
    // title takes the focus, which also announces the screen.
    requestAnimationFrame(() => {
      contentRef.current?.scrollTo(0, 0);
      const opened = back ? contentRef.current?.querySelector<HTMLElement>(`[data-row="${from}"]`) : undefined;
      (opened ?? titleRef.current)?.focus();
    });
  }

  // Focus stays inside the layer.
  function trapFocus(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Tab") return;
    const focusable = Array.from(layerRef.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []).filter((element) => element.offsetParent !== null);
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return createPortal(
    <div ref={layerRef} className={styles.layer} role="dialog" aria-modal="true" aria-label={menuLabel} onKeyDown={trapFocus}>
      <div className={styles.top}>
        <Link href={home.href} className={styles.logo} aria-label={home.label} onClick={onNavigate}>
          <Image src="/logo_LABWELL.png" alt="LabWell" width={180} height={40} />
        </Link>
        {search ? (
          <IconButton label={search.label} aria-haspopup="dialog" className={styles.tool} onClick={search.onOpen}>
            <Search size={20} aria-hidden="true" />
          </IconButton>
        ) : null}
        <IconButton ref={closeRef} label={closeLabel} className={styles.tool} onClick={onClose}>
          <X size={20} aria-hidden="true" />
        </IconButton>
      </div>

      <nav ref={contentRef} className={styles.content} aria-label={menuLabel}>
        {screen ? (
          <>
            <button type="button" className={styles.back} aria-label={labels.mobile.back.replace("{name}", screen.backLabel)} onClick={() => goTo(path.slice(0, -1))}>
              <ChevronLeft size={20} aria-hidden="true" />
              {screen.backLabel}
            </button>
            <h2 ref={titleRef} className={styles.title} tabIndex={-1}>
              {screen.title}
            </h2>
            {screen.sections.map((section) => (
              <section key={section.id} aria-label={section.label ?? screen.title}>
                {section.label ? <div className={styles.sectionLabel}>{section.label}</div> : null}
                <ul className={styles.rows}>
                  {section.rows.map((row) => (
                    <li key={row.id}>
                      {"go" in row ? (
                        <button type="button" data-row={row.id} className={styles.bigRow} onClick={() => goTo(row.go)}>
                          {row.label}
                          <ChevronRight size={20} aria-hidden="true" />
                        </button>
                      ) : (
                        <Link
                          href={row.href}
                          className={styles.row}
                          data-nested={row.nested ? "true" : undefined}
                          aria-current={pathname === row.href ? "page" : undefined}
                          onClick={onNavigate}
                        >
                          <span className={styles.rowText}>
                            {row.label}
                            {row.meta ? <span className={styles.rowMeta}>{row.meta}</span> : null}
                          </span>
                          <ChevronRight size={20} aria-hidden="true" />
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            <Link href={screen.all.href} className={styles.all} onClick={onNavigate}>
              {screen.all.label}
            </Link>
          </>
        ) : (
          <>
            {navItems.map((item) =>
              item.type === "mega" ? (
                <button key={item.id} type="button" data-row={item.id} className={styles.bigRow} data-current={isCurrent(item.href) ? "true" : undefined} aria-current={isCurrent(item.href) ? "true" : undefined} onClick={() => goTo([item.id])}>
                  {item.label}
                  <ChevronRight size={20} aria-hidden="true" />
                </button>
              ) : (
                <Link
                  key={item.id}
                  href={item.href}
                  className={styles.bigRow}
                  data-current={isCurrent(item.href) ? "true" : undefined}
                  aria-current={pathname === item.href ? "page" : isCurrent(item.href) ? "true" : undefined}
                  onClick={onNavigate}
                >
                  {item.label}
                </Link>
              ),
            )}
            {language ? <div className={styles.language}>{language}</div> : null}
          </>
        )}
      </nav>

      {contact ? (
        <div className={styles.footer}>
          <Link href={contact.href} className={styles.cta} onClick={onNavigate}>
            {contact.label}
          </Link>
        </div>
      ) : null}
    </div>,
    document.body,
  );
}
