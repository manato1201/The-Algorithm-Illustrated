import { $, Plane, pairs, sortBy, type Card, type int } from "../kit.ts";

function simplePolygon(pts: int[][]): int[][] {
  sortBy(pts, (p) => p[1] * 1000 + p[0]);
  const base = pts[0];
  $(`いちばん下の点 (${base[0]}, ${base[1]}) を基準にする。`, Plane("点", { pt: { p: [base], i: pts.slice(1) } }));
  // 挿入ソート。外積が負なら、相手の方が角度が小さい
  for (let i = 2; i < pts.length; i++) {
    for (let j = i; j > 1; j--) {
      const a = pts[j - 1], b = pts[j];
      if ((a[0] - base[0]) * (b[1] - base[1]) - (a[1] - base[1]) * (b[0] - base[0]) >= 0) break;
      [pts[j - 1], pts[j]] = [pts[j], pts[j - 1]];
    }
  }
  for (let $i = 1; $i < pts.length; $i++) $(`角度が ${$i} 番目に小さい点へつなぐ。`, Plane("点", { line: { c: [pts.slice(0, $i + 1)] }, seg: { i: [[base[0], base[1], pts[$i][0], pts[$i][1]]] }, pt: { p: [base], c: [pts[$i]], i: pts.slice(1).filter((q) => q !== pts[$i]) } }));
  $("最初の点に戻って、交わらない多角形ができた。", Plane("点", { poly: { d: [pts] }, pt: { p: [base] } }));
  return pts;
}

export const card: Card = {
  id: "simple-polygon-from-points",
  name: "点から多角形を作る",
  category: "計算幾何",
  sub: "凸包・多角形",
  cost: "O(n log n)",
  summary: "ばらばらの点を、自分と交わらない 1 つの多角形につなぐ。",
  about: [
    "点を適当な順につなぐと、線が交わってしまう。いちばん下の点から見た角度の順に並べてつなげば、辺は扇のように広がるだけなので、決して交わらない。グラハムスキャンの最初の準備と同じ。",
  ],
  steps: [
    "いちばん下(同じなら左)の点を選ぶ",
    "その点から見た角度の順に、ほかの点を並べる",
    "順につないで、最初の点に戻る",
  ],
  traits: [
    "計算量: 並べ替えの O(n log n)",
    "角度を求めなくてよい: 外積の符号で前後が分かる",
    "別の形: 交わらない多角形は 1 つとは限らない",
  ],
  legend: { p: "基準の点", c: "つないだ点", d: "できた多角形" },
  input: () => [[[2, 7], [5, 1], [8, 6], [3, 4], [7, 2], [6, 8], [4, 6], [9, 4]]],
  main: simplePolygon,
  check: (out: int[][]) => out.length === 8 && (() => { const c = (a: number[], b: number[], d: number[]) => Math.sign((b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0])); return pairs(8).every(([i, j]) => { const a = out[i], b = out[(i + 1) % 8], p = out[j], q = out[(j + 1) % 8]; return (i + 1) % 8 === j || (j + 1) % 8 === i || !(c(a, b, p) * c(a, b, q) < 0 && c(p, q, a) * c(p, q, b) < 0); }); })(),
};
