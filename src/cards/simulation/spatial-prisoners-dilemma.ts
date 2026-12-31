import { $, Plot, Table, f, grid, range, series, type Card, type int, type float } from "../kit.ts";

function spatialGame(n: int, b: float, steps: int): int {
  let g = grid(n, n, 1);
  g[9][9] = 0;
  let count = n * n - 1;
  const $h = [count];
  for (let t = 0; t < steps; t++) {
    const gain = grid(n, n, 0.0), next = grid(n, n, 0);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        for (let a = y + n - 1; a <= y + n + 1; a++) {
          for (let c = x + n - 1; c <= x + n + 1; c++) {
            if (g[a % n][c % n] === 1) gain[y][x] += g[y][x] === 1 ? 1.0 : b;
          }
        }
      }
    }
    count = 0;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        let best = -1.0;
        for (let a = y + n - 1; a <= y + n + 1; a++) {
          for (let c = x + n - 1; c <= x + n + 1; c++) {
            if (gain[a % n][c % n] > best) {
              best = gain[a % n][c % n];
              next[y][x] = g[a % n][c % n];
            }
          }
        }
        count += next[y][x];
      }
    }
    const $o = g;
    g = next;
    $h.push(count);
    const $at = (k: number, old: number) => range(n * n).map((i) => [Math.floor(i / n), i % n]).filter(([y, x]) => g[y][x] === k && $o[y][x] === old);
    if (t < 6 || t % 2 === 1) $(`${t + 1} 歩目。協力する人は ${f((count * 100) / (n * n), 0)}%。`, Table("人々", g.map((r) => r.map(() => "")), { d: $at(1, 1), s: $at(0, 0), c: $at(0, 1), p: $at(1, 0) }), Plot("協力する人数", { line: { d: [series($h)], i: [[[0, 0], [steps, 0]], [[0, n * n], [steps, n * n]]] } }));
  }
  return count;
}

export const card: Card = {
  id: "spatial-prisoners-dilemma",
  name: "空間の囚人のジレンマ",
  category: "シミュレーション・群知能",
  sub: "セルオートマトン",
  cost: "1 歩が O(マスの数)",
  summary: "となりと対戦し、いちばん得をした人のやり方をまねると、裏切りが有利でも、協力のかたまりが生き残る。",
  about: [
    "1992 年、ノヴァクとメイは、記憶も作戦もない人たちを格子に並べた。裏切る方が得なのに、となりだけと付き合う世界では、協力する人がかたまって助け合い、消えずに残る。1 人の裏切り者から始めると、万華鏡のような模様が広がることでも有名になった。",
  ],
  steps: [
    "まわりの 8 人と自分で、1 回ずつ対戦して得を足す",
    "協力どうしは 1、裏切りが協力から取ると b",
    "まわりで最も得をした人のやり方をまねる",
  ],
  traits: [
    "b が 1.8 と 2 の間: 協力と裏切りが、ずっと入り乱れる",
    "分かること: 付き合う相手が限られると、協力が育つ",
  ],
  legend: { d: "協力", s: "裏切り", c: "裏切りに変わった", p: "協力に変わった" },
  input: () => [19, 1.85, 24],
  main: spatialGame,
  check: (out: int) => out > 0 && out < 361,
};
