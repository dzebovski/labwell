"use client";

import { Search, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";

import type { Locale } from "@/i18n/config";
import { withLocale } from "@/lib/locale-routing";
import {
  createSearch,
  groupMatches,
  TEST_TARGET_EVENT,
  unpackIndex,
  type SearchGroup,
  type SearchIndex,
  type SearchItem,
  type SearchKind,
  type SearchMatch,
} from "@/lib/site-search";

import styles from "./site-search.module.css";

/** The `siteSearch` key of the dictionary; pass the whole object. */
export type SiteSearchLabels = {
  title: string;
  inputLabel: string;
  placeholder: string;
  placeholderShort: string;
  clear: string;
  close: string;
  quick: string;
  groups: Record<SearchKind, string>;
  /** "Show {count} more" */
  more: string;
  /** "Found: {count}" */
  found: string;
  empty: { title: string; text: string; cta: string };
  loading: string;
  failed: string;
  retry: string;
  keys: { select: string; open: string; close: string };
};

export type SiteSearchProps = {
  locale: Locale;
  labels: SiteSearchLabels;
  /** The parent owns this state; its search button sets it to true. */
  open: boolean;
  /** Esc, the close button, a press outside the window or a followed link. Set `open` to false here. */
  onClose: () => void;
};

/** The index of each language is loaded once per visit, when the search is first opened. */
const indexes = new Map<Locale, Promise<SearchItem[]>>();

function loadItems(locale: Locale): Promise<SearchItem[]> {
  const known = indexes.get(locale);
  if (known) return known;

  const request = fetch(withLocale(locale, "/search-index"))
    .then((response) => {
      if (!response.ok) throw new Error(`Search index: ${response.status}`);
      return response.json() as Promise<SearchIndex>;
    })
    .then(unpackIndex);
  indexes.set(locale, request);
  request.catch(() => indexes.delete(locale));
  return request;
}

/**
 * Site search in a native modal dialog: the browser keeps the focus inside and returns it to the
 * element that was focused before (the search button). Nothing is rendered or loaded while closed.
 */
export function SiteSearch({ open, ...props }: SiteSearchProps) {
  return open ? <SearchDialog {...props} /> : null;
}

/** A row the arrow keys can reach: a result or "show more". */
type Row =
  | { type: "result"; id: string; match: SearchMatch }
  | { type: "more"; id: string; kind: SearchKind; hidden: number };

type Block = { key: string; label: string; rows: Row[] };

function toBlocks(groups: SearchGroup[], labels: SiteSearchLabels, listId: string): Block[] {
  let position = 0;
  const nextId = () => `${listId}-${position++}`;
  return groups.map((group) => ({
    key: group.kind,
    label: labels.groups[group.kind],
    rows: [
      ...group.matches.map((match): Row => ({ type: "result", id: nextId(), match })),
      ...(group.hidden > 0 ? [{ type: "more", id: nextId(), kind: group.kind, hidden: group.hidden } as const] : []),
    ],
  }));
}

function SearchDialog({ locale, labels, onClose }: Omit<SiteSearchProps, "open">) {
  const listId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  // Mounted only in the browser, when the search opens. The long hint does not fit a phone.
  const [placeholder] = useState(() =>
    window.matchMedia("(max-width: 47.9375rem)").matches ? labels.placeholderShort : labels.placeholder,
  );
  const [items, setItems] = useState<SearchItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const [expanded, setExpanded] = useState<ReadonlySet<SearchKind>>(new Set());

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    inputRef.current?.focus();
    // Closing before the element leaves the page is what returns the focus to the search button.
    return () => dialog?.close();
  }, []);

  const load = useCallback(() => {
    let active = true;
    loadItems(locale).then(
      (loaded) => active && setItems(loaded),
      () => active && setFailed(true),
    );
    return () => {
      active = false;
    };
  }, [locale]);
  useEffect(load, [load]);

  const search = useMemo(() => (items ? createSearch(items) : null), [items]);
  const typed = query.trim() !== "";
  const matches = useMemo(() => (typed && search ? search(query) : []), [typed, search, query]);

  const blocks = useMemo((): Block[] => {
    if (typed) return toBlocks(groupMatches(matches, expanded), labels, listId);
    const quick = (items ?? []).filter((item) => item.quick);
    if (quick.length === 0) return [];
    const rows = quick.map((item, index): Row => ({ type: "result", id: `${listId}-${index}`, match: { item } }));
    return [{ key: "quick", label: labels.quick, rows }];
  }, [typed, matches, expanded, labels, listId, items]);

  const rows = blocks.flatMap((block) => block.rows);
  const current: Row | undefined = rows[selected];
  const nothing = typed && Boolean(items) && rows.length === 0;
  const status = !typed || !items ? "" : nothing ? labels.empty.title : labels.found.replace("{count}", String(matches.length));

  function reset(value: string) {
    setQuery(value);
    setSelected(0);
    setExpanded(new Set());
  }

  function select(index: number) {
    setSelected(index);
    document.getElementById(rows[index].id)?.scrollIntoView({ block: "nearest" });
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      // The header listens for Esc on the window: this press belongs to the dialog only.
      event.preventDefault();
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.target !== inputRef.current || event.nativeEvent.isComposing || rows.length === 0) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      select((selected + (event.key === "ArrowDown" ? 1 : rows.length - 1)) % rows.length);
    } else if (event.key === "Enter" && current) {
      event.preventDefault();
      document.getElementById(current.id)?.click();
    }
  }

  function follow(event: MouseEvent<HTMLAnchorElement>) {
    // Opened in a new tab or window: the dialog stays.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const { href } = event.currentTarget;
    onClose();
    if (href === window.location.href) {
      // Already here: no navigation, but the page scrolls to the test again.
      event.preventDefault();
      window.setTimeout(() => window.dispatchEvent(new Event(TEST_TARGET_EVENT)));
    }
  }

  function expand(kind: SearchKind) {
    // The selection stays at the same position: it is now the first of the added rows.
    setExpanded(new Set([...expanded, kind]));
    inputRef.current?.focus();
  }

  function retry() {
    setFailed(false);
    load();
    inputRef.current?.focus();
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-label={labels.title}
      onKeyDown={onKeyDown}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={() => {
        if (!dialogRef.current?.open) onClose();
      }}
      onClick={(event) => {
        // The window fills the dialog, so a press on the dialog itself is a press on the backdrop.
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={styles.window}>
        <div className={styles.bar}>
          <Search className={styles.barIcon} aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-label={labels.inputLabel}
            aria-expanded={rows.length > 0}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={current?.id}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            placeholder={placeholder}
            value={query}
            onChange={(event) => reset(event.target.value)}
            className={styles.input}
          />
          {query ? (
            <button
              type="button"
              className={styles.clear}
              aria-label={labels.clear}
              onClick={() => {
                reset("");
                inputRef.current?.focus();
              }}
            >
              <X size={20} aria-hidden="true" />
            </button>
          ) : null}
          <button type="button" className={styles.close} onClick={onClose}>
            {labels.close}
          </button>
        </div>

        <div className={styles.results}>
          <div id={listId} role="listbox" aria-label={labels.title}>
            {blocks.map((block) => (
              <div key={block.key} role="group" aria-labelledby={`${listId}-${block.key}`} className={styles.group}>
                <div id={`${listId}-${block.key}`} role="presentation" className={styles.groupLabel}>
                  {block.label}
                </div>
                {block.rows.map((row) => {
                  const shared = {
                    id: row.id,
                    role: "option",
                    tabIndex: -1,
                    "aria-selected": row === current,
                    onPointerMove: () => {
                      if (row !== current) setSelected(rows.indexOf(row));
                    },
                  } as const;
                  return row.type === "more" ? (
                    <button key={row.id} type="button" {...shared} className={styles.more} onClick={() => expand(row.kind)}>
                      {labels.more.replace("{count}", String(row.hidden))}
                    </button>
                  ) : (
                    <Link
                      key={row.match.item.href}
                      href={row.match.item.href}
                      prefetch={false}
                      {...shared}
                      className={styles.row}
                      onClick={follow}
                    >
                      <Result match={row.match} />
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>

          {nothing ? (
            <div className={styles.empty}>
              <p className={styles.emptyTitle}>{labels.empty.title}</p>
              <p className={styles.emptyText}>{labels.empty.text}</p>
              <Link href={withLocale(locale, "/contacts")} className={styles.cta} onClick={follow}>
                {labels.empty.cta}
              </Link>
            </div>
          ) : null}
          {!items ? (
            <div className={styles.notice} role="status">
              {failed ? (
                <>
                  <span>{labels.failed}</span>
                  <button type="button" className={styles.retry} onClick={retry}>
                    {labels.retry}
                  </button>
                </>
              ) : (
                labels.loading
              )}
            </div>
          ) : null}
        </div>

        <div className={styles.footer}>
          <span className={styles.hint} aria-hidden="true">
            <kbd>↑</kbd>
            <kbd>↓</kbd> {labels.keys.select}
          </span>
          <span className={styles.hint} aria-hidden="true">
            <kbd>Enter</kbd> {labels.keys.open}
          </span>
          <span className={styles.hint} aria-hidden="true">
            <kbd>Esc</kbd> {labels.keys.close}
          </span>
          <span className={styles.status} role="status">
            {status}
          </span>
        </div>
      </div>
    </dialog>
  );
}

function Result({ match: { item, mark } }: { match: SearchMatch }) {
  return (
    <>
      {item.image ? (
        <Image src={item.image} alt="" width={48} height={40} className={styles.photo} />
      ) : null}
      <span className={styles.copy}>
        <span className={styles.name}>
          {mark ? (
            <>
              {item.name.slice(0, mark[0])}
              <mark className={styles.mark}>{item.name.slice(...mark)}</mark>
              {item.name.slice(mark[1])}
            </>
          ) : (
            item.name
          )}
        </span>
        <span className={styles.sub}>{item.place ? `${item.sub} · ${item.place}` : item.sub}</span>
      </span>
      {item.fact ? <span className={styles.fact}>{item.fact}</span> : null}
    </>
  );
}
