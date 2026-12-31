import { $, Cells, Plot, eq, f, range, sortAsc, type Card, type int, type float, type Pt } from "../kit.ts";

function epsilonMethod(items: float[][]): int[] {
  const out: int[] = [];
  let eps = 1.0e9;
  while (true) {
    let best = -1;
    for (let i = 0; i < items.length; i++) {
      if (items[i][0] >= eps) continue;
      if (best < 0 || items[i][1] < items[best][1] || (items[i][1] === items[best][1] && items[i][0] < items[best][0])) best = i;
    }
    if (best < 0) break;
    out.push(best);
    const $e = Math.min(9.6, eps);
    $(`値段が ${eps > 1e8 ? "いくらでもよい" : `${f(eps)} より安い`}中で、時間がいちばん短いのは ${best} 番(値段 ${items[best][0]}、時間 ${items[best][1]})。`, Plot("品(横は値段、縦は時間。どちらも小さい方が良い)", { box: [0, 0, 9.6, 10], line: { p: [[[$e, 0], [$e, 10]]], d: [out.map((i) => items[i] as Pt)] }, pt: { i: items.filter((_, i) => !out.includes(i)) as Pt[], d: out.slice(0, -1).map((i) => items[i] as Pt), c: [items[best] as Pt] } }), Cells("釣り合いの線の組", out, { d: range(out.length) }));
    eps = items[best][0];
  }
  return out;
}

export const card: Card = {
  id: "pareto-epsilon-constraint",
  name: "ε 制約法(2 つの目標の良い組)",
  category: "最適化・確率的手法",
  sub: "厳密最適化",
  cost: "O(刻みの数 × 1 回の計算)",
  summary: "片方の目標に「これ以下」という条件を付け、もう片方をいちばん良くする。条件を少しずつ動かし、釣り合いの線を描く。",
  about: [
    "安さと速さのように、両方は同時に良くできない目標がある。重みを付けて足す方法では、へこんだ所にある良い組を見落としてしまう。1971 年、ハイムズたちは、片方を条件に回せば、へこんだ所も漏れなく見つかることを示した。どれを選ぶかは、線を見てから人が決められる。",
  ],
  steps: [
    "目標 1 に「ε 以下」という条件を付ける",
    "その中で、目標 2 がいちばん良い物を選ぶ",
    "ε を少しずつきつくして、くり返す",
  ],
  traits: [
    "見つかる組: どちらも同時には良くできない「パレート最適」の組",
    "重み付きの和との違い: へこんだ所の組も見つかる",
  ],
  legend: { c: "いま選んだ組", p: "条件の線", d: "釣り合いの線の組", i: "ほかの組" },
  input: () => [[[1, 9], [2, 7.6], [3, 7.2], [4, 6.6], [5, 3.4], [6, 3.1], [7, 2.6], [8, 1], [3, 8.4], [5, 6], [6.4, 5], [7.4, 4.2], [4.2, 8], [8.6, 3]]],
  main: epsilonMethod,
  check: (out: int[], items: float[][]) => eq(sortAsc([...out]), range(items.length).filter((i) => !items.some((q, j) => j !== i && q[0] <= items[i][0] && q[1] <= items[i][1]))),
};
