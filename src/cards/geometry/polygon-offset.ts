import { $, Plane, f, near, range, type Card, type float, type Pt } from "../kit.ts";

function offset(pts: float[][], wide: float): float[][] {
  const n = pts.length, nx: float[] = [], ny: float[] = [], out: float[][] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    nx.push((b[1] - a[1]) / l);
    ny.push(-(b[0] - a[0]) / l);
  }
  const $arrow = range(n).map((i) => { const mx = (pts[i][0] + pts[(i + 1) % n][0]) / 2, my = (pts[i][1] + pts[(i + 1) % n][1]) / 2; return [mx, my, mx + nx[i] * wide, my + ny[i] * wide]; }), $see = (say: string, c: number) => $(say, Plane("元の形と、太らせた形", { box: [0.4, 0.2, 9.4, 7.8], poly: { i: [pts as Pt[]], ...(out.length === n ? { d: [out as Pt[]] } : {}) }, line: { d: out.length < n && out.length > 1 ? [out as Pt[]] : [] }, seg: { p: $arrow, c: c >= 0 ? [[...pts[c], ...out[c]]] : [] }, pt: { c: c >= 0 ? [out[c] as Pt] : [], i: pts as Pt[] } }), { 幅: wide });
  $see(`辺ごとに、外向きの矢印を出す。長さは太らせる幅 ${wide}。`, -1);
  for (let i = 0; i < n; i++) {
    const p = (i + n - 1) % n;
    const dot = nx[p] * nx[i] + ny[p] * ny[i], k = wide / (1 + dot);
    out.push([pts[i][0] + (nx[p] + nx[i]) * k, pts[i][1] + (ny[p] + ny[i]) * k]);
    $see(`頂点 ${i}。となりの 2 本の向きの和に ${f(k)} を掛けて動かす。どちらの辺からも、ちょうど ${wide} 離れる。`, i);
  }
  $see("動かした頂点を結ぶと、同じ幅だけ太った形になる。", -1);
  return out;
}

export const card: Card = {
  id: "polygon-offset",
  name: "多角形を太らせる(オフセット)",
  category: "計算幾何",
  sub: "凸包・多角形",
  cost: "O(頂点の数)",
  summary: "全部の辺を同じ幅だけ外へ動かし、となりどうしの線の交点を結んで、ひと回り大きな形を作る。",
  about: [
    "削る機械の刃には太さがあるので、作りたい形の線の上をそのまま通ると、刃の半分だけ余分に削ってしまう。1970 年代から、線を刃の半径だけずらす計算が必要になった。頂点をただ外へ動かすのでは辺の幅がそろわないので、辺を動かしてから交点を取る。",
  ],
  steps: [
    "辺ごとに、外向きの長さ 1 の向きを出す",
    "となりの 2 つの向きの和から、角の動かす向きを作る",
    "長さを 幅 ÷ (1 + 向きどうしの内積) にすると、幅がそろう",
    "頂点を動かして結ぶ",
  ],
  traits: [
    "とがった角: 先が長く伸びすぎるので、切り落とすか丸める",
    "へこんだ所: 幅が大きいと線が重なり、後始末が要る",
  ],
  legend: { c: "いま動かした頂点", p: "辺の外向き", d: "太らせた形", i: "元の形" },
  input: () => [[[2, 2], [7, 1.6], [7.6, 5], [5, 3.8], [3, 6]], 0.7],
  main: offset,
  check: (out: float[][], pts: float[][]) => range(5).every((i) => { const a = pts[i], b = pts[(i + 1) % 5], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return near(((out[i][0] - a[0]) * (b[1] - a[1]) - (out[i][1] - a[1]) * (b[0] - a[0])) / l, 0.7); }),
};
