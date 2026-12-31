import { $, Bars, Plot, curve, f, grid, maxOf, near, nextRand, sortBy, type Card, type int, type float, type Pt } from "../kit.ts";

function islands(gens: int, seed: int): float {
  const pop = grid(3, 6, 0.0);
  let s = seed;
  for (let k = 0; k < 3; k++) {
    for (let i = 0; i < 6; i++) {
      s = nextRand(s);
      pop[k][i] = (k + s / 2147483647) * 3.4;
    }
  }
  const $g = (x: number) => Math.sin(x * 1.9) * 2 + x * 0.35, $see = (say: string, m: Pt[]) => $(say, Plot("地形(高いほど良い)と、3 つの島の個体", { box: [0, -2.5, 10.2, 6], line: { i: [curve($g, 0, 10.2, 120)] }, pt: { p: pop[0].map((x) => [x, $g(x)] as Pt), s: pop[1].map((x) => [x, $g(x)] as Pt), d: pop[2].map((x) => [x, $g(x)] as Pt), c: m } }), Bars("島ごとの、いちばん良い高さ", pop.map((r) => +maxOf(r.map($g)).toFixed(2)), { p: 0, s: 1, d: 2 }));
  $see("3 つの島が、別々の場所で育ち始める。", []);
  for (let t = 1; t <= gens; t++) {
    for (let k = 0; k < 3; k++) {
      sortBy(pop[k], (x) => -(Math.sin(x * 1.9) * 2 + x * 0.35));
      for (let i = 3; i < 6; i++) {
        s = nextRand(s);
        pop[k][i] = Math.max(0, Math.min(10.2, pop[k][i - 3] + (s / 2147483647 - 0.5) * 0.9));
      }
    }
    if (t % 6 === 0 && t <= 24) $see(`${t} 世代目。それぞれの島が、自分の近くの山を登る。`, []);
    if (t % 15 === 0) {
      const top: float[] = [];
      for (let k = 0; k < 3; k++) {
        sortBy(pop[k], (x) => -(Math.sin(x * 1.9) * 2 + x * 0.35));
        top.push(pop[k][0]);
      }
      for (let k = 0; k < 3; k++) pop[(k + 1) % 3][5] = top[k];
      $see(`${t} 世代目。いちばん良い個体を、となりの島へ送る。`, top.map((x) => [x, $g(x)] as Pt));
    }
  }
  let best = pop[0][0];
  for (const r of pop) {
    for (const x of r) {
      if (Math.sin(x * 1.9) * 2 + x * 0.35 > Math.sin(best * 1.9) * 2 + best * 0.35) best = x;
    }
  }
  $see(`いちばん高い山は、x = ${f(best)}。`, [[best, $g(best)]]);
  return best;
}

export const card: Card = {
  id: "island-model-genetic",
  name: "島モデル(分かれて育てる進化)",
  category: "最適化・確率的手法",
  sub: "進化的・確率的手法",
  cost: "O(世代 × 個体)",
  summary: "集団をいくつかの島に分けて別々に育て、ときどき良い個体を移して、全員が同じ形になるのを防ぐ。",
  about: [
    "1 つの大きな集団では、たまたま良い 1 匹の子孫ばかりになり、探す広さが失われやすい。1980 年代、並列の計算機に合わせて集団を分けたところ、速くなるだけでなく、答えも良くなることに多くの人が気づいた。離れた島で別の生き物が育つのと同じことが起きる。",
  ],
  steps: [
    "島ごとに、別々に育てる",
    "決まった世代ごとに、いちばん良い個体をとなりの島へ送る",
    "受け取った島は、いちばん悪い個体と入れ替える",
  ],
  traits: [
    "長所: 島ごとに違う谷を調べられる",
    "決めること: 送る回数。多いと 1 つの集団と同じになってしまう",
  ],
  legend: { c: "送った個体", d: "いちばん良い所", p: "島 A", s: "島 B", i: "地形" },
  big: true,
  input: () => [60, 3],
  main: islands,
  check: (out: float) => near(out, 7.6, 0.4),
};
