import { $, Plane, f, range, type Card, type float, type Pt } from "../kit.ts";

function closest(line: float[][], ask: float[][]): float[][] {
  const a = line[0], dx = line[1][0] - a[0], dy = line[1][1] - a[1], out: float[][] = [];
  for (const p of ask) {
    const raw = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
    const t = Math.max(0, Math.min(1, raw));
    out.push([a[0] + t * dx, a[1] + t * dy]);
    const $q = out[out.length - 1], $r: Pt = [a[0] + raw * dx, a[1] + raw * dy], $in = raw >= 0 && raw <= 1;
    $($in ? `t = ${f(raw)}。線分の途中に、まっすぐ下ろせる。` : `t = ${f(raw)} は${raw < 0 ? " 0 より小さい。始点" : " 1 より大きい。終点"}で止める。`, Plane("線分と点", { box: [-0.4, 0, 9.4, 7], line: { i: [line as Pt[]] }, seg: { p: [[p[0], p[1], $q[0], $q[1]]], s: $in ? [] : [[p[0], p[1], $r[0], $r[1]]] }, pt: { c: [p as Pt], d: [$q as Pt], s: $in ? [] : [$r], i: out.slice(0, -1) as Pt[] } }), { 距離: f(Math.hypot(p[0] - $q[0], p[1] - $q[1])) });
  }
  return out;
}

export const card: Card = {
  id: "nearest-point-on-segment",
  name: "線分にいちばん近い点",
  category: "計算幾何",
  sub: "凸包・多角形",
  cost: "O(1)",
  summary: "点から線分へ下ろした足を、かけ算だけで求め、線分の外に出たら端で止める。",
  about: [
    "当たり判定で、カプセルの形や壁との距離を出すとき、毎回使う計算。三角関数で角度を出す必要はなく、「線の向きに、どれだけ進んだ所か」を 0〜1 の数で表せばよい。0 より小さければ始点、1 より大きければ終点に直すだけで、場合分けが消える。",
  ],
  steps: [
    "始点から点への向きと、線分の向きの内積を取る",
    "線分の長さの 2 乗で割って t とする",
    "t を 0〜1 の間に収める",
    "始点 + t × 線分 が、いちばん近い点",
  ],
  traits: [
    "使い道: カプセルの当たり判定、折れ線への吸い付き",
    "注意: 長さ 0 の線分では、割り算ができない",
  ],
  legend: { c: "調べる点", d: "いちばん近い点", s: "収める前の足", p: "最短の線" },
  input: () => [[[2, 2], [7, 5]], [[3, 5], [5.4, 2], [1, 4], [8.4, 4], [6, 6.4], [0.8, 0.8]]],
  main: closest,
  check: (out: float[][], _line: float[][], ask: float[][]) => out.every((p, i) => range(1001).every((k) => Math.hypot(ask[i][0] - p[0], ask[i][1] - p[1]) <= Math.hypot(ask[i][0] - 2 - (5 * k) / 1000, ask[i][1] - 2 - (3 * k) / 1000) + 1e-9)),
};
