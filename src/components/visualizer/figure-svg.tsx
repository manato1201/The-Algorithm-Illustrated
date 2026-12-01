"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  shouldGlow,
  stateColors,
  type StateColorKey,
} from "@/lib/design-tokens";

/**
 * 新しい図の型(plot・hash・field・arraytree)が共通で使う SVG の部品。
 * SVG は「1 単位 = 1px」になるよう、描画領域の実際の幅を測ってから座標を決める(文字の大きさが幅で変わらない)。
 * 色は CSS 変数(状態色・文字色)で塗る。描画領域は data-surface="dark" の中なので、テーマに関わらずダークの値になる。
 */

/** 状態色の CSS 変数。待機(idle)は暗い地に沈むので、線や文字には muted を使う。 */
export function stateVar(state: StateColorKey): string {
  return `var(--state-${state})`;
}

export function inkVar(state: StateColorKey): string {
  return state === "idle" ? "var(--color-text-muted)" : stateVar(state);
}

/** 発光は shouldGlow() が許す色(確定・比較中)だけ。 */
export function glowFilter(state: StateColorKey, blur = 4): string | undefined {
  return shouldGlow(stateColors[state])
    ? `drop-shadow(0 0 ${blur}px ${stateVar(state)})`
    : undefined;
}

/** 状態ごとの印の形(色だけに頼らない。HUD の ○●▲◆■ と同じ)。 */
export function StateMark({
  x,
  y,
  state,
  r = 5,
}: {
  x: number;
  y: number;
  state: StateColorKey;
  r?: number;
}) {
  const style = {
    fill: state === "idle" ? "var(--color-bg-void)" : stateVar(state),
    stroke: inkVar(state),
    filter: glowFilter(state),
  };
  if (state === "pivot") {
    const d = r + 1.5;
    return (
      <path
        d={`M${x} ${y - d}L${x + d} ${y}L${x} ${y + d}L${x - d} ${y}Z`}
        style={style}
        strokeWidth={1}
      />
    );
  }
  if (state === "swapping") {
    const d = r + 1.5;
    return (
      <path
        d={`M${x} ${y - d}L${x + d} ${y + d * 0.8}L${x - d} ${y + d * 0.8}Z`}
        style={style}
        strokeWidth={1}
      />
    );
  }
  if (state === "settled") {
    return (
      <rect
        x={x - r}
        y={y - r}
        width={r * 2}
        height={r * 2}
        style={style}
        strokeWidth={1}
      />
    );
  }
  return (
    <circle
      cx={x}
      cy={y}
      r={state === "idle" ? r - 1 : r}
      style={style}
      strokeWidth={state === "idle" ? 1.5 : 1}
    />
  );
}

/**
 * 表・配列のマス(四角)の塗りと枠。状態のあるマスは状態色の枠+薄い塗り、空きは点線、値のあるマスは地の色。
 * ハッシュ表のスロットと、配列と木の配列の行で共通に使う。
 */
export function cellStyle(
  state: StateColorKey | undefined,
  empty: boolean,
  tintPercent: number,
): { tinted: boolean; dash: string | undefined; style: CSSProperties } {
  const tinted = !!state && state !== "idle";
  return {
    tinted,
    dash: empty && !tinted ? "3 3" : undefined,
    style: {
      stroke: tinted
        ? stateVar(state)
        : empty
          ? "var(--color-line)"
          : "var(--color-text-muted)",
      strokeWidth: tinted ? 1.75 : 1,
      fill: tinted
        ? `color-mix(in srgb, ${stateVar(state)} ${tintPercent}%, var(--color-bg-void))`
        : empty
          ? "transparent"
          : "var(--color-bg-surface-2)",
      filter: tinted ? glowFilter(state, 3) : undefined,
    },
  };
}

/**
 * マスの左上に置く、状態の形の印(色だけに頼らない)。狭いマスでも省かず、小さくして角に寄せる
 * (中央の値の文字とは重ならない)。
 */
export function CellGlyph({
  x,
  top,
  width,
  state,
}: {
  x: number;
  top: number;
  width: number;
  state: StateColorKey;
}) {
  return width >= 26 ? (
    <StateMark x={x + 7} y={top + 6.5} state={state} r={2.5} />
  ) : (
    <StateMark x={x + 5} y={top + 5} state={state} r={2} />
  );
}

/** 矢印の先(状態ごとに色を変えるため、状態の数だけ定義する)。id は図ごとに接頭辞を変える。 */
export function ArrowDefs({ prefix }: { prefix: string }) {
  const states: StateColorKey[] = [
    "idle",
    "comparing",
    "swapping",
    "pivot",
    "settled",
  ];
  return (
    <defs>
      {states.map((state) => (
        <marker
          key={state}
          id={`${prefix}-${state}`}
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M0 0L10 5L0 10Z" style={{ fill: inkVar(state) }} />
        </marker>
      ))}
    </defs>
  );
}

/** 等幅の文字の幅の目安(全角は 1em、半角は 0.6em)。重なり判定と枠の大きさに使う。 */
export function textWidth(text: string, size: number): number {
  let w = 0;
  for (const ch of text) w += ch.charCodeAt(0) > 0x2000 ? size : size * 0.6;
  return w;
}

export type Box = { l: number; r: number; t: number; b: number };

export function overlaps(a: Box, list: readonly Box[]): boolean {
  return list.some((o) => a.l < o.r && o.l < a.r && a.t < o.b && o.t < a.b);
}

/**
 * 描画領域の幅と、縦の上限(詳細ページの左ペインが 1 画面に収まる高さ。--stage-max)を測る。
 * 幅の変化(画面の回転・ペインの幅)にも追従する。setState は ResizeObserver のコールバックの中でだけ呼ぶ。
 */
export function useStageSize(fallbackWidth = 640) {
  const ref = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({
    width: fallbackWidth,
    maxHeight: 560,
    measured: false,
  });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      const width = Math.floor(el.clientWidth);
      if (width < 120) return; // まだレイアウトされていない(非表示のタブなど)
      const maxHeight = Math.floor(probeRef.current?.clientHeight ?? 560);
      setSize((prev) =>
        prev.width === width && prev.maxHeight === maxHeight && prev.measured
          ? prev
          : { width, maxHeight, measured: true },
      );
    });
    observer.observe(el);
    if (probeRef.current) observer.observe(probeRef.current);
    return () => observer.disconnect();
  }, []);
  return { ref, probeRef, ...size };
}

/** 目盛りのきりのよい値(1・2・5 × 10^k)。 */
export function niceTicks(min: number, max: number, target = 5): number[] {
  const span = max - min;
  if (!(span > 0)) return [min];
  const raw = span / target;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step =
    [1, 2, 5, 10].map((m) => m * mag).find((s) => span / s <= target + 0.5) ??
    10 * mag;
  const ticks: number[] = [];
  for (let v = Math.ceil(min / step - 1e-9) * step; v <= max + 1e-9; v += step)
    ticks.push(Math.abs(v) < step * 1e-9 ? 0 : Number(v.toPrecision(10)));
  return ticks;
}

export function tickText(v: number): string {
  if (v === 0) return "0";
  const abs = Math.abs(v);
  if (abs >= 1e4 || abs < 1e-3) return v.toExponential(0).replace("e+", "e");
  return String(Number(v.toPrecision(4)));
}
