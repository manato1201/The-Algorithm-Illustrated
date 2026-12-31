import { $, Plot, Table, grid, nextRand, range, series, type Card, type int } from "../kit.ts";

function bml(n: int, cars: int, steps: int, seed: int): int {
  let g = grid(n, n, 0);
  let s = seed, placed = 0, rate = 0;
  while (placed < cars) {
    s = nextRand(s);
    const p = Math.floor(s / 64) % (n * n);
    if (g[Math.floor(p / n)][p % n] > 0) continue;
    g[Math.floor(p / n)][p % n] = 1 + (placed % 2);
    placed++;
  }
  const $r: number[] = [], $at = (k: number) => range(n * n).map((i) => [Math.floor(i / n), i % n]).filter(([y, x]) => g[y][x] === k);
  for (let t = 0; t < steps; t++) {
    const kind = 1 + (t % 2), next = grid(n, n, 0);
    let moved = 0;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        if (g[y][x] === 0) continue;
        const a = kind === 1 ? y : (y + n - 1) % n, b = kind === 1 ? (x + 1) % n : x;
        if (g[y][x] === kind && g[a][b] === 0) {
          next[a][b] = kind;
          moved++;
        } else next[y][x] = g[y][x];
      }
    }
    g = next;
    rate = Math.floor((moved * 200) / cars);
    $r.push(rate);
    if (t < 4 || t % 4 === 3) $(`${t + 1} 歩目。${kind === 1 ? "右" : "上"}へ進む車のうち、${moved} 台が動けた。`, Table("町の道路", g.map((r) => r.map((v) => ["", "→", "↑"][v])), { c: $at(1), p: $at(2) }), Plot("動けた車の割合(%)", { line: { d: [series($r)], i: [[[0, 0], [steps, 0]], [[0, 100], [steps, 100]]] } }));
  }
  return rate;
}

export const card: Card = {
  id: "biham-middleton-levine-traffic",
  name: "BML 交通モデル",
  category: "シミュレーション・群知能",
  sub: "セルオートマトン",
  cost: "1 歩が O(マスの数)",
  summary: "右へ進む車と上へ進む車が交互に 1 マスずつ動くだけで、車の数がある割合を超えると急に全体が止まる。",
  about: [
    "1992 年、ビハムたちは、格子の町の道路を最も単純な決まりにした。運転の上手下手も信号の故障もないのに、車の割合が 3 割ほどを超えると、斜めの渋滞が全体をふさぐ。渋滞は「だれかのせい」ではなく、密度だけで起こりうることを示した有名なモデル。",
  ],
  steps: [
    "奇数の時刻は、右向きの車が前の空いたマスへ進む",
    "偶数の時刻は、上向きの車が進む",
    "前がふさがっていれば待つ。端は反対側につながる",
  ],
  traits: [
    "少ないとき: 縞の模様になって、全部が動き続ける",
    "多いとき: 急に全部が止まる",
  ],
  legend: { c: "右へ進む車", p: "上へ進む車", d: "動いた割合" },
  big: true,
  input: () => [12, 76, 60, 3],
  main: bml,
  check: (out: int) => out < 20,
};
