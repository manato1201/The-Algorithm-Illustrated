import { $, Bars, Plane, f, near, type Card, type int, type float } from "../kit.ts";

function area2(a: int[], b: int[], c: int[]): int {
  return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}
function blend(t: int[][], val: int[], asks: int[][]): float[] {
  const all = area2(t[0], t[1], t[2]), out: float[] = [];
  const $lab = t.map((q, i) => [q[0] + 0.3, q[1] + 0.3, val[i]] as [number, number, number]);
  $("頂点ごとに値がある。中の点の値を決めたい。", Plane("三角形", { box: [0, 0, 11, 10], poly: { i: [t] }, pt: { p: t }, text: $lab }));
  for (const q of asks) {
    const a = area2(t[1], t[2], q) / all, b = area2(t[2], t[0], q) / all, c = area2(t[0], t[1], q) / all;
    const inside = a >= 0 && b >= 0 && c >= 0;
    out.push(inside ? a * val[0] + b * val[1] + c * val[2] : -1.0);
    $(inside ? `割合は ${f(a, 2)}・${f(b, 2)}・${f(c, 2)}。混ぜると ${f(out.at(-1)!, 1)}。` : `割合に負の数がある(${f(a, 2)}・${f(b, 2)}・${f(c, 2)})ので、外にある。`, Plane("三角形", { box: [0, 0, 11, 10], poly: { i: [t], ...(inside ? { c: [[t[1], t[2], q]] } : {}) }, seg: { i: t.map((v) => [...v, ...q] as [number, number, number, number]) }, pt: { p: t, [inside ? "d" : "s"]: [q] }, text: $lab }), Bars("混ぜる割合(%)", [a, b, c].map((v) => Math.round(v * 100))));
  }
  return out;
}

export const card: Card = {
  id: "barycentric-coordinates",
  name: "重心座標",
  category: "計算幾何",
  sub: "三角形分割・分割図",
  cost: "O(1)",
  summary: "三角形の中の点を、3 つの頂点の「混ぜる割合」で表す。",
  about: [
    "三角形の角ごとに色や値があるとき、中の点の色はどう決めるか。点が作る 3 つの小さな三角形の面積の割合を、向かいの頂点の重みにすると、頂点ではその値に、辺の上では 2 つの値の間になめらかにつながる。1827 年にメビウスが考え、いまは 3D の描画で毎秒何億回も使われている。",
  ],
  steps: [
    "点と 2 頂点で作る小さな三角形の面積を 3 つ求める",
    "全体の面積で割ると、合計が 1 の割合になる",
    "3 つとも 0 以上なら中にある。割合で頂点の値を混ぜる",
  ],
  traits: [
    "計算量: 外積 3 回",
    "使いどころ: 色や模様の混ぜ方、点の内外判定",
  ],
  legend: { c: "調べている点", p: "頂点", d: "中の点", s: "外の点" },
  input: () => [[[1, 1], [9, 2], [4, 8]], [10, 50, 90], [[4, 4], [7, 3], [8, 7], [4, 7], [2, 2]]],
  main: blend,
  check: (out: float[], t: int[][], val: int[], asks: int[][]) => out.length === 5 && near(out[2], -1) && out.every((v, i) => { if (i === 2) return true; const [a, b, c] = t, g = asks[i], D = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), u = ((g[0] - a[0]) * (c[1] - a[1]) - (g[1] - a[1]) * (c[0] - a[0])) / D, w = ((b[0] - a[0]) * (g[1] - a[1]) - (b[1] - a[1]) * (g[0] - a[0])) / D; return near(v, val[0] + u * (val[1] - val[0]) + w * (val[2] - val[0])); }),
};
