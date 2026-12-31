import { $, Bars, Plot, f, near, series, sum, type Card, type int, type float } from "../kit.ts";

function elo(start: int[], games: int[][], k: int): float[] {
  const r: float[] = [];
  for (const s of start) r.push(s + 0.0);
  const $h = r.map((v) => [v]);
  for (const [win, lose] of games) {
    const e = 1 / (1 + Math.pow(10.0, (r[lose] - r[win]) / 400));
    const d = k * (1 - e);
    const $say = `${win} 番(${f(r[win], 0)})が ${lose} 番(${f(r[lose], 0)})に勝った。勝つ見こみは ${f(e * 100, 0)}% だったので、${f(d, 1)} 点動く。`;
    r[win] += d;
    r[lose] -= d;
    $h.forEach((a, i) => a.push(r[i]));
    $($say, Bars("いまの点", r.map((v) => Math.round(v)), { d: win, s: lose }), Plot("点の動き(横は試合)", { line: { d: [series($h[win])], s: [series($h[lose])], i: $h.filter((_, i) => i !== win && i !== lose).map((a) => series(a)) } }));
  }
  return r;
}

export const card: Card = {
  id: "elo-rating-system",
  name: "イロレーティング",
  category: "ゲーム/競技プログラミング",
  sub: "ゲームバランス・乱数制御",
  cost: "1 試合が O(1)",
  summary: "2 人の点の差から勝つ確率を予想し、予想と結果の差の分だけ点を動かして、強さを数字にする。",
  about: [
    "物理学者のイロは、チェスの強さを公平に表す方法を考え、1960 年にアメリカの連盟が取り入れた。強い人に勝てば大きく増え、弱い人に勝っても少ししか増えない。今では将棋、サッカー、対戦ゲームの組み合わせ、AI の比較にまで使われている。",
  ],
  steps: [
    "点の差から、勝つ見こみ E = 1 ÷ (1 + 10^(差 ÷ 400)) を求める",
    "勝てば 1、負ければ 0 として、結果 − E を計算する",
    "K 倍して点に足す。相手は同じだけ減る",
  ],
  traits: [
    "性質: 差が 400 あると、強い方が約 91% 勝つ",
    "発展: 点の確かさも持つグリコ、組で戦えるトゥルースキル",
  ],
  legend: { c: "この試合の 2 人", d: "増えた", s: "減った" },
  input: () => [[1500, 1500, 1500, 1500], [[0, 1], [0, 2], [3, 1], [0, 3], [2, 3], [1, 2], [0, 1], [3, 2]], 40],
  main: elo,
  check: (out: float[]) => near(sum(out), 6000, 1e-6) && out.indexOf(Math.max(...out)) === 0,
};
