import type { StateColorKey } from "./design-tokens.ts";
import type { LegendItem, ReadoutLine } from "./figure-common.ts";

/**
 * 配列と暗黙の木の型(kind = "arraytree")。下に配列(添字+値)を置き、上に配列の添字が決める木を描く。
 * - heap: 二分ヒープ。添字 i の子は 2i+1・2i+2(0 始まり)。
 * - fenwick: Fenwick 木(BIT)。添字 i(1 始まり)は区間 (i − lowbit(i), i] を受け持つ。受け持ちを帯で描く。
 * 比べる・入れ替える(上へ/下へ)・更新や問い合わせで辿る添字を、状態色+形+矢印で示す。
 */
export type ArrayTreeEdge = {
  parent: number;
  child: number;
  state: StateColorKey;
};

/** 配列の下に添えて出す行(元のデータ・取り出した順など)。 */
export type ArrayTreeRow = {
  id: string;
  label: string;
  values: (number | string | null)[];
  states?: Partial<Record<number, StateColorKey>>;
};

export type ArrayTreeFrame = {
  description: string;
  /** 配列の値(添字 0 の位置に先頭の要素。fenwick では T[1] が位置 0)。null は空き。 */
  values: (number | null)[];
  states: Partial<Record<number, StateColorKey>>;
  /** heap: 木に入っている要素の数(これより後ろは空き)。 */
  heapSize?: number;
  edges: ArrayTreeEdge[];
  /** 辿った添字の順(位置。矢印でつなぐ)。 */
  path: number[];
  rows: ArrayTreeRow[];
  readout: ReadoutLine[];
};

export type ArrayTreeMeta = {
  chips: string[];
  layout: "heap" | "fenwick";
  /** 配列の見出しと、添字の書き始め(0 か 1)。 */
  arrayLabel: string;
  indexBase: 0 | 1;
  legend: LegendItem[];
};

export const lowbit = (i: number): number => i & -i;
