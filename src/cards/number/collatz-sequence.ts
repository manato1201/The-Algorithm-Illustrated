import { $, Cells, Plot, eq, series, type Card, type int } from "../kit.ts";

function collatz(n: int): int[] {
  const out = [n];
  let x = n;
  while (x > 1) {
    const $o = x;
    if (x % 2 === 0) x = Math.floor(x / 2);
    else x = 3 * x + 1;
    out.push(x);
    $($o % 2 === 0 ? `${$o} は偶数。半分にして ${x}。` : `${$o} は奇数。3 倍して 1 を足し、${x}。`, Plot("数の動き(横は歩数)", { box: [0, 0, 15, 56], line: { p: [series(out, 0)], i: [[[0, 1], [15, 1]]] }, pt: { c: [[out.length - 1, x]] } }), Cells("通った数", out, { [x === 1 ? "d" : "c"]: out.length - 1 }), { 歩数: out.length - 1 });
  }
  return out;
}

export const card: Card = {
  id: "collatz-sequence",
  name: "コラッツの数列",
  category: "数論・暗号",
  sub: "合同算術・剰余系",
  cost: "止まることは未解決",
  summary: "偶数なら半分に、奇数なら 3 倍して 1 を足す。どの数から始めても 1 に着くといわれるが、だれも証明できていない。",
  about: [
    "1937 年ごろ、コラッツが考えたといわれる問い。決まりは小学生でも分かるのに、27 から始めると 9232 まで上がり、111 歩かけてやっと 1 に着く。2 の 68 乗までは計算機で確かめられたが、証明はない。数学者のエルデシュは「いまの数学では、まだ準備ができていない」と語った。",
  ],
  steps: [
    "偶数なら 2 で割る",
    "奇数なら 3 倍して 1 を足す",
    "1 になるまで、歩数を数える",
    "前に調べた数に着いたら、覚えてある歩数を足す",
  ],
  traits: [
    "覚えておく工夫: たくさんの数を調べるとき、とても速くなる",
    "注意: 途中の数がとても大きくなることがある",
  ],
  legend: { c: "いまの数", p: "通った道", d: "1 に着くまでの歩数" },
  input: () => [11],
  main: collatz,
  check: (out: int[]) => eq(out, [11, 34, 17, 52, 26, 13, 40, 20, 10, 5, 16, 8, 4, 2, 1]),
};
