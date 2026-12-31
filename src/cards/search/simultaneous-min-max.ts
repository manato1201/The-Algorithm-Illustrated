import { $, Bars, INF, eq, type Card, type int } from "../kit.ts";

function minMax(a: int[]): int[] {
  let lo = INF, hi = -INF, count = 0;
  for (let i = 0; i < a.length; i += 2) {
    const j = Math.min(i + 1, a.length - 1);
    const small = a[i] < a[j] ? a[i] : a[j], large = a[i] < a[j] ? a[j] : a[i];
    $(`まず組の中で比べる: ${small} < ${large}。`, Bars("配列", a, { c: [i, j], d: [a.indexOf(lo), a.indexOf(hi)] }));
    if (small < lo) lo = small;
    if (large > hi) hi = large;
    count += 3;
    $(`${small} は最小とだけ、${large} は最大とだけ比べた。`, Bars("配列", a, { d: [a.indexOf(lo), a.indexOf(hi)] }), { 最小: lo, 最大: hi, 比較の回数: count });
  }
  return [lo, hi];
}

export const card: Card = {
  id: "simultaneous-min-max",
  name: "最小と最大の同時探索",
  category: "探索",
  sub: "配列探索",
  cost: "比較 ⌈3n/2⌉ − 2 回",
  summary: "2 個ずつ組にしてから比べると、最小と最大が 1.5n 回の比較で求まる。",
  about: [
    "最小と最大を別々に求めると、比較は 2n 回ほど。先に組の中で大小を決めておけば、小さい方は最小とだけ、大きい方は最大とだけ比べれば済む。2 個あたり 4 回が 3 回になる。",
  ],
  steps: [
    "値を 2 個ずつ組にして、大小を決める",
    "小さい方を、いまの最小とだけ比べる",
    "大きい方を、いまの最大とだけ比べる",
  ],
  traits: [
    "比較の回数: ⌈3n/2⌉ − 2 回。これが理論の下限でもある",
    "考え方: 「もう最大になれない」と分かった値を、最大と比べない",
    "実際: 比較がとても軽いときは、分岐の少ない素直な書き方の方が速いこともある",
  ],
  legend: { c: "組の 2 個", d: "いまの最小・最大" },
  input: () => [[7, 3, 9, 1, 6, 8, 2, 5]],
  main: minMax,
  check: (out: int[], a: int[]) => eq(out, [Math.min(...a), Math.max(...a)]),
};
