"use client";

import styles from "./Pager.module.css";

/** 一覧 1 ページの件数(2・3・4 列のどれでも、最後の行がそろう数) */
export const PAGE_SIZE = 48;

export function pageSlice<T>(items: readonly T[], page: number): { rows: T[]; page: number; pages: number; from: number } {
  const pages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const now = Math.min(Math.max(1, page), pages);
  const from = (now - 1) * PAGE_SIZE;
  return { rows: items.slice(from, from + PAGE_SIZE), page: now, pages, from };
}

/** 1 と最後と、今の前後 1 ページ。間は … */
function numbers(page: number, pages: number): (number | null)[] {
  const wanted = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  return wanted.flatMap((n, i) => (i > 0 && n - wanted[i - 1] > 1 ? [null, n] : [n]));
}

export function Pager({ page, pages, total, onPage }: { page: number; pages: number; total: number; onPage: (page: number) => void }) {
  if (pages <= 1) return null;
  const from = (page - 1) * PAGE_SIZE;
  return (
    <nav className={styles.pager} aria-label="一覧のページ" data-nav="pager">
      <button type="button" disabled={page === 1} onClick={() => onPage(page - 1)}>
        ← 前
      </button>
      {numbers(page, pages).map((n, i) =>
        n === null ? (
          <span key={`gap-${i}`} aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={n}
            type="button"
            aria-label={`${n} ページ目`}
            aria-current={n === page ? "page" : undefined}
            onClick={() => onPage(n)}
          >
            {n}
          </button>
        ),
      )}
      <button type="button" disabled={page === pages} onClick={() => onPage(page + 1)}>
        次 →
      </button>
      <span className={styles.range}>
        {from + 1}–{Math.min(total, from + PAGE_SIZE)} / {total} 件
      </span>
    </nav>
  );
}
