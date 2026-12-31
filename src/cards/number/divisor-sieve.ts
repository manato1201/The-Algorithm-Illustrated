import { $, Bars, fill, range, type Card, type int } from "../kit.ts";

function divisorCounts(n: int): int[] {
  const count = fill(n + 1, 0);
  for (let d = 1; d <= n; d++) {
    for (let k = d; k <= n; k += d) count[k]++;
    if (d <= 12) $(`${d} の倍数に 1 を足した。${d} より小さい数と ${d} は、もう決まった。`, Bars("約数の個数", count.slice(1), { d: range(d), c: range(n).filter((i) => i + 1 > d && (i + 1) % d === 0) }), { d: d });
  }
  $("残りの数は、自分自身の分の 1 が足されて決まった。", Bars("約数の個数", count.slice(1), { d: range(n) }));
  return count;
}

export const card: Card = {
  id: "divisor-sieve",
  name: "約数の個数の篩",
  category: "数論・暗号",
  sub: "素数判定・素因数分解",
  cost: "O(n log n)",
  summary: "1 から n までの全部の数について、約数の個数を一度に求める。",
  about: [
    "1 つずつ約数を探すと、数ごとに √n かかる。逆に「d の倍数すべてに 1 を足す」と考えれば、割り算を一度も使わずに済む。足す回数は n/1 + n/2 + n/3 + … で、n log n ほどにしかならない。",
  ],
  steps: [
    "個数の表を 0 で始める",
    "d = 1, 2, 3, … について、d の倍数に 1 を足す",
    "全部の d が済めば、表が約数の個数になる",
  ],
  traits: [
    "計算量: 調和級数の和なので O(n log n)",
    "応用: 足す数を d にすれば約数の和、完全数の判定にもなる",
    "見方: 「数の約数」を「約数の倍数」に置きかえる、篩の基本",
  ],
  legend: { c: "いまの倍数", d: "求まった" },
  input: () => [24],
  main: divisorCounts,
  check: (out: int[]) => out.every((c, v) => v === 0 || c === range(v + 1).filter((d) => d && v % d === 0).length),
};
