import type { StateColorKey } from "./design-tokens.ts";
import type { LegendItem, ReadoutLine } from "./figure-common.ts";

/**
 * ハッシュ表・ビット列の型(kind = "hash")。
 * 右に表の行(「表 1 / 表 2」や「ハッシュ関数 i」)を並べ、左にキーの一覧を置く。
 * いま扱っているキーから、ハッシュ値が指すマスへ矢印を引く。マスは空き・使用中・衝突・追い出し・
 * 探索距離・カウンタ・ビット(0/1)を、状態色+マスの下の短い文字で示す(色だけに頼らない)。
 */
export type HashSlot = {
  /** マスの中身(キー・ビット・カウンタ)。null は空き。 */
  value: string | number | null;
  state: StateColorKey;
  /** マスの下に出す短い注記(「既に1」「d=2」「×」など)。 */
  note?: string;
};

export type HashRow = { id: string; label: string; slots: HashSlot[] };

export type HashTarget = { row: string; index: number; state: StateColorKey };

export type HashKey = {
  id: string;
  /** 表示するキー。 */
  key: string;
  state: StateColorKey;
  /** キーの下に出す短い文字(ハッシュ値の一覧・「追い出し」など)。 */
  note?: string;
  /** このキーから矢印を引くマス(いま扱っているキーだけが持つ)。 */
  targets?: HashTarget[];
};

/** 追い出しの連鎖など、マスからマスへの矢印(順番どおり)。 */
export type HashLink = {
  from: { row: string; index: number };
  to: { row: string; index: number };
  state: StateColorKey;
  label?: string;
};

export type HashFrame = {
  description: string;
  rows: HashRow[];
  keys: HashKey[];
  links: HashLink[];
  readout: ReadoutLine[];
};

export type HashMeta = {
  chips: string[];
  /** キーの一覧の見出し。 */
  keysTitle: string;
  legend: LegendItem[];
};

/** FNV-1a(32 ビット)。basis を変えると別のハッシュ関数になる。 */
export function fnv1a(text: string, basis = 0x811c9dc5): number {
  let h = basis >>> 0;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/** 32 ビットの混ぜ関数(MurmurHash3 の最後の混ぜ)。FNV-1a は上位ビットの散らばりが弱いので、上位ビットを使う図では通す。 */
export function fmix32(value: number): number {
  let h = value >>> 0;
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}

/** 値(32 ビットの符号なし整数)の上位 count ビットを、左から 0/1 の配列にする。 */
export function topBits(value: number, count: number): number[] {
  return Array.from({ length: count }, (_, i) => (value >>> (31 - i)) & 1);
}
