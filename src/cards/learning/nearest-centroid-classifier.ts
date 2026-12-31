import { $, Cells, Plane, eq, f, sum, type Card, type int, type float, type Pt } from "../kit.ts";

function centroid(a: float[][], b: float[][], asks: float[][]): int[] {
  const out: int[] = [], ca = [0.0, 0.0], cb = [0.0, 0.0];
  for (const p of a) {
    ca[0] += p[0] / a.length;
    ca[1] += p[1] / a.length;
  }
  for (const p of b) {
    cb[0] += p[0] / b.length;
    cb[1] += p[1] / b.length;
  }
  const $see = (say: string, c: Pt[], seg: number[][]) => $(say, Plane("点と重心", { box: [0, 0, 8, 7.5], seg: { i: seg }, pt: { p: [...a, ...asks.filter((_, k) => out[k] === 0 && k < out.length - c.length)] as Pt[], s: [...b, ...asks.filter((_, k) => out[k] === 1 && k < out.length - c.length)] as Pt[], d: [ca as Pt, cb as Pt], c } }), Cells("決めた種類", asks.map((_, k) => (k < out.length ? "AB"[out[k]] : "")), { c: out.length - 1 }));
  $see(`A の重心は (${f(ca[0])}, ${f(ca[1])})、B の重心は (${f(cb[0])}, ${f(cb[1])})。`, [], []);
  for (const q of asks) {
    const da = Math.hypot(q[0] - ca[0], q[1] - ca[1]), db = Math.hypot(q[0] - cb[0], q[1] - cb[1]);
    out.push(da < db ? 0 : 1);
    $see(`A まで ${f(da)}、B まで ${f(db)}。${da < db ? "A" : "B"} に分ける。`, [q as Pt], [[...q, ...(da < db ? ca : cb)]]);
  }
  return out;
}

export const card: Card = {
  id: "nearest-centroid-classifier",
  name: "重心に近い方へ分ける",
  category: "機械学習",
  sub: "教師あり学習",
  cost: "学習 O(データ)、判定 O(種類)",
  summary: "種類ごとに点の重心を 1 つだけ覚え、新しい点を、いちばん近い重心の種類に分ける。",
  about: [
    "近い点を探す k 近傍法は、データを全部覚えておかなければならない。種類ごとに重心 1 つで代表させれば、覚える物も計算もわずかで済む。文書の分け方では 1970 年ごろのロッキオの方法として知られ、いまも、少ない例から新しい種類を覚えさせる方法の土台になっている。",
  ],
  steps: [
    "種類ごとに、点の平均(重心)を求める",
    "新しい点から、それぞれの重心までの距離を測る",
    "いちばん近い重心の種類にする",
  ],
  traits: [
    "境目: 重心どうしの垂直二等分線になる",
    "苦手: 三日月形のような、固まりでない種類",
  ],
  legend: { c: "新しい点", p: "種類 A", s: "種類 B", d: "重心", i: "近い重心への線" },
  input: () => [[[1, 1], [2, 2.4], [1.4, 3.2], [2.8, 1.4]], [[6, 5], [7.2, 6.2], [5.6, 6.8], [7.4, 4.6]], [[3, 3], [5, 4.6], [6.4, 3], [2.4, 5.4], [4, 4.4]]],
  main: centroid,
  check: (out: int[], a: float[][], b: float[][], asks: float[][]) => eq(out, asks.map((q) => { const m = (g: number[][]) => [sum(g.map((p) => p[0])) / 4, sum(g.map((p) => p[1])) / 4], d = (c: number[]) => Math.hypot(q[0] - c[0], q[1] - c[1]); return d(m(a)) < d(m(b)) ? 0 : 1; })),
};
