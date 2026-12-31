import { $, Cells, Graph, eq, fill, range, type Card, type int } from "../kit.ts";

function kTruss(n: int, edges: int[][]): int[] {
  const m = edges.length, on = fill(m, 1), out = fill(m, 2);
  let left = m, k = 3;
  const $tri = (e: number) => range(n).filter((w) => edges[e].every((v) => edges.some(([a, b], i) => on[i] && ((a === v && b === w) || (b === v && a === w))))).length;
  const $see = (say: string, c: number[]) => $(say, Graph("人のつながり(辺の数は三角形の数)", n, edges.map(([a, b], e) => [a, b, on[e] ? $tri(e) : 0]), {}, { c, d: range(m).filter((e) => on[e] && !c.includes(e)), s: range(m).filter((e) => !on[e] && !c.includes(e)) }, { xy: [[0.05, 0.2], [0.05, 0.8], [0.3, 0.1], [0.32, 0.65], [0.56, 0.5], [0.66, 0.92], [0.76, 0.45], [0.96, 0.25]] }), Cells("辺ごとの k", out.map((v, e) => `${edges[e].join("-")}:${v}`), { d: range(m).filter((e) => !on[e] || k > 4) }), { k, 残った辺: left });
  $see("辺ごとに、三角形をいくつ作っているかを数える。", []);
  while (left > 0) {
    let gone = true;
    while (gone) {
      gone = false;
      const drop: int[] = [];
      for (let e = 0; e < m; e++) {
        if (on[e] === 0) continue;
        let tri = 0;
        for (let w = 0; w < n; w++) {
          let a = 0, b = 0;
          for (let x = 0; x < m; x++) {
            if (on[x] === 0) continue;
            const p = edges[x][0], q = edges[x][1];
            if ((p === edges[e][0] && q === w) || (q === edges[e][0] && p === w)) a = 1;
            if ((p === edges[e][1] && q === w) || (q === edges[e][1] && p === w)) b = 1;
          }
          tri += a * b;
        }
        if (tri < k - 2) drop.push(e);
      }
      for (const e of drop) {
        on[e] = 0;
        left--;
        out[e] = k - 1;
        gone = true;
      }
      if (drop.length > 0) $see(`三角形が ${k - 2} 個に足りない辺 ${drop.map((e) => edges[e].join("-")).join("、")} を消す。`, drop);
    }
    if (left > 0) $see(`残った辺は、どれも三角形を ${k - 2} 個以上作る。${k}-truss が決まった。`, []);
    k++;
  }
  return out;
}

export const card: Card = {
  id: "k-truss-decomposition",
  name: "k-truss 分解",
  category: "グラフ",
  sub: "連結性・順序",
  cost: "O(辺^1.5)",
  summary: "「共通の友だちが少ない関係」から順に消していき、三角形で強く結ばれた濃いグループだけを残す。",
  about: [
    "人のつながりの図から仲の良い集まりを探すとき、つながりの数だけを見る方法では、知り合いが多いだけの人も残る。2008 年、コーエンは、関係 1 本ごとに「共通の知り合いの数」を条件にすると、ずっとまとまりのよい集まりが、速い計算で取り出せることを示した。",
  ],
  steps: [
    "辺ごとに、三角形の数(共通のとなりの数)を数える",
    "k − 2 個より少ない辺を消す",
    "消したことで数が減った辺も、続けて消す",
    "消える辺がなくなったら、k を 1 増やす",
  ],
  traits: [
    "関係: k-truss は、必ず (k−1)-core に含まれる",
    "k = 3: どの辺も、少なくとも 1 つの三角形に入る",
  ],
  legend: { c: "いま消す辺", s: "消した辺", d: "残った辺" },
  input: () => [8, [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3], [3, 4], [4, 5], [4, 6], [5, 6], [6, 7]]],
  main: kTruss,
  check: (out: int[]) => eq(out, [4, 4, 4, 4, 4, 4, 2, 3, 3, 3, 2]),
};
