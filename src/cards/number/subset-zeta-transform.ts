import { $, Table, range, type Card, type int } from "../kit.ts";

function zeta(f: int[]): int[] {
  const g = [...f];
  let n = 0;
  while ((1 << n) < g.length) n++;
  const $names = range(8).map((m) => `{${range(3).filter((i) => (m >> i) & 1)}}`);
  $("集合ごとの、はじめの値。", Table("集合と値", [$names, g]));
  for (let i = 0; i < n; i++) {
    for (let s = 0; s < g.length; s++) {
      if (((s >> i) & 1) === 0) continue;
      g[s] += g[s ^ (1 << i)];
      $(`${$names[s]} に、${i} を除いた ${$names[s ^ (1 << i)]} の値を足した。`, Table("集合と値", [$names, g], { s: [[1, s]], c: [[1, s ^ (1 << i)]] }));
    }
  }
  $("どの集合も、部分集合全部の合計になった。", Table("集合と値", [$names, g], { d: range(8).map((s) => [1, s]) }));
  return g;
}

export const card: Card = {
  id: "subset-zeta-transform",
  name: "ゼータ変換",
  category: "数論・暗号",
  sub: "高速演算",
  cost: "O(n 2ⁿ)",
  summary: "「自分の部分集合すべての合計」を、全部の集合について一度に求める。",
  about: [
    "集合ごとに部分集合を並べて足すと 3ⁿ 回かかる。要素を 1 つずつ「入っていてもいなくてもよい」に緩めていけば、n × 2ⁿ 回で済む。累積和を n 次元に広げたものと見ることができる。",
  ],
  steps: [
    "表 f[集合] を用意する",
    "要素 i ごとに、i を含む集合へ「i を除いた集合」の値を足す",
    "全部の要素が済めば、部分集合の合計になる",
  ],
  traits: [
    "計算量: 20 要素なら 35 億回が 2000 万回になる",
    "見方: 各軸に沿った累積和を、順に n 回とる",
    "逆: 足す代わりに引けば、もとに戻る(メビウス変換)",
  ],
  legend: { s: "足した集合", c: "足した値の出どころ", d: "完成" },
  input: () => [[1, 2, 0, 3, 4, 0, 1, 2]],
  main: zeta,
  check: (out: int[], f: int[]) => out.every((v, s) => v === range(8).reduce((t, m) => ((m & s) === m ? t + f[m] : t), 0)),
};
