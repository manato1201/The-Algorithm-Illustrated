import { $, Plane, fill, nextRand, type Card, type int, type float } from "../kit.ts";

function selfTraining(n: int, seed: int): int {
  const pts: float[][] = [], label = fill(n, -1);
  let s = seed, right = 0;
  for (let i = 0; i < n; i++) {
    // 2 つの三日月が、かみ合った形
    const a = (Math.floor(i / 2) / (n / 2 - 1)) * Math.PI;
    s = nextRand(s);
    const j = (s / 2147483647 - 0.5) * 0.16;
    if (i % 2 === 0) pts.push([Math.cos(a) + j, Math.sin(a) - j]);
    else pts.push([1 - Math.cos(a) - j, 0.4 - Math.sin(a) + j]);
  }
  label[0] = 0;
  label[1] = 1;
  const $see = (say: string, c: number[]) => $(say, Plane("点", { box: [-1.4, -1, 2.4, 1.4], pt: { i: pts.filter((_, i) => label[i] < 0), d: pts.filter((_, i) => label[i] === 0 && !c.includes(i)), s: pts.filter((_, i) => label[i] === 1 && !c.includes(i)), c: c.map((i) => pts[i]) } }), { 正解のある点: label.filter((v) => v >= 0).length });
  $see("正解が分かっているのは、端の 2 点だけ。", [0, 1]);
  for (let t = 0; t < n - 2; t++) {
    let best: float = 1e9, a = -1, b = -1;
    for (let i = 0; i < n; i++) {
      if (label[i] >= 0) continue;
      for (let j = 0; j < n; j++) {
        if (label[j] < 0) continue;
        const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
        if (d < best) {
          best = d;
          a = i;
          b = j;
        }
      }
    }
    label[a] = label[b];
    if (t % 3 === 0 || t === n - 3) $see(`正解のある点にいちばん近い(自信のある)点を、${label[a] ? "B" : "A"} と仮に決める。`, [a]);
  }
  for (let i = 0; i < n; i++) {
    if (label[i] === i % 2) right++;
  }
  return right;
}

export const card: Card = {
  id: "self-training-semi-supervised",
  name: "自己学習(正解の少ない学習)",
  category: "機械学習",
  sub: "教師あり学習",
  cost: "O(回数 × 点の数)",
  summary: "自信のある予測を「仮の正解」として自分に教え、正解の付いた点が少しでも、かたまり全体へ広げる。",
  about: [
    "正解の付いた写真は少ないが、付いていない写真は山ほどある。1995 年、ヤロウスキーは、多義語の意味を見分ける仕事で、自信のある答えだけを正解に加えて学び直すと、正解の多い場合に迫る成績が出ることを示した。いまの大きなモデルの学習でも、同じ考えが使われる。",
  ],
  steps: [
    "少しの正解だけで学ぶ",
    "まだの点を予測し、自信のあるものを正解に加える",
    "増えた正解で学び直す",
  ],
  traits: [
    "長所: 正解を付ける手間が減る",
    "弱点: 早い段階の間違いが、そのまま広がってしまう",
  ],
  legend: { d: "種類 A", s: "種類 B", i: "まだの点", c: "いま仮の正解にした点" },
  big: true,
  input: () => [40, 5],
  main: selfTraining,
  check: (out: int) => out === 40,
};
