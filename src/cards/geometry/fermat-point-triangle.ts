import { $, Plane, f, near, sum, type Card, type float, type Pt } from "../kit.ts";

function fermat(tri: float[][]): float[] {
  const tip: float[][] = [];
  const $see = (say: string, m: { c?: Pt[]; seg?: number[][]; way?: number[][] }) => $(say, Plane("町と作図", { box: [-3, -5, 13, 10], poly: { i: [tri as Pt[]], p: tip.map((t, i) => [t, tri[i], tri[(i + 1) % 3]] as Pt[]) }, seg: { p: m.seg ?? [], d: m.way ?? [] }, pt: { i: tri as Pt[], c: m.c ?? [] } }));
  $see("3 つの町を、最も短い道で結びたい。", {});
  for (let i = 0; i < 3; i++) {
    const a = tri[i], b = tri[(i + 1) % 3];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    // a → b を −60° 回すと、外側の頂点になる(町は左回り)
    tip.push([a[0] + dx * 0.5 + dy * Math.sqrt(3) * 0.5, a[1] + dy * 0.5 - dx * Math.sqrt(3) * 0.5]);
    $see(`町 ${i} と ${(i + 1) % 3} の辺の外側に、正三角形を描く。`, { c: [tip[i] as Pt] });
  }
  const p = tip[0], q = tri[2], r = tip[1], s = tri[0];
  const $l1 = [p[0], p[1], q[0], q[1]], $l2 = [r[0], r[1], s[0], s[1]];
  $see("正三角形の頂点と、向かいの町を線で結ぶ。", { seg: [$l1] });
  const d1x = q[0] - p[0], d1y = q[1] - p[1], d2x = s[0] - r[0], d2y = s[1] - r[1];
  const t = ((r[0] - p[0]) * d2y - (r[1] - p[1]) * d2x) / (d1x * d2y - d1y * d2x);
  const out = [p[0] + t * d1x, p[1] + t * d1y];
  $see("もう 1 本も結ぶ。交わった所が答え。", { seg: [$l1, $l2], c: [out as Pt] });
  let all = 0.0;
  for (const v of tri) all += Math.hypot(v[0] - out[0], v[1] - out[1]);
  $see(`道の長さの合計は ${f(all)}。3 本は 120° ずつで交わっている。`, { c: [out as Pt], way: tri.map((v) => [...out, ...v]) });
  return out;
}

export const card: Card = {
  id: "fermat-point-triangle",
  name: "フェルマー点(3 点を結ぶ最短の道)",
  category: "計算幾何",
  sub: "凸包・多角形",
  cost: "O(1)",
  summary: "3 つの町を最も短い道で結ぶ分かれ道の場所を、それぞれの辺の外に正三角形を描くだけで見つける。",
  about: [
    "1640 年ごろ、フェルマーがトリチェリに出した問い。答えの点からは、3 つの町がどれも 120° ずつの方向に見える。せっけんの膜がひとりでに作る形とも同じだ。どれかの角が 120° 以上なら、その町そのものが答えになる。",
  ],
  steps: [
    "辺ごとに、外側へ正三角形を描く",
    "その頂点と、向かいの町を線で結ぶ",
    "2 本の線が交わる所が答え",
    "どれかの角が 120° 以上なら、その町が答え",
  ],
  traits: [
    "確かめ方: 3 本の道が 120° ずつで交わる",
    "広げると: 町が増えると、分かれ道の置き方が難しい問題(シュタイナー木)になる",
  ],
  legend: { c: "求めた点", p: "描いた正三角形", d: "最短の道", i: "町" },
  input: () => [[[1, 1], [8, 2], [3.4, 7]]],
  main: fermat,
  check: (out: float[], tri: float[][]) => near(sum(tri.map((p) => (p[0] - out[0]) / Math.hypot(p[0] - out[0], p[1] - out[1]))), 0, 1e-6),
};
