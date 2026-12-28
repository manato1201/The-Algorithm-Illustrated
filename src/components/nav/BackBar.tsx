"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useSyncExternalStore, type ComponentProps, type ReactNode } from "react";
import { listContextFor, nearestList, previousTitle, subscribeTrail, trailVersion } from "@/lib/nav/trail";
import styles from "./BackBar.module.css";

const useTrail = (): number => useSyncExternalStore(subscribeTrail, trailVersion, () => 0);
const short = (s: string, n: number): string => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export type Crumb = { label: string; href?: string };

/** ページの一番上の帯: 前の画面へ戻るボタンと、今いる場所 */
export function BackBar({ crumbs }: { crumbs: Crumb[] }) {
  const trail = useTrail();
  const before = trail > 0 ? previousTitle() : null;
  return (
    <div className={styles.bar} data-nav="backbar">
      {before ? (
        <button type="button" className={styles.back} onClick={() => history.back()} title={`前の画面(${before})に戻る`}>
          <span aria-hidden="true">←</span> {short(before, 18)} に戻る
        </button>
      ) : null}
      <nav aria-label="今いる場所" className={styles.crumbs}>
        <ol>
          {crumbs.map((crumb, i) => (
            <li key={`${i}-${crumb.label}`}>
              {crumb.href ? (
                <Link href={crumb.href}>{crumb.label}</Link>
              ) : (
                <span aria-current={i === crumbs.length - 1 ? "page" : undefined}>{crumb.label}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}

/** 「一覧へ」。前に開いていた一覧があれば、条件も位置もそのままの一覧へ戻る */
export function ListLink({
  listPath,
  href,
  children,
  ...rest
}: { listPath: string; href: string; children: ReactNode } & Omit<ComponentProps<typeof Link>, "href">) {
  return (
    <Link
      {...rest}
      href={href}
      data-nav="to-list"
      onClick={(event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const list = nearestList(listPath);
        if (!list) return;
        event.preventDefault();
        history.go(-list.steps);
      }}
    >
      {children}
    </Link>
  );
}

export type Neighbor = { id: string; name: string };
export type Neighbors = {
  previous: Neighbor | null;
  next: Neighbor | null;
  /** 1 から */
  index: number;
  total: number;
  /** 絞り込んだ一覧の並びをたどっているときの、その一覧の名前 */
  listLabel: string | null;
};

/** 前後の項目。絞り込んだ一覧から開いたときは、その一覧の並び。それ以外は渡された並び(図鑑全体) */
export function useNeighbors(listPath: string, id: string, whole: Omit<Neighbors, "listLabel">): Neighbors {
  const trail = useTrail();
  return useMemo(() => {
    const list = trail > 0 ? listContextFor(listPath, id) : null;
    if (!list) return { ...whole, listLabel: null };
    const at = (i: number): Neighbor | null => (list.items[i] ? { id: list.items[i][0], name: list.items[i][1] } : null);
    return {
      previous: at(list.index - 1),
      next: at(list.index + 1),
      index: list.index + 1,
      total: list.items.length,
      listLabel: list.label,
    };
  }, [trail, listPath, id, whole]);
}

/** 前後の項目へのキー操作。履歴は増やさない(戻るで一覧へ戻れるように) */
export function useNeighborKeys(
  neighbors: Neighbors,
  hrefOf: (id: string) => string,
  pick: (event: KeyboardEvent) => "previous" | "next" | null,
): void {
  const router = useRouter();
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
      if (document.querySelector("dialog[open]")) return;
      const side = pick(event);
      if (!side) return;
      event.preventDefault();
      const target = neighbors[side];
      if (target) router.replace(hrefOf(target.id));
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [router, neighbors, hrefOf, pick]);
}
