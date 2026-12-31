import { $, Table, fill, range, type Card, type int } from "../kit.ts";

function lightsOut(on: int[][]): int[][] {
  const n = on.length, m = n * n, eq: int[][] = [];
  for (let i = 0; i < m; i++) {
    const row = fill(m + 1, 0);
    for (let j = 0; j < m; j++) {
      if (Math.abs(Math.floor(i / n) - Math.floor(j / n)) + Math.abs((i % n) - (j % n)) <= 1) row[j] = 1;
    }
    row[m] = on[Math.floor(i / n)][i % n];
    eq.push(row);
  }
  const $g = on.map((r) => [...r]), $see = (say: string, now: number[], done: number[][], e: number) => $(say, Table("明かり(1 = ついている)", $g, { d: $g.flatMap((r, y) => r.flatMap((v, x) => (v && !(now[0] === y && now[1] === x) ? [[y, x]] : []))), c: now.length ? [now] : [] }), Table("連立方程式(右端が明かり)", eq.map((r) => [...r]), { p: e >= 0 ? range(m + 1).map((c) => [e, c]) : done.map(([y, x]) => [y * n + x, m]) }));
  $see("マスごとに 1 つ、9 本の式を立てる。", [], [], -1);
  for (let c = 0; c < m; c++) {
    let p = c;
    while (eq[p][c] === 0) p++;
    for (let k = 0; k <= m; k++) {
      const t = eq[c][k];
      eq[c][k] = eq[p][k];
      eq[p][k] = t;
    }
    for (let i = 0; i < m; i++) {
      if (i === c || eq[i][c] === 0) continue;
      for (let k = 0; k <= m; k++) eq[i][k] ^= eq[c][k];
    }
    if (c % 3 === 2) $see(`${c} 番の列まで掃き出した。`, [], [], c);
  }
  const out: int[][] = [];
  for (let i = 0; i < m; i++) {
    if (eq[i][m] === 1) out.push([Math.floor(i / n), i % n]);
  }
  for (const $p of out) {
    const $a = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([y, x]) => { if ($g[$p[0] + y]?.[$p[1] + x] !== undefined) $g[$p[0] + y][$p[1] + x] ^= 1; });
    $see(`答えが 1 だった (${$p.join(", ")}) を押す。自分と、上下左右が裏返る。`, $p, out, -1);
  }
  return out;
}

export const card: Card = {
  id: "lights-out-linear-algebra",
  name: "ライツアウト(全部消すパズル)",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(マスの数³)",
  summary: "押すと自分と上下左右が裏返る明かりを全部消す。「2 回押すと元に戻る」ことから、0 と 1 だけの連立方程式として解く。",
  about: [
    "1995 年に売り出されて人気になった遊び。どの順に押しても結果は同じで、同じ所を 2 回押すと元に戻る。だから、押すか押さないかの 0 と 1 を決めるだけの問題になり、足し算を XOR に替えた、ふつうの連立方程式の解き方がそのまま使える。",
  ],
  steps: [
    "マスごとに「自分と、となりを押した数の和 = 明かり」の式を立てる",
    "足し算を XOR にして、掃き出し法を行う",
    "答えが 1 の所を押す",
  ],
  traits: [
    "解けない形: 5 × 5 では、4 分の 1 の並びしか消せない",
  ],
  legend: { c: "いま押す所", d: "ついている明かり", p: "押すと決まった所" },
  input: () => [[[1, 0, 1], [0, 1, 1], [1, 1, 0]]],
  main: lightsOut,
  check: (out: int[][], on: int[][]) => (() => { const g = on.map((r) => [...r]); for (const [r, c] of out) for (const [y, x] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (g[r + y]?.[c + x] !== undefined) g[r + y][c + x] ^= 1; return g.flat().every((v) => v === 0); })(),
};
