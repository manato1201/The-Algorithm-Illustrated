"use client";

import Link from "next/link";
import { useNeighborKeys, useNeighbors, type Neighbors } from "@/components/nav/BackBar";
import styles from "./AlgorithmPager.module.css";

/** 図鑑全体の並びでの前後と位置 */
export type WholeOrder = Omit<Neighbors, "listLabel">;

type AlgorithmPagerProps = {
  id: string;
  whole: WholeOrder;
  /** compact: ヘッダー・固定バー用の小さなボタン。full: ページ末尾用(名前つきの大きなリンク)。 */
  variant?: "compact" | "full";
  /** `[` `]` キーで前後へ移動する。ページに 1 つだけ有効にする(← → は可視化のステップ送りが使っている)。 */
  keyboard?: boolean;
};

/** 入力欄・選択欄・編集可能領域にフォーカスがあるときは、キー操作を横取りしない。 */
function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  );
}

const hrefOf = (id: string): string => `/algorithms/${id}`;

/** 配列によって `[` の物理キーが違うので、押された文字(event.key)で判定する */
const pickSide = (event: KeyboardEvent): "previous" | "next" | null =>
  isTypingTarget(event.target) ? null : event.key === "[" ? "previous" : event.key === "]" ? "next" : null;
const noKeys = (): null => null;

/** 何番目か。絞り込んだ一覧から開いたときは、その一覧の中の位置 */
export function AlgorithmPosition({ id, whole, className }: { id: string; whole: WholeOrder; className?: string }) {
  const { index, total, listLabel } = useNeighbors("/", id, whole);
  if (index < 1) return null;
  return (
    <span className={className} aria-label={`${listLabel ?? "全体"}の${total}件中${index}件目`}>
      {listLabel ? `${listLabel} ` : ""}
      {index} / {total}
    </span>
  );
}

/**
 * 詳細ページの「前へ / 次へ」。絞り込んだ一覧から開いたときは、その一覧の並び。
 * それ以外はカテゴリ順 → 同カテゴリ内(順序は lib/adjacent-algorithms.ts)。履歴は増やさず、「戻る」で一覧へ戻れるようにする。
 * 最初のアルゴリズムの「前へ」・最後の「次へ」はリンクにせず、aria-disabled で無効表示にする。
 */
export function AlgorithmPager({
  id,
  whole,
  variant = "compact",
  keyboard = false,
}: AlgorithmPagerProps) {
  const neighbors = useNeighbors("/", id, whole);
  const { previous: prev, next } = neighbors;
  useNeighborKeys(neighbors, hrefOf, keyboard ? pickSide : noKeys);

  const full = variant === "full";
  return (
    <nav
      className={`${styles.pager} ${full ? styles.full : styles.compact}`}
      aria-label="前後のアルゴリズム"
    >
      {prev ? (
        <Link
          href={`/algorithms/${prev.id}`}
          replace
          className={`${styles.item} ${styles.prev}`}
          rel="prev"
          title={`前: ${prev.name}(キー [ )`}
        >
          <span className={styles.label}>
            <span aria-hidden="true">{"<- "}</span>前へ
          </span>
          {full ? <span className={styles.name}>{prev.name}</span> : null}
        </Link>
      ) : (
        <span
          className={`${styles.item} ${styles.prev} ${styles.disabled}`}
          role="link"
          aria-disabled="true"
        >
          <span className={styles.label}>
            <span aria-hidden="true">{"<- "}</span>前へ
          </span>
          {full ? <span className={styles.name}>最初のアルゴリズムです</span> : null}
        </span>
      )}
      {next ? (
        <Link
          href={`/algorithms/${next.id}`}
          replace
          className={`${styles.item} ${styles.next}`}
          rel="next"
          title={`次: ${next.name}(キー ] )`}
        >
          <span className={styles.label}>
            次へ<span aria-hidden="true">{" ->"}</span>
          </span>
          {full ? <span className={styles.name}>{next.name}</span> : null}
        </Link>
      ) : (
        <span
          className={`${styles.item} ${styles.next} ${styles.disabled}`}
          role="link"
          aria-disabled="true"
        >
          <span className={styles.label}>
            次へ<span aria-hidden="true">{" ->"}</span>
          </span>
          {full ? <span className={styles.name}>最後のアルゴリズムです</span> : null}
        </span>
      )}
      {full ? (
        <p className={styles.hint}>
          キーボードの <kbd>[</kbd> <kbd>]</kbd> でも前後へ移動できます。
        </p>
      ) : null}
    </nav>
  );
}
