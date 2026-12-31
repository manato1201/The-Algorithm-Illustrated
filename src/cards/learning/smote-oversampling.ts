import { $, Plane, f, nextRand, range, sortBy, type Card, type int, type float } from "../kit.ts";

function smote(few: int, make: int, k: int, seed: int): int {
  const pts: float[][] = [], $big: number[][] = [], $new: number[][] = [];
  let s = seed;
  for (let i = 0; i < 24; i++) {
    s = nextRand(s);
    const x = 0.4 + (s / 2147483647) * 3.0;
    s = nextRand(s);
    const y = 0.4 + (s / 2147483647) * 5.0;
    if (i >= few) { const $q = $big.push([x, y]); }
    else pts.push([4.2 + x * 0.6, 1 + y * 0.7]);
  }
  for (let t = 1; t <= make; t++) {
    s = nextRand(s);
    const i = Math.floor(s / 64) % few;
    const order = range(few);
    sortBy(order, (j) => Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]));
    s = nextRand(s);
    const j = order[1 + (Math.floor(s / 64) % k)];
    s = nextRand(s);
    const w = s / 2147483647;
    const x = pts[i][0] + w * (pts[j][0] - pts[i][0]), y = pts[i][1] + w * (pts[j][1] - pts[i][1]);
    pts.push([x, y]);
    $(`点 ${i} と、近い仲間の点 ${j} を結ぶ線の ${f(w * 100, 0)}% の所に、新しい点を作る。`, Plane("データ", { box: [0, 0, 7, 6], pt: { i: $big, d: pts.slice(0, few), c: pts.slice(few) }, seg: { p: [[...pts[i], ...pts[j]]] } }), { 多い種類: $big.length, 少ない種類: pts.length });
  }
  return pts.length;
}

export const card: Card = {
  id: "smote-oversampling",
  name: "SMOTE(少ない種類を補う)",
  category: "機械学習",
  sub: "教師なし学習",
  cost: "O(増やす数 × 少ない種類の数)",
  summary: "数の少ない種類の点と、その近くの仲間を結ぶ線の上に新しい点を作り、片寄ったデータを補う。",
  about: [
    "不正な取引は全体の 0.1% もないので、「全部正常」と答えるだけで 99.9% 当たってしまう。同じ点を写して増やすと、その点だけを覚えこむ。2002 年、チャウラたちは、近い仲間との間に新しい点を作れば、少ない種類の広がりを自然に太らせられることを示した。",
  ],
  steps: [
    "少ない種類から 1 点を選ぶ",
    "同じ種類の中の、近い k 点から 1 つをくじで選ぶ",
    "2 点を結ぶ線の上のどこかに、新しい点を置く",
  ],
  traits: [
    "長所: 同じ点の写しより、境目が広がる",
    "注意: 別の種類が混じる所にも点を作ってしまう。試験用のデータには使わない",
  ],
  legend: { i: "多い種類", d: "少ない種類", c: "新しい点", p: "結んだ 2 点" },
  big: true,
  input: () => [6, 14, 3, 8],
  main: smote,
  check: (out: int) => out === 20,
};
