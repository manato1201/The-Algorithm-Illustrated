import { $, Plane, range, type Card, type int, type bool } from "../kit.ts";

function cross(a: int[], b: int[], c: int[]): int {
  return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}
function insideConvex(p: int[][], q: int[]): bool {
  let lo = 1, hi = p.length - 1;
  $("頂点 0 から、他の頂点へ対角線を引いて考える。", Plane("多角形と点", { poly: { i: [p] }, seg: { i: range(p.length).slice(2, -1).map((i) => [p[0][0], p[0][1], p[i][0], p[i][1]]) }, pt: { c: [q] }, text: p.map((v, i) => [v[0] + 0.2, v[1] + 0.2, i]) }));
  if (cross(p[0], p[1], q) < 0 || cross(p[0], p[hi], q) > 0) return false;
  $(`まず両端の辺 0−1 と 0−${hi} の間にあることを確かめる。`, Plane("多角形と点", { poly: { i: [p] }, seg: { c: [[p[0][0], p[0][1], p[1][0], p[1][1]], [p[0][0], p[0][1], p[hi][0], p[hi][1]]] }, pt: { c: [q] } }));
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2);
    const left = cross(p[0], p[mid], q) >= 0;
    $(`対角線 0−${mid} の${left ? "左" : "右"}にある。`, Plane("多角形と点", { poly: { i: [p], p: [[p[0], ...p.slice(left ? mid : lo, (left ? hi : mid) + 1)]] }, seg: { c: [[p[0][0], p[0][1], p[mid][0], p[mid][1]]] }, pt: { c: [q] } }));
    if (left) lo = mid;
    else hi = mid;
  }
  const inside = cross(p[lo], p[hi], q) >= 0;
  $(`最後に辺 ${lo}−${hi} と比べる。${inside ? "内側なので、中にある。" : "外側なので、外にある。"}`, Plane("多角形と点", { poly: { i: [p], p: [[p[0], p[lo], p[hi]]] }, seg: { c: [[p[lo][0], p[lo][1], p[hi][0], p[hi][1]]] }, pt: { [inside ? "d" : "s"]: [q] } }));
  return inside;
}

export const card: Card = {
  id: "point-in-convex-polygon",
  name: "凸多角形の内外判定",
  category: "計算幾何",
  sub: "凸包・多角形",
  cost: "O(log n)",
  summary: "凸な多角形なら、二分探索で点の内外をすばやく決める。",
  about: [
    "ふつうの内外判定は、辺を全部調べるので O(n) かかる。凸な形なら、1 つの頂点から見て他の頂点が角度の順に並んでいる。どの三角形の向きに点があるかを二分探索すれば、最後は 1 本の辺と比べるだけになる。",
  ],
  steps: [
    "頂点 0 から扇のように三角形へ分ける",
    "点がどの三角形の方向にあるかを、外積で二分探索する",
    "その三角形の外側の辺より内にあれば、中",
  ],
  traits: [
    "計算量: 1 つの点につき O(log n)",
    "条件: 凸で、頂点が角度の順に並んでいること",
  ],
  legend: { c: "比べた対角線", p: "残った三角形", d: "中にある", s: "外にある" },
  input: () => [[[1, 3], [4, 0], [9, 0], [12, 4], [11, 8], [6, 10], [2, 8]], [8, 5]],
  main: insideConvex,
  check: (out: bool) => out === true,
};
