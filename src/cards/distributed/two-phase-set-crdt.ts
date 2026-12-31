import { $, Cells, Table, eq, grid, range, type Card, type int } from "../kit.ts";

function twoPhaseSet(n: int, size: int, ops: int[][]): int[] {
  const add = grid(n, size, 0), del = grid(n, size, 0);
  const $see = (say: string, k: number, v: number) => { const $all = range(n * size).map((i) => [Math.floor(i / size), i % size]), $h = range(size).map((x) => `物${x}`), $p = n === 2 ? ["台 A", "台 B"] : [], $c = v < 0 ? [] : [[k, v]]; $(say, Table("入れた印 A", add, { c: $c, d: $all.filter(([y, x]) => add[y][x] && !del[y][x] && !(y === k && x === v)), s: $all.filter(([y, x]) => add[y][x] && del[y][x] && !(y === k && x === v)) }, $p, $h), Table("消した印 R", del, { s: $all.filter(([y, x]) => del[y][x]) }, $p, $h), Cells("台 A の中身", range(size).filter((x) => add[0][x] && !del[0][x])), Cells("台 B の中身", range(size).filter((x) => add[1][x] && !del[1][x]))); };
  for (const [k, put, v] of ops) {
    if (put === 1) add[k][v] = 1;
    else if (add[k][v] === 1) del[k][v] = 1;
    $see(`台 ${k ? "B" : "A"} が、物${v} を${put ? "入れた" : "消した。印は残す"}。`, k, v);
  }
  for (let k = 0; k < n; k++) {
    for (let v = 0; v < size; v++) {
      add[k][v] = Math.max(add[0][v], add[1][v]);
      del[k][v] = Math.max(del[0][v], del[1][v]);
    }
    $see(`台 ${k ? "B" : "A"} が、相手の印を取りこんだ。物3 は、消した印があるので入らない。`, k, -1);
  }
  const out: int[] = [];
  for (let v = 0; v < size; v++) {
    if (add[1][v] === 1 && del[1][v] === 0) out.push(v);
  }
  return out;
}

export const card: Card = {
  id: "two-phase-set-crdt",
  name: "2P-Set(消した印を残す集合)",
  category: "分散システム",
  sub: "データ分散・整合性",
  cost: "合わせるのに O(要素の数)",
  summary: "「入れた物」と「消した物」の 2 つの集合を持ち、どちらも増えるだけにして、離れた台の中身を必ずそろえる。",
  about: [
    "集合から物を消した知らせと、入れた知らせが違う順番で届くと、台ごとに中身が食い違う。消した印(墓石)を別に取っておけば、どの順番で合わせても「消した方が勝つ」と決められる。何度も入れ直したいときは、OR-Set などの工夫した方法を使う。",
  ],
  steps: [
    "入れるときは、集合 A に印を付ける",
    "消すときは、集合 R に印を付ける(A からは消さない)",
    "合わせるときは、A どうし・R どうしを足し合わせる",
    "中身は「A にあって R にない物」",
  ],
  traits: [
    "長所: 2 度届いても、順番が違っても同じ中身になる",
    "弱点: 一度消した物は、二度と入れられない。印がたまる",
  ],
  legend: { d: "中にある物", s: "消された物", c: "いまの操作" },
  input: () => [2, 6, [[0, 1, 1], [0, 1, 3], [1, 1, 4], [1, 1, 3], [0, 0, 3], [1, 1, 5], [1, 0, 4], [0, 1, 2]]],
  main: twoPhaseSet,
  check: (out: int[]) => eq(out, [1, 2, 5]),
};
