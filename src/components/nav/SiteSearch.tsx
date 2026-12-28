"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { closest, normalize, rank } from "@/lib/nav/search-core";
import { NAV_SITE } from "@/lib/nav/site";
import type { IndexEntry } from "@/lib/nav/types";
import { highlight } from "./Hit";
import styles from "./SiteSearch.module.css";

type Row = { key: string; href: string; label: string; note: string; hex?: string };
type Group = { title: string; rows: Row[] };

const hrefOf = (entry: IndexEntry): string => `${NAV_SITE.lists[entry.list].itemPrefix}${entry.id}`;
const listHref = (list: number, params: Record<string, string>): string =>
  `${NAV_SITE.lists[list].path}?${new URLSearchParams(params)}`;

const itemRow = (entry: IndexEntry): Row => ({
  key: hrefOf(entry),
  href: hrefOf(entry),
  label: entry.name,
  note: `${NAV_SITE.lists.length > 1 ? `${NAV_SITE.lists[entry.list].label} ・ ` : ""}${entry.category} ・ ${entry.subcategory}`,
  hex: entry.hex,
});

/** 分類・小分類のうち、名前に当たるもの */
function categoryRows(entries: IndexEntry[], query: string, max: number): Row[] {
  const word = normalize(query);
  const found = new Map<string, Row & { count: number }>();
  for (const e of entries) {
    for (const [name, params] of [
      [e.category, { category: e.category }],
      [e.subcategory, { category: e.category, sub: e.subcategory }],
    ] as const) {
      if (!normalize(name).includes(word)) continue;
      const href = listHref(e.list, params);
      const row = found.get(href);
      if (row) row.count++;
      else found.set(href, { key: `c:${href}`, href, label: name === e.category ? name : `${e.category} ・ ${name}`, note: "", count: 1 });
    }
  }
  return [...found.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, max)
    .map(({ count, ...row }) => ({ ...row, note: `分類の ${count} 件を見る` }));
}

function buildGroups(entries: IndexEntry[], query: string, recent: string[]): Group[] {
  if (!query.trim()) {
    const byHref = new Map(entries.map((e) => [hrefOf(e), e]));
    const rows = recent.flatMap((href) => byHref.get(href) ?? []).map(itemRow);
    return rows.length > 0 ? [{ title: "最近見た項目", rows }] : [];
  }
  const hits = rank(entries, query);
  const all = NAV_SITE.lists.flatMap((list, i): Row[] => {
    const count = hits.filter((e) => e.list === i).length;
    return count > 0
      ? [{ key: `all:${i}`, href: listHref(i, { q: query.trim() }), label: `「${query.trim()}」の ${count} 件を一覧で見る`, note: list.label }]
      : [];
  });
  const groups: Group[] =
    hits.length > 0
      ? [{ title: `項目(${hits.length} 件)`, rows: hits.slice(0, 8).map(itemRow) }]
      : [{ title: "当てはまる項目がありません。つづりの近い項目", rows: closest(entries, query).map(itemRow) }];
  return [...groups, { title: "分類", rows: categoryRows(entries, query, 3) }, { title: "一覧", rows: all }].filter((g) => g.rows.length > 0);
}

/** 入力中の部品の上では「/」を文字として扱う */
const isTyping = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement && (target.isContentEditable || target.closest("input, textarea, select") !== null);

/**
 * どの画面からでも開ける検索の窓。「/」キーでも開く。
 * 目次(/search-index.json)は、初めて開いたときに 1 回だけ読む。
 */
export function SiteSearch() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const loading = useRef(false);
  const [entries, setEntries] = useState<IndexEntry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState<string[]>([]);
  const [at, setAt] = useState(-1);

  const groups = useMemo(() => (entries ? buildGroups(entries, query, recent) : []), [entries, query, recent]);
  const rows = groups.flatMap((g) => g.rows);
  const none = entries !== null && query.trim() !== "" && rows.length === 0;

  const open = () => {
    if (!dialog.current || dialog.current.open) return;
    setQuery("");
    setAt(-1);
    setRecent(NAV_SITE.recent.read().slice(0, 8));
    dialog.current.showModal();
    input.current?.focus();
    if (entries || loading.current) return;
    loading.current = true;
    setFailed(false);
    fetch("/search-index.json")
      .then((res) => (res.ok ? (res.json() as Promise<IndexEntry[]>) : Promise.reject(new Error(String(res.status)))))
      .then(setEntries)
      .catch(() => setFailed(true))
      .finally(() => {
        loading.current = false;
      });
  };
  const openRef = useRef(open);
  useEffect(() => {
    openRef.current = open;
  });
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
      if (isTyping(event.target) || document.querySelector("dialog[open]")) return;
      event.preventDefault();
      openRef.current();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const go = (row: Row) => {
    dialog.current?.close();
    router.push(row.href);
  };
  const move = (next: number) => {
    const i = rows.length === 0 ? -1 : ((next + 1 + rows.length + 1) % (rows.length + 1)) - 1;
    setAt(i);
    panel.current?.querySelectorAll("[role=option]")[i]?.scrollIntoView({ block: "nearest", behavior: "instant" });
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return; // 変換の途中の Enter と矢印は、変換のため
    if (event.key === "ArrowDown") {
      event.preventDefault();
      move(at + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      move(at - 1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      // 選んでいなければ、結果の一覧へ
      const row = rows[at] ?? rows.find((r) => r.key.startsWith("all:"));
      if (row) go(row);
    }
  };

  return (
    <>
      <button type="button" className={styles.open} onClick={open} aria-haspopup="dialog" data-nav="search-open" title="検索( / キー)">
        <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <circle cx="7" cy="7" r="4.5" />
          <path d="M10.5 10.5 14 14" strokeLinecap="round" />
        </svg>
        <span className={styles.openLabel}>検索</span>
        <kbd aria-hidden="true">/</kbd>
      </button>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-label="サイト内の検索"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className={styles.box}>
          <div className={styles.head}>
            <input
              ref={input}
              type="search"
              className={styles.input}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setAt(-1);
              }}
              onKeyDown={onKeyDown}
              placeholder={NAV_SITE.searchPlaceholder}
              aria-label="サイト内を検索"
              role="combobox"
              aria-expanded={rows.length > 0}
              aria-controls="site-search-rows"
              aria-activedescendant={at >= 0 ? `site-search-${at}` : undefined}
              autoComplete="off"
              enterKeyHint="search"
            />
            <button type="button" className={styles.close} onClick={() => dialog.current?.close()}>
              閉じる
            </button>
          </div>
          <div ref={panel} id="site-search-rows" role="listbox" aria-label="検索の候補" className={styles.rows}>
            {groups.map((group) => (
              <div key={group.title} role="group" aria-label={group.title}>
                <p className={styles.group}>{group.title}</p>
                {group.rows.map((row) => {
                  const i = rows.indexOf(row);
                  return (
                    <a
                      key={row.key}
                      id={`site-search-${i}`}
                      href={row.href}
                      role="option"
                      aria-selected={i === at}
                      tabIndex={-1}
                      className={styles.row}
                      onClick={(event) => {
                        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
                        event.preventDefault();
                        go(row);
                      }}
                    >
                      {row.hex ? <span className={styles.swatch} style={{ backgroundColor: row.hex }} aria-hidden="true" /> : null}
                      <span className={styles.label}>{highlight(row.label, query, styles.hit)}</span>
                      <span className={styles.note}>{row.note}</span>
                    </a>
                  );
                })}
              </div>
            ))}
          </div>
          <p className={styles.status} role="status">
            {failed
              ? "目次を読み込めませんでした。閉じてから、もう一度開いてください。"
              : entries === null
                ? "目次を読み込んでいます…"
                : none
                  ? "当てはまる項目がありません。別の言葉でお試しください。"
                  : "↑ ↓ で選ぶ ・ Enter で開く ・ Esc で閉じる"}
          </p>
        </div>
      </dialog>
    </>
  );
}
