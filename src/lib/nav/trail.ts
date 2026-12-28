/**
 * 通ってきた画面の控え(3 つの図鑑で同じファイル)。
 * ブラウザの履歴 1 つごとに、題名と読んでいた位置を同じタブの間だけ覚える。
 * 「どこへ戻るか」をボタンに書くことと、戻ったときに元の位置へ戻すことに使う。
 * 履歴の番号は Navigation API から取る。無いブラウザでは、戻るボタンを出さず、位置はブラウザに任せる。
 */
type Entry = { key: string; index: number; url: string | null };
type NavigationLike = EventTarget & { currentEntry: Entry | null; entries(): Entry[] };
type Stop = { title?: string; y?: number };

const STOPS_KEY = "nav.stops";
const LIST_KEY = "nav.list:";

export function getNavigation(): NavigationLike | null {
  if (typeof window === "undefined") return null;
  return (window as unknown as { navigation?: NavigationLike }).navigation ?? null;
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown): void {
  try {
    if (value === null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 保存できなくても、そのページの中では動く
  }
}

let stops: Record<string, Stop> | null = null;
const allStops = (): Record<string, Stop> => (stops ??= read<Record<string, Stop>>(STOPS_KEY, {}));

/** もう履歴に無い画面を捨ててから保存する */
export function saveStops(): void {
  const nav = getNavigation();
  if (!nav) return;
  const alive = new Set(nav.entries().map((e) => e.key));
  stops = Object.fromEntries(Object.entries(allStops()).filter(([key]) => alive.has(key)));
  write(STOPS_KEY, stops);
}

/* ---- 変化の知らせ(useSyncExternalStore 用) ---- */
let version = 0;
const listeners = new Set<() => void>();
const changed = () => {
  version++;
  listeners.forEach((f) => f());
};
export const subscribeTrail = (f: () => void): (() => void) => {
  listeners.add(f);
  return () => listeners.delete(f);
};
export const trailVersion = (): number => version;

/* ---- 今の画面 ---- */
export function setStopTitle(title: string): void {
  const key = getNavigation()?.currentEntry?.key;
  if (!key || !title) return;
  const all = allStops();
  if (all[key]?.title === title) return;
  all[key] = { ...all[key], title };
  changed();
}
export function setStopY(key: string, y: number): void {
  const all = allStops();
  all[key] = { ...all[key], y };
}
/** 前に居た画面なら、読んでいた位置。初めての画面は undefined */
export function savedY(): number | undefined {
  const key = getNavigation()?.currentEntry?.key;
  return key ? allStops()[key]?.y : undefined;
}

/* ---- 前の画面 ---- */
const pathOf = (e: Entry): string | null => (e.url ? new URL(e.url).pathname : null);

export function previousTitle(): string | null {
  const nav = getNavigation();
  const now = nav?.currentEntry;
  if (!nav || !now || now.index < 1) return null;
  const before = nav.entries()[now.index - 1];
  return (before && allStops()[before.key]?.title) || null;
}

/** 一番近い、前に開いていた一覧。戻る数(steps)と、そのときの URL */
export function nearestList(path: string): { steps: number; url: string } | null {
  const nav = getNavigation();
  const now = nav?.currentEntry;
  if (!nav || !now) return null;
  const entries = nav.entries();
  for (let i = now.index - 1; i >= 0; i--) {
    const e = entries[i];
    if (e.url && pathOf(e) === path) return { steps: now.index - i, url: path + new URL(e.url).search };
  }
  return null;
}

/* ---- 絞り込んだ一覧の並び(前へ・次へが、この並びをたどる) ---- */
export type ListContext = { url: string; label: string; items: [id: string, name: string][] };

export function saveList(path: string, list: ListContext | null): void {
  write(LIST_KEY + path, list);
  changed();
}

/** この項目を、絞り込んだ一覧から開いたのなら、その一覧 */
export function listContextFor(path: string, id: string): (ListContext & { index: number }) | null {
  const list = read<ListContext | null>(LIST_KEY + path, null);
  if (!list || !Array.isArray(list.items) || nearestList(path)?.url !== list.url) return null;
  const index = list.items.findIndex(([x]) => x === id);
  return index < 0 ? null : { ...list, index };
}
