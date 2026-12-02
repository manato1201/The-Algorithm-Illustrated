import type { StateColorKey } from "./design-tokens.ts";
import type { LegendItem, ReadoutLine } from "./figure-common.ts";

/**
 * 画像のマスの型(kind = "field")。連続値の 2 次元の格子を濃淡のマスで描き(値の範囲はアルゴリズムごとに固定)、
 * マスが十分大きければ数値も書く(色だけに頼らない)。上に重ね描き: 勾配などの矢印・特徴点・選ばれたマスの枠・線。
 * 座標はマスの単位(x = 列、y = 行。左上が (0, 0)、マス (r, c) は x∈[c, c+1]・y∈[r, r+1])。
 */
export type FieldOutline = { r: number; c: number; state: StateColorKey };

export type FieldArrow = {
  x: number;
  y: number;
  dx: number;
  dy: number;
  state: StateColorKey;
  label?: string;
};

export type FieldPoint = {
  x: number;
  y: number;
  state: StateColorKey;
  label?: string;
};

export type FieldLine = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  state: StateColorKey;
  dashed?: boolean;
  label?: string;
};

export type FieldFrame = {
  description: string;
  /** values[r][c]。null はまだ計算していないマス。 */
  values: (number | null)[][];
  outlines: FieldOutline[];
  arrows: FieldArrow[];
  points: FieldPoint[];
  lines: FieldLine[];
  /** マスの左下に出す 1 文字(Z バッファで、そのマスに残った面の名前など)。null は何も出さない。 */
  tags?: (string | null)[][];
  /** 格子の下に、列ごとに出す短い文字(誤差項など)。 */
  columnNotes?: (string | null)[];
  readout: ReadoutLine[];
};

export type FieldMeta = {
  chips: string[];
  /** 濃淡の範囲(固定)。min が暗く、max が明るい(reverse なら逆)。 */
  range: { min: number; max: number; label: string; reverse?: boolean };
  /** マスに書く数値の小数の桁数。 */
  decimals: number;
  /** 列・行の目盛り(省略時は番号)。 */
  xLabels?: string[];
  yLabels?: string[];
  axisLabel?: { x: string; y: string };
  columnNotesLabel?: string;
  /** frame.tags の意味(凡例の下に出す)。 */
  tagsLabel?: string;
  /** true なら、書いたマスの値が後のフレームで更新される(Z バッファの深度)。false(既定)は 1 度書いたマスを変えない。 */
  overwrites?: boolean;
  legend: LegendItem[];
};

export function fieldFrame(
  partial: Partial<FieldFrame> & {
    description: string;
    values: (number | null)[][];
  },
): FieldFrame {
  return {
    outlines: [],
    arrows: [],
    points: [],
    lines: [],
    readout: [],
    ...partial,
  };
}

/**
 * 濃淡の段(暗い → 明るい)。サイトの琥珀色の明るさだけを段階的に変えた、明度が単調に増える並び
 * (色相で値を表さないので、色覚の違いがあっても順序が読める)。状態色とは別の色にして、状態の意味と混ぜない。
 * 描画領域は常にダークなので、ここは固定の値でよい。
 */
export const FIELD_RAMP = ["#14161d", "#2b2219", "#4a3218", "#734817", "#a3621a", "#d4821f", "#ffa733", "#ffd59a"] as const;

/** t∈[0,1] の濃淡の色(段の間は sRGB で線形補間)。 */
export function rampColor(t: number): string {
  const x = Math.min(1, Math.max(0, t)) * (FIELD_RAMP.length - 1);
  const i = Math.min(FIELD_RAMP.length - 2, Math.floor(x));
  const f = x - i;
  const a = FIELD_RAMP[i];
  const b = FIELD_RAMP[i + 1];
  const ch = (hex: string, k: number) => parseInt(hex.slice(1 + k * 2, 3 + k * 2), 16);
  const mix = [0, 1, 2].map((k) => Math.round(ch(a, k) + (ch(b, k) - ch(a, k)) * f));
  return `#${mix.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

/** 値を、固定の範囲で 0..1 に直す(reverse なら逆向き)。 */
export function rampT(value: number, range: FieldMeta["range"]): number {
  const t = (value - range.min) / (range.max - range.min);
  return range.reverse ? 1 - t : t;
}
