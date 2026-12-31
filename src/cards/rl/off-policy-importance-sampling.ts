import { $, Plot, Table, f, nextRand, range, series, type Card, type int, type float } from "../kit.ts";

function importance(old: float[], now: float[], gain: int[], n: int, seed: int): float {
  let s = seed, top = 0.0, low = 0.0;
  const $h: number[] = [], $c = [0, 0, 0];
  for (let t = 0; t < n; t++) {
    s = nextRand(s);
    let r = s / 2147483647, a = 0;
    while (a < 2 && r >= old[a]) {
      r -= old[a];
      a++;
    }
    const w = now[a] / old[a];
    top += w * gain[a];
    low += w;
    $h.push(top / low);
    $c[a]++;
    if (t < 6 || t % 9 === 8) $(`記録の行動は ${a}。新しい方の確率との比 ${f(w)} を掛けて、得 ${gain[a]} を足す。`, Table("行動", [old, now, old.map((v, i) => f(now[i] / v)), gain, $c], { p: range(3).map((i) => [2, i]), c: [[4, a]] }, ["古い方の確率", "新しい方の確率", "比", "得", "記録の数"], ["行動 0", "行動 1", "行動 2"]), Plot("新しい方の平均の見積もり", { line: { d: [series($h)], i: [[[0, 6.5], [n, 6.5]], [[0, 0], [n, 0]]] } }), { 見積もり: f(top / low) });
  }
  return top / low;
}

export const card: Card = {
  id: "off-policy-importance-sampling",
  name: "重点サンプリングによる方策の評価",
  category: "強化学習",
  sub: "価値ベース手法",
  cost: "1 回が O(歩数)",
  summary: "別の動き方で集めた記録に「どちらがどれだけ選びやすいか」の比を掛け、試していない動き方のよさを見積もる。",
  about: [
    "新しい薬の配り方を、いきなり患者で試すわけにはいかない。すでにある記録は、古い配り方で集めたものだ。新しい方が選びやすい行動の記録は重く、選びにくい行動は軽く数えれば、一度も試さずに平均を見積もれる。1 度の比が大きいと、答えが大きく揺れるのが弱点。",
  ],
  steps: [
    "記録の行動が、新しい方で選ばれる確率 ÷ 古い方の確率を求める",
    "その比を掛けて、得を足す",
    "比の合計で割る(割らない方法より揺れが小さい)",
  ],
  traits: [
    "条件: 新しい方が選ぶ行動は、古い方でも選ばれること",
    "弱点: 長い記録では、比の掛け算が極端になる",
  ],
  legend: { c: "いまの記録", p: "比", d: "見積もり", i: "本当の値" },
  big: true,
  input: () => [[0.7, 0.2, 0.1], [0.1, 0.3, 0.6], [2, 5, 8], 60, 9],
  main: importance,
  check: (out: float) => Math.abs(out - 6.5) < 0.8,
};
