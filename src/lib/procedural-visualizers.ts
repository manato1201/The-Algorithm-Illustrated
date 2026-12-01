import type { StateColorKey } from "./design-tokens";
import type { SearchFrame } from "./search-visualizers";

/**
 * ゲームの手続き型生成(地形・ノイズ)の可視化。配列の棒グラフ+状態色の kind(SearchVisualizer が描画する)。
 * 棒は「地形の高さ」「ノイズの値」など。色の意味: pivot=いま計算している位置 / comparing=計算に使っている値・計算済み / settled=確定した結果
 * 乱数は固定シードのLCG(Math.randomは使わない)。
 */

type Highlight = Partial<Record<number, StateColorKey>>;

function frame(array: number[], highlight: Highlight, description: string): SearchFrame {
  return { array: [...array], highlight, description };
}

const r2 = (v: number) => Math.round(v * 100) / 100;

function lcg(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

// ===========================================================================
// ウォーリーノイズ(1次元): 棒=いちばん近い特徴点までの距離
// ===========================================================================

export const WORLEY_CELL = 8;
export const WORLEY_CELLS = 4;
export const WORLEY_SEED = 21;

export function worleyFeaturePoints(): number[] {
  const rng = lcg(WORLEY_SEED);
  return Array.from({ length: WORLEY_CELLS }, (_, c) => r2(c * WORLEY_CELL + rng() * WORLEY_CELL));
}

export function worleyNoiseSteps(): SearchFrame[] {
  const points = worleyFeaturePoints();
  const length = WORLEY_CELL * WORLEY_CELLS;
  const values = Array<number>(length).fill(0);
  const frames = [frame(values, {}, `各区画(幅${WORLEY_CELL})に特徴点を1つずつランダムに置く(位置 ${points.join(", ")})。棒は、いちばん近い特徴点までの距離`)];
  const done: Highlight = {};
  for (let x = 0; x < length; x++) {
    const cell = Math.floor(x / WORLEY_CELL);
    let nearest = -1;
    let distance = Infinity;
    for (let c = Math.max(0, cell - 1); c <= Math.min(WORLEY_CELLS - 1, cell + 1); c++) {
      const d = Math.abs(points[c] - x);
      if (d < distance) {
        distance = d;
        nearest = c;
      }
    }
    values[x] = r2(distance);
    frames.push(frame(values, { ...done, [x]: "pivot" }, `位置${x}: 自分の区画と両隣の特徴点だけを調べ、最も近い特徴点${nearest + 1}(位置${points[nearest]})までの距離は${values[x]}`));
    done[x] = distance < 1 ? "settled" : "comparing";
  }
  frames.push(frame(values, { ...done }, "完了: 特徴点の近く(距離1未満)は値が0に近い谷になり、特徴点から離れるほど山になる。細胞のような模様のもとになる"));
  return frames;
}

export const PROCEDURAL_VISUALIZERS: Record<string, () => SearchFrame[]> = {
  "worley-noise": worleyNoiseSteps,
};
