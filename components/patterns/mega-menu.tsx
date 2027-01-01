"use client";

import { ArrowRight, ChevronRight, CornerDownRight, ImageIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, type ComponentProps, type KeyboardEvent, type PointerEvent } from "react";

import { PhotoNeeded } from "@/components/patterns/photo-needed";
import type { HeaderNavigationItem, NavigationBrand, NavigationBrandPanel, NavigationPage } from "@/lib/site-navigation";
import { hasWideMargins } from "@/lib/wide-margin-photos";
import styles from "./mega-menu.module.css";

export type MegaMenuLabels = {
  allDirections: string;
  allBrands: string;
  details: string;
  consultation: string;
};

type MegaItem = Extract<HeaderNavigationItem, { type: "mega" }>;
type DirectionsItem = Extract<MegaItem, { panel: "directions" }>;
type BrandsItem = Extract<MegaItem, { panel: "brands" }>;

export type MegaPanelProps = {
  item: MegaItem;
  id: string;
  labels: MegaMenuLabels;
  contactHref: string;
  /** The panel opens on the direction and the page the visitor is looking at. */
  pathname: string;
  /** A link inside the panel was followed. */
  onNavigate: () => void;
};

/** Hover selects items for a mouse only; touch and keyboard select through click and focus. */
function onMouse(action: () => void) {
  return (event: PointerEvent) => {
    if (event.pointerType === "mouse") action();
  };
}

/**
 * A panel lists many pages at once, so a page is prefetched only when the pointer or the focus reaches its link,
 * not when the link appears on the screen.
 */
function MenuLink({ onPointerEnter, onFocus, ...props }: ComponentProps<typeof Link>) {
  const [wanted, setWanted] = useState(false);
  return (
    <Link
      {...props}
      prefetch={wanted ? undefined : false}
      onPointerEnter={(event) => {
        setWanted(true);
        onPointerEnter?.(event);
      }}
      onFocus={(event) => {
        setWanted(true);
        onFocus?.(event);
      }}
    />
  );
}

/** Up/Down/Home/End move focus between the direction buttons; focus selects the direction. */
function moveFocus(event: KeyboardEvent<HTMLElement>) {
  if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
  const items = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button[data-roving]"));
  const current = items.indexOf(document.activeElement as HTMLButtonElement);
  if (current === -1) return;
  event.preventDefault();
  const last = items.length - 1;
  const next =
    event.key === "Home" ? 0 : event.key === "End" ? last : event.key === "ArrowDown" ? Math.min(current + 1, last) : Math.max(current - 1, 0);
  items[next].focus();
}

/** The preview has room for one sentence; descriptions of pages have two or three. */
function firstSentence(text: string) {
  return text.split(/(?<=[.!?])\s+(?=\p{Lu})/u)[0];
}

function BrandMark({ brand }: { brand: NavigationBrand }) {
  return brand.logo ? (
    <Image src={brand.logo.src} alt={brand.name} width={brand.logo.width} height={brand.logo.height} className={styles.logo} />
  ) : (
    <span className={styles.brandName}>{brand.name}</span>
  );
}

function Preview({ page, labels, contactHref, onNavigate }: { page: NavigationPage } & Pick<MegaPanelProps, "labels" | "contactHref" | "onNavigate">) {
  return (
    <aside className={styles.preview}>
      <BrandMark brand={page.brand} />
      <div className={styles.photo} data-empty={page.photo ? undefined : "true"}>
        {page.photo ? (
          <Image src={page.photo} alt="" fill sizes="400px" data-closer={hasWideMargins(page.photo) ? "true" : undefined} />
        ) : page.href.includes("/products/") ? (
          <PhotoNeeded name={page.label} />
        ) : (
          <ImageIcon size={32} strokeWidth={1.4} aria-hidden="true" />
        )}
      </div>
      <div className={styles.previewText}>
        <h3 className={styles.previewName}>{page.label}</h3>
        <p className={styles.previewDescription}>{firstSentence(page.description)}</p>
      </div>
      <div className={styles.previewActions}>
        <MenuLink href={page.href} className={styles.buttonPrimary} onClick={onNavigate}>
          {labels.details}
        </MenuLink>
        <MenuLink href={contactHref} className={styles.buttonSecondary} onClick={onNavigate}>
          {labels.consultation}
        </MenuLink>
      </div>
    </aside>
  );
}

function DirectionsPanel({ item, labels, contactHref, pathname, onNavigate }: MegaPanelProps & { item: DirectionsItem }) {
  const [directionId, setDirectionId] = useState(
    () =>
      item.directions.find(
        (entry) =>
          entry.href === pathname ||
          entry.sections.some((section) => section.pages.some((page) => [page, ...page.children].some((leaf) => leaf.href === pathname))),
      )?.id,
  );
  const [pageId, setPageId] = useState<string | null>(null);

  const direction = item.directions.find((entry) => entry.id === directionId) ?? item.directions[0];
  if (!direction) return null;

  const pages = direction.sections.flatMap((section) => section.pages.flatMap((page) => [page, ...page.children]));
  const selected = pages.find((page) => page.id === pageId) ?? pages.find((page) => page.href === pathname) ?? pages[0];

  function selectDirection(id: string) {
    if (id === direction.id) return;
    setDirectionId(id);
    setPageId(null);
  }

  const row = (page: NavigationPage, nested = false) => (
    <MenuLink
      href={page.href}
      className={styles.page}
      data-selected={page.id === selected?.id ? "true" : undefined}
      data-nested={nested ? "true" : undefined}
      aria-current={page.href === pathname ? "page" : undefined}
      onPointerEnter={onMouse(() => setPageId(page.id))}
      onFocus={() => setPageId(page.id)}
      onClick={onNavigate}
    >
      {nested ? <CornerDownRight size={18} aria-hidden="true" /> : null}
      <span className={styles.pageText}>
        {page.label}
        {page.note ? <span className={styles.pageNote}>{page.note}</span> : null}
      </span>
      {page.keySpec ? <span className={styles.pageFact}>{page.keySpec}</span> : null}
    </MenuLink>
  );

  return (
    <div className={styles.directions}>
      <div className={styles.rail} onKeyDown={moveFocus}>
        {item.directions.map((entry) => {
          const active = entry.id === direction.id;
          return (
            <button
              key={entry.id}
              type="button"
              data-roving=""
              tabIndex={active ? 0 : -1}
              aria-pressed={active}
              className={styles.direction}
              onPointerEnter={onMouse(() => selectDirection(entry.id))}
              onFocus={() => selectDirection(entry.id)}
              onClick={() => selectDirection(entry.id)}
            >
              <span className={styles.label} data-label={entry.label}>{entry.label}</span>
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          );
        })}
        <MenuLink href={item.href} className={styles.railLink} aria-current={item.href === pathname ? "page" : undefined} onClick={onNavigate}>
          {labels.allDirections}
          <ArrowRight size={16} aria-hidden="true" />
        </MenuLink>
      </div>

      <div className={styles.pages}>
        <MenuLink href={direction.href} className={styles.directionLink} aria-current={direction.href === pathname ? "page" : undefined} onClick={onNavigate}>
          {direction.label}
          <ArrowRight size={18} aria-hidden="true" />
        </MenuLink>
        {direction.sections.map((section) => (
          <section key={section.id} aria-label={section.label ?? direction.label}>
            {section.label ? <div className={styles.sectionLabel}>{section.label}</div> : null}
            <ul className={styles.pageList}>
              {section.pages.map((page) => (
                <li key={page.id}>
                  {row(page)}
                  {page.children.length ? (
                    <ul className={styles.nestedList}>
                      {page.children.map((child) => (
                        <li key={child.id}>{row(child, true)}</li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {selected ? <Preview page={selected} labels={labels} contactHref={contactHref} onNavigate={onNavigate} /> : null}
    </div>
  );
}

function BrandColumn({ brand, pathname, onNavigate }: { brand: NavigationBrandPanel } & Pick<MegaPanelProps, "pathname" | "onNavigate">) {
  return (
    <section className={styles.brand} aria-label={brand.name}>
      <MenuLink href={brand.href} className={styles.brandLink} aria-current={brand.href === pathname ? "page" : undefined} onClick={onNavigate}>
        <BrandMark brand={brand} />
        <ArrowRight size={20} aria-hidden="true" />
      </MenuLink>
      <ul className={styles.brandDirections}>
        {brand.directions.map((direction) => (
          <li key={direction.id}>
            <MenuLink href={direction.href} className={styles.brandDirection} aria-current={direction.href === pathname ? "page" : undefined} onClick={onNavigate}>
              <span>{direction.label}</span>
              <span className={styles.brandSummary}>{direction.summary}</span>
            </MenuLink>
          </li>
        ))}
      </ul>
    </section>
  );
}

function BrandsPanel({ item, pathname, onNavigate }: MegaPanelProps & { item: BrandsItem }) {
  return (
    <div className={styles.brands}>
      {item.brands.map((brand) => (
        <BrandColumn key={brand.id} brand={brand} pathname={pathname} onNavigate={onNavigate} />
      ))}
    </div>
  );
}

/** Panel under the header (mockups V13-B1, B2, B3 and B5). */
export function MegaPanel(props: MegaPanelProps) {
  const { item, id } = props;
  return (
    <div id={id} role="region" aria-label={item.label} className={styles.panel}>
      {item.panel === "brands" ? <BrandsPanel {...props} item={item} /> : <DirectionsPanel {...props} item={item} />}
    </div>
  );
}
