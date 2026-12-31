import { $, Bars, Cells, f, fill, nextRand, range, sortBy, type Card, type int } from "../kit.ts";

function halving(real: int[], pulls: int, seed: int): int {
  let left = range(real.length), times = pulls, s = seed;
  const sum1 = fill(real.length, 0), cnt = fill(real.length, 0);
  while (left.length > 1) {
    for (const i of left) {
      for (let t = 0; t < times; t++) {
        s = nextRand(s);
        sum1[i] += real[i] + (Math.floor(s / 256) % 41) - 20;
        cnt[i]++;
      }
      if (left.length > 4 ? i % 2 === 1 : true) $(`候補 ${i} を ${times} 回試す。平均は ${f(sum1[i] / cnt[i], 1)}。`, Bars("いまの平均", range(real.length).map((k) => (cnt[k] ? Math.round(sum1[k] / cnt[k]) : 0)), { c: i, s: range(real.length).filter((k) => !left.includes(k)) }), Cells("試した回数", cnt, { c: i }), { 残っている候補: left.length });
    }
    const order = [...left];
    sortBy(order, (i) => -sum1[i] / cnt[i]);
    left = order.slice(0, Math.floor(left.length / 2));
    $(`成績の悪い半分を捨てる。残りは ${left.join("、")}。`, Bars("いまの平均", range(real.length).map((k) => Math.round(sum1[k] / cnt[k])), { d: left, s: range(real.length).filter((k) => !left.includes(k)) }), Cells("試した回数", cnt, { d: left }), { 残っている候補: left.length });
    times *= 2;
  }
  return left[0];
}

export const card: Card = {
  id: "successive-halving-bandit",
  name: "逐次半減法",
  category: "強化学習",
  sub: "モデルベース・探索",
  cost: "全体の予算を log₂ n 回に分ける",
  summary: "全部を少しずつ試し、悪い半分を捨てて残りにもっと時間をかけることをくり返して、いちばんよいものを選ぶ。",
  about: [
    "学習の設定を 16 通り試したいとき、全部を最後まで動かすと時間が足りない。2013 年に示されたこの方法は、勝ち抜き戦のように、見こみのないものを早くやめる。それぞれの回で使う時間の合計は同じなので、残ったものほどたっぷり調べられる。機械学習の設定探しの定番。",
  ],
  steps: [
    "残っている全部を、同じ回数ずつ試す",
    "成績の悪い半分を捨てる",
    "試す回数を 2 倍にして、1 つになるまでくり返す",
  ],
  traits: [
    "時間: それぞれの回で「数 × 回数」が同じ",
    "弱点: 遅れて伸びるものを、早く捨ててしまうことがある",
  ],
  legend: { c: "試している", s: "捨てた", d: "残った" },
  big: true,
  input: () => [[52, 61, 48, 70, 66, 55, 74, 40], 4, 6],
  main: halving,
  check: (out: int) => out === 6,
};
