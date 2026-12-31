import { $, Plane, nextRand, type Card, type int, type float } from "../kit.ts";

function lvq(n: int, rounds: int, seed: int): int {
  const pts: float[][] = [], mark = [[2.6, 2.4], [3.4, 2.6], [2.8, 3.6], [3.6, 3.8]];
  const kind = [0, 1, 0, 1], home = [[1.0, 1.2], [5.0, 1.4], [1.2, 5.0], [4.8, 5.0]];
  let s = seed, right = 0;
  for (let i = 0; i < n; i++) {
    s = nextRand(s);
    const x = home[i % 4][0] + (s / 2147483647) * 1.6 - 0.8;
    s = nextRand(s);
    pts.push([x, home[i % 4][1] + (s / 2147483647) * 1.6 - 0.8]);
  }
  const $see = (say: string, i: number, k: number, o: number[]) => $(say, Plane("点と見本", { box: [0, 0, 6, 6.2], pt: { d: pts.filter((_, j) => kind[j % 4] === 0), s: pts.filter((_, j) => kind[j % 4] === 1), c: i < 0 ? [] : [pts[i]] }, circ: { p: mark.map((m) => [m[0], m[1], 0.22]) }, text: mark.map((m, j) => [m[0] - 0.12, m[1] - 0.05, "AB"[kind[j]]]), seg: { p: k < 0 ? [] : [[...o, ...mark[k]]] } }));
  for (let t = 0; t < rounds * n; t++) {
    const i = t % n, rate = 0.35 * (1 - t / (rounds * n));
    let k = 0;
    for (let j = 1; j < 4; j++) {
      if (Math.hypot(pts[i][0] - mark[j][0], pts[i][1] - mark[j][1]) < Math.hypot(pts[i][0] - mark[k][0], pts[i][1] - mark[k][1])) k = j;
    }
    const go = kind[k] === kind[i % 4] ? rate : -rate, $o = [...mark[k]];
    for (let d = 0; d < 2; d++) mark[k][d] += go * (pts[i][d] - mark[k][d]);
    if (t < 6 || t % 7 === 0) $see(`いちばん近い見本は ${"AB"[kind[k]]}。点は ${"AB"[kind[i % 4]]} なので、${go > 0 ? "近づける" : "遠ざける"}。`, i, k, $o);
  }
  for (let i = 0; i < n; i++) {
    let k = 0;
    for (let j = 1; j < 4; j++) {
      if (Math.hypot(pts[i][0] - mark[j][0], pts[i][1] - mark[j][1]) < Math.hypot(pts[i][0] - mark[k][0], pts[i][1] - mark[k][1])) k = j;
    }
    if (kind[k] === kind[i % 4]) right++;
  }
  $see(`${n} 個のうち ${right} 個を、4 つの見本だけで見分けられた。`, -1, -1, []);
  return right;
}

export const card: Card = {
  id: "learning-vector-quantization",
  name: "学習ベクトル量子化(LVQ)",
  category: "機械学習",
  sub: "教師あり学習",
  cost: "1 件が O(見本の数)",
  summary: "それぞれの種類の「見本」を何個か置き、正しければ近づけ、間違えれば遠ざけて、見本だけで見分ける。",
  about: [
    "k 近傍法は、全部のデータを覚えておくので重い。1980 年代、コホネンは、自分の自己組織化マップをもとに、少しの見本だけを動かして覚える方法を考えた。残った見本をそのまま眺められるので、なぜその答えになったかを人が確かめやすい。",
  ],
  steps: [
    "いちばん近い見本を探す",
    "同じ種類なら点の方へ、違う種類なら反対へ動かす",
    "動かす量を、だんだん小さくする",
  ],
  traits: [
    "長所: 覚えるのは見本だけ。答えの理由も分かりやすい",
    "弱点: 初めの見本の置き方で、結果が変わる",
  ],
  legend: { d: "種類 A", s: "種類 B", c: "いまの点", p: "見本" },
  big: true,
  input: () => [20, 4, 7],
  main: lvq,
  check: (out: int) => out === 20,
};
