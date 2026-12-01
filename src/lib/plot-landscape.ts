/**
 * 局所探索 3 件(焼きなまし法・山登り法・タブーサーチ)が共有する 1 次元の多峰な地形。
 * 3 つのページを同じ地形で見比べられるよう、ここ 1 か所で定める。
 * ※ 相対importに拡張子(.ts)を付けているのは、Node の型除去実行(scripts/*.mjs)からも直接読めるようにするため。
 */

/** 地形(山が 7 つ。大域最大は x ≈ 7.45、焼きなましの開始点 x = 1.45 は小さな山)。 */
export const ANNEALING_F = (x: number): number => 1.6 * Math.sin(1.9 * x) + 1.0 * Math.sin(4.3 * x + 1) + 0.28 * x;
export const ANNEALING_RANGE: readonly [number, number] = [0, 10];
/** 3 件で共通の縦軸の範囲。 */
export const LANDSCAPE_Y: readonly [number, number] = [-2.5, 5.5];
