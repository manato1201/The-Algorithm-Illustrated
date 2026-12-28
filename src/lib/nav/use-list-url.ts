"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { getNavigation, savedY, setStopTitle, saveList, type ListContext } from "./trail";

/**
 * 一覧の条件を URL(?q=…&category=…)に置く。戻る・再読み込み・共有で同じ一覧になる。
 * 静的に書き出すページなので useSearchParams は使わず、最初の描画は「条件なし」、直後に URL の条件へ合わせる。
 */
const URL_EVENT = "nav:url";

function subscribeUrl(notify: () => void): () => void {
  // Next は画面を差し替える途中で URL を書き換えるので、描画の外で知らせる
  const later = () => queueMicrotask(notify);
  const nav = getNavigation();
  nav?.addEventListener("currententrychange", later);
  window.addEventListener("popstate", later);
  window.addEventListener(URL_EVENT, later);
  return () => {
    nav?.removeEventListener("currententrychange", later);
    window.removeEventListener("popstate", later);
    window.removeEventListener(URL_EVENT, later);
  };
}

let ownSearch: string | null = null;

/** push: 履歴に残す(分類の切り替えなど)。replace: 残さない(文字を打っている途中) */
function writeUrl(path: string, params: URLSearchParams, mode: "push" | "replace"): void {
  const text = params.toString();
  const search = text ? `?${text}` : "";
  if (location.pathname !== path || location.search === search) return;
  ownSearch = search;
  if (mode === "push") window.history.pushState(null, "", path + search);
  else window.history.replaceState(null, "", path + search);
  window.dispatchEvent(new Event(URL_EVENT));
}

export type ListUrl = {
  params: URLSearchParams;
  /** 値が空なら、その条件を消す。ページ番号(p)は、ほかの条件を変えると 1 へ戻す */
  set: (patch: Record<string, string | null>, mode?: "push" | "replace") => void;
  clear: () => void;
};

export function useListUrl(path: string): ListUrl {
  const search = useSyncExternalStore(
    subscribeUrl,
    () => (location.pathname === path ? location.search : ""),
    () => "",
  );
  const set = useCallback(
    (patch: Record<string, string | null>, mode: "push" | "replace" = "push") => {
      const next = new URLSearchParams(location.search);
      if (!("p" in patch)) next.delete("p");
      for (const [key, value] of Object.entries(patch)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      writeUrl(path, next, mode);
    },
    [path],
  );
  const clear = useCallback(() => writeUrl(path, new URLSearchParams(), "push"), [path]);
  return { params: new URLSearchParams(search), set, clear };
}

/**
 * 検索欄の文字。打った瞬間に一覧へ効かせ、URL へは少し待ってから写す。
 * 別の画面から戻ったときなど、URL のほうが変わったら URL の文字に合わせる。
 */
export function useQueryText(url: ListUrl): { text: string; setText: (value: string) => void; flush: () => void } {
  const saved = url.params.get("q") ?? "";
  const [draft, setDraft] = useState<{ text: string; waiting: boolean } | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const pending = useRef<string | null>(null);
  const { set } = url;

  const flush = useCallback(() => {
    window.clearTimeout(timer.current);
    if (pending.current === null) return;
    const text = pending.current;
    pending.current = null;
    set({ q: text.trim() || null }, "replace");
    setDraft({ text, waiting: false });
  }, [set]);

  const setText = useCallback(
    (text: string) => {
      pending.current = text;
      setDraft({ text, waiting: true });
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(flush, 250);
    },
    [flush],
  );
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const usable = draft !== null && (draft.waiting || draft.text.trim() === saved);
  return { text: usable ? draft.text : saved, setText, flush };
}

/**
 * 一覧の画面で 1 回呼ぶ。戻るボタンに出す名前と、前へ・次へがたどる並びを控える。
 * list は、絞り込んでいるときだけ渡す(絞り込んでいなければ、項目のページは図鑑全体の並びを使う)。
 */
export function useListMemory(path: string, search: string, label: string, list: ListContext["items"] | null): void {
  useEffect(() => {
    // 打っている途中(URL へ写す前)は控えない
    if (location.pathname !== path || location.search.replace(/^\?/, "") !== search) return;
    setStopTitle(label);
    saveList(path, list ? { url: path + (search ? `?${search}` : ""), label, items: list } : null);
  }, [path, search, label, list]);
}

/** 検索の窓やパンくずから、条件つきの一覧へ来たときに、結果の頭を見せる(戻ってきたときは元の位置のまま) */
export function useRevealResults(search: string, targetId: string): void {
  useEffect(() => {
    const own = ownSearch !== null && ownSearch.replace(/^\?/, "") === search;
    ownSearch = null;
    if (!search || own || savedY() !== undefined) return;
    const frame = requestAnimationFrame(() =>
      document.getElementById(targetId)?.scrollIntoView({ block: "start", behavior: "instant" }),
    );
    return () => cancelAnimationFrame(frame);
  }, [search, targetId]);
}
