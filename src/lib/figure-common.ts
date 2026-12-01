import type { StateColorKey } from "./design-tokens.ts";

/**
 * 新しい図の型(plot・hash・field・arraytree。設計書 2026-12-01 §1.5)が共通で使う小さな部品。
 * ※ 相対importに拡張子(.ts)を付けているのは、Node の型除去実行(scripts/*.mjs)からも直接読めるようにするため。
 */

/** 新しい図の型の kind(Worker の要求・描画の枠で共通に使う)。 */
export type FigureKind = "plot" | "hash" | "field" | "arraytree";

/** 図の下に出す数値の読み取り(ラベル …… 値)。色に頼らず、数で状態を読めるようにする。 */
export type ReadoutLine = { label: string; value: string };

/** 凡例の1行(状態色+形の記号+意味)。種類・アルゴリズムごとに意味の言葉を変える。 */
export type LegendItem = { key: StateColorKey; label: string };

/**
 * 固定シードの擬似乱数(線形合同法。Numerical Recipes の定数 a=1664525, c=1013904223, m=2^32)。
 * 0 以上 1 未満を返す。verify は同じ式を別に書いて、同じ列になることを確かめる。
 */
export function makeLcg(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** 有効数字を保ったまま短く書く(末尾の 0 を落とす)。 */
export function fmt(value: number, digits = 4): string {
  if (!Number.isFinite(value)) return String(value);
  if (value === 0) return "0";
  const abs = Math.abs(value);
  if (abs < 1e-4 || abs >= 1e6) return value.toExponential(Math.max(0, digits - 2));
  return String(Number(value.toFixed(digits)));
}

/** 下付きの数字(x₀, x₁ …)。 */
export function sub(n: number): string {
  const digits = "₀₁₂₃₄₅₆₇₈₉";
  return String(n)
    .split("")
    .map((d) => (d === "-" ? "₋" : digits[Number(d)]))
    .join("");
}
