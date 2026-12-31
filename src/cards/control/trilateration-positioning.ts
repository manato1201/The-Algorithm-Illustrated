import { $, Plane, f, near, type Card, type int, type float } from "../kit.ts";

function trilaterate(base: int[][], truth: int[]): float[] {
  const r: float[] = [];
  for (const b of base) {
    r.push(Math.hypot(b[0] - truth[0], b[1] - truth[1]));
    $(`基地局 ${r.length - 1} までの距離は ${f(r.at(-1)!)}。この円の上のどこかにいる。`, Plane("地図", { box: [-5, -6, 14, 14], pt: { i: base }, circ: { c: r.map((q, i) => [base[i][0], base[i][1], q]) } }));
  }
  const m: float[][] = [];
  for (let i = 1; i < 3; i++) {
    m.push([2.0 * (base[i][0] - base[0][0]), 2.0 * (base[i][1] - base[0][1]), r[0] * r[0] - r[i] * r[i] + base[i][0] * base[i][0] + base[i][1] * base[i][1] - base[0][0] * base[0][0] - base[0][1] * base[0][1]]);
    $("円の式どうしを引くと 2 乗が消えて、直線の式になる。", Plane("地図", { box: [-5, -6, 14, 14], pt: { i: base }, circ: { c: r.map((q, k) => [base[k][0], base[k][1], q]) }, line: { p: m.map(([a, b, c]) => (Math.abs(b) > 1e-9 ? [[-5, (c + 5 * a) / b], [14, (c - 14 * a) / b]] : [[c / a, -6], [c / a, 14]])) } }));
  }
  const det = m[0][0] * m[1][1] - m[0][1] * m[1][0];
  const x = (m[0][2] * m[1][1] - m[0][1] * m[1][2]) / det, y = (m[0][0] * m[1][2] - m[0][2] * m[1][0]) / det;
  $(`2 本の線の交わる所 (${f(x)}, ${f(y)}) が、いまの位置。`, Plane("地図", { box: [-5, -6, 14, 14], pt: { i: base, d: [[x, y]] }, circ: { c: r.map((q, k) => [base[k][0], base[k][1], q]) } }));
  return [x, y];
}

export const card: Card = {
  id: "trilateration-positioning",
  name: "三辺測位",
  category: "制御・ロボティクス",
  sub: "状態推定",
  cost: "O(基地局の数)",
  summary: "場所の分かっている 3 つの点からの距離を使い、円の交わる所として自分の位置を求める。",
  about: [
    "電波の届く時間を測れば、基地局までの距離が分かる。1 つなら円の上、2 つなら 2 か所、3 つあれば 1 か所に決まる。船の航法で使われたこの考えは、衛星を使う GPS になった。円の式どうしを引くと 2 乗が消え、ただの連立方程式で解けるのが面白い。",
  ],
  steps: [
    "それぞれの基地局からの距離を測る",
    "1 つ目の円の式を引いて、2 乗の項を消す",
    "残った 2 つの直線の式を解く",
  ],
  traits: [
    "実際には: 4 つ以上から測り、ずれが最も小さい所を選ぶ",
    "GPS では: 時計のずれも未知数なので、衛星が 4 つ要る",
  ],
  legend: { i: "基地局", c: "距離の円", p: "引き算でできた線", d: "求めた位置" },
  input: () => [[[0, 0], [8, 0], [2, 7]], [3, 2]],
  main: trilaterate,
  check: (out: float[]) => near(out[0], 3) && near(out[1], 2),
};
