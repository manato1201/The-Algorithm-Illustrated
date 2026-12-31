import { $, INF, Lanes, Plane, type Card, type int, type bool } from "../kit.ts";

function overlap(a: int[][], b: int[][]): bool {
  const $box: [number, number, number, number] = [-1, -1, 11, 9];
  for (let k = 0; k < a.length + b.length; k++) {
    const p = k < a.length ? a : b, i = k < a.length ? k : k - a.length;
    const u = p[i], v = p[(i + 1) % p.length];
    const nx = v[1] - u[1], ny = u[0] - v[0];
    let a0 = INF, a1 = -INF, b0 = INF, b1 = -INF;
    for (const q of a) {
      a0 = Math.min(a0, q[0] * nx + q[1] * ny);
      a1 = Math.max(a1, q[0] * nx + q[1] * ny);
    }
    for (const q of b) {
      b0 = Math.min(b0, q[0] * nx + q[1] * ny);
      b1 = Math.max(b1, q[0] * nx + q[1] * ny);
    }
    const apart = a1 < b0 || b1 < a0;
    $(`${k < a.length ? "左" : "右"}の形の辺 ${i} に垂直な向きへ影を落とす。${apart ? "影が離れているので、当たっていない。" : "影は重なっている。"}`, Plane("2 つの形", { box: $box, poly: { c: [a], p: [b] }, seg: { [apart ? "d" : "s"]: [[u[0], u[1], v[0], v[1]]] } }), Lanes("軸に落とした影", [["左の形", [[a0 - Math.min(a0, b0), a1 - Math.min(a0, b0), "", apart ? "d" : "c"]]], ["右の形", [[b0 - Math.min(a0, b0), b1 - Math.min(a0, b0), "", apart ? "d" : "p"]]]]));
    if (apart) return false;
  }
  $("どの向きにもすき間がない。2 つは当たっている。", Plane("2 つの形", { box: $box, poly: { s: [a, b] } }));
  return true;
}

export const card: Card = {
  id: "separating-axis-theorem",
  name: "分離軸定理",
  category: "計算幾何",
  sub: "凸包・多角形",
  cost: "O(n + m)",
  summary: "2 つの凸多角形の間に、すき間を作れる直線があるかを調べて、重なりを判定する。",
  about: [
    "2 つの凸な形が離れていれば、必ずその間に直線を引ける。しかも調べる向きは、どちらかの辺に垂直な向きだけでよい。その向きに影を落として、影が離れていれば当たっていない。ゲームの当たり判定で長く使われている。",
  ],
  steps: [
    "それぞれの辺に垂直な向き(軸)を順に取る",
    "両方の形を軸に投影し、影の範囲を求める",
    "影が離れる軸が 1 つでもあれば、当たっていない",
  ],
  traits: [
    "計算量: 辺の数 × 頂点の数",
    "めり込みの深さ: 影の重なりが最も小さい軸が、押し戻す向き",
    "曲がった形や 3 次元の一般の形: GJK 法が向く",
  ],
  legend: { c: "調べている軸と影", p: "もう片方の影", d: "すき間が見つかった" },
  input: () => [[[1, 1], [5, 1], [5, 4], [1, 4]], [[7, 1], [10, 4], [7, 7], [4, 5]]],
  main: overlap,
  check: (out: bool) => out === true,
};
