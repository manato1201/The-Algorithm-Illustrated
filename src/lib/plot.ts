import type { StateColorKey } from "./design-tokens.ts";
import type { LegendItem, ReadoutLine } from "./figure-common.ts";

/**
 * 関数のグラフの型(kind = "plot")。連続した実数の x 軸の上に、曲線・点・線分(接線・割線)・区間の帯・
 * 面積の塗り・縦の目印を描く。下に、反復ごとの推移(誤差・スコア・温度など)のパネルを何枚か並べられる。
 * 軸の範囲はアルゴリズムごとに固定(PlotMeta)で、フレームの間で目盛りが動かない。
 */
export type PlotXY = readonly [number, number];

/**
 * 標本点(実数の x)をつないだ曲線。faint は参照用に薄く描く。
 * state を付けると状態色の線で描く(近似解の折れ線・腕ごとの分布など)。色だけに頼らないよう、
 * 区別が要る曲線には labelAt(ラベルを置く x)を付けて、曲線の上に名前を書く。
 */
export type PlotCurve = {
  id: string;
  label?: string;
  points: PlotXY[];
  tone?: "main" | "faint";
  state?: StateColorKey;
  labelAt?: number;
};

export type PlotPoint = {
  id: string;
  x: number;
  y: number;
  state: StateColorKey;
  label?: string;
};

/** 線分。extend なら両方向へ伸ばし、表示範囲で切る(接線・割線)。 */
export type PlotSegment = {
  id: string;
  from: PlotXY;
  to: PlotXY;
  state: StateColorKey;
  extend?: boolean;
  dashed?: boolean;
  label?: string;
};

/** x の区間 [x0, x1] の帯(縦いっぱい)。 */
export type PlotBand = {
  id: string;
  x0: number;
  x1: number;
  state: StateColorKey;
  label?: string;
};

/** 折れ線と y=0 の間の面積(積分の近似など)。 */
export type PlotArea = {
  id: string;
  points: PlotXY[];
  state: StateColorKey;
  label?: string;
};

/** x ごとの下端・上端で囲む帯(信頼区間など)。points は x の昇順。 */
export type PlotRibbon = {
  id: string;
  points: (readonly [number, number, number])[];
  state: StateColorKey;
  label?: string;
};

/** ラベル付きの縦の目印。 */
export type PlotMarker = {
  id: string;
  x: number;
  state: StateColorKey;
  label: string;
};

/** 推移のパネルの1系列。値は反復の番号ごと(まだ無い所は null)。 */
export type PlotSeries = {
  id: string;
  label: string;
  values: (number | null)[];
  state: StateColorKey;
};

export type PlotPanelFrame = {
  id: string;
  series: PlotSeries[];
  /** いまの反復の番号(印を付ける位置)。 */ current: number;
};

export type PlotFrame = {
  description: string;
  curves: PlotCurve[];
  points: PlotPoint[];
  segments: PlotSegment[];
  bands: PlotBand[];
  areas: PlotArea[];
  ribbons: PlotRibbon[];
  markers: PlotMarker[];
  panels: PlotPanelFrame[];
  readout: ReadoutLine[];
};

export type PlotAxis = {
  min: number;
  max: number;
  label: string;
  scale?: "linear" | "log";
};

export type PlotPanelMeta = {
  id: string;
  title: string;
  /** 横軸(反復の番号 0..count−1)。 */
  count: number;
  xLabel: string;
  y: PlotAxis;
};

export type PlotMeta = {
  chips: string[];
  x: PlotAxis;
  y: PlotAxis;
  panels: PlotPanelMeta[];
  legend: LegendItem[];
};

/** 関数を [min, max] で n 区間に分けて標本化する(曲線の折れ線用)。 */
export function sampleCurve(
  f: (x: number) => number,
  min: number,
  max: number,
  n = 160,
): PlotXY[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = min + ((max - min) * i) / n;
    return [x, f(x)] as const;
  });
}

/** 空のフレームの部品(必要な所だけ上書きして使う)。 */
export function plotFrame(
  partial: Partial<PlotFrame> & { description: string },
): PlotFrame {
  return {
    curves: [],
    points: [],
    segments: [],
    bands: [],
    areas: [],
    ribbons: [],
    markers: [],
    panels: [],
    readout: [],
    ...partial,
  };
}
