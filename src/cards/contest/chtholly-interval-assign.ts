import { $, Lanes, eq, type Card, type int } from "../kit.ts";

function paint(data: int[], ops: int[][]): int[][] {
  // かたまりは [始まり, 値]。終わりは次のかたまりの始まり
  let seg: int[][] = [];
  const n = data.length;
  for (let i = 0; i < n; i++) seg.push([i, data[i]]);
  const $see = (l: number, r: number) => Lanes("かたまり", [["値", seg.map(([s, v], i) => [s, (seg[i + 1] ?? [n])[0], String(v), s >= l && s < r ? "c" : "i"])]]);
  $("初めは、1 つずつが別のかたまり。", $see(0, 0), { かたまりの数: seg.length });
  for (const [l, r, v] of ops) {
    const next: int[][] = [];
    let last = v;
    for (const s of seg) {
      if (s[0] < l) next.push(s);
      if (s[0] <= r) last = s[1];
    }
    next.push([l, v]);
    let cut = false;
    for (const s of seg) {
      if (s[0] === r) cut = true;
    }
    if (!cut && r < n) next.push([r, last]);
    for (const s of seg) {
      if (s[0] >= r) next.push(s);
    }
    const $n = seg.length;
    seg = next;
    $(`${l}〜${r - 1} を ${v} で塗る。かたまりは ${$n} 個から ${seg.length} 個になった。`, $see(l, r), { かたまりの数: seg.length });
  }
  return seg;
}

export const card: Card = {
  id: "chtholly-interval-assign",
  name: "区間をまとめて塗る集合(珂朵莉木)",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "塗る操作が多ければ平均 O(log n)",
  summary: "同じ値が続く範囲を 1 つにまとめて持ち、塗りつぶしのたびに範囲の数を減らしていく。",
  about: [
    "「区間を全部同じ値にする」操作が多く来るなら、列はすぐに少ない数のかたまりになる。1 つずつではなく、かたまりのまま持てばよい。2017 年の競技の問題で広まり、その問題の登場人物の名前で呼ばれている。でたらめな操作なら、かたまりは数十個まで減る。",
  ],
  steps: [
    "塗る範囲の両端で、かたまりを切る",
    "間のかたまりを全部消し、1 つの新しいかたまりにする",
    "合計などは、かたまりを順に見て計算する",
  ],
  traits: [
    "計算量: 1 回に増えるかたまりは 2 つまで。消した分は 2 度と触らない",
    "注意: 塗る操作がないと、ただの遅い列になる",
  ],
  legend: { c: "いま塗った範囲", p: "両端で切ったかたまり" },
  input: () => [[1, 2, 3, 4, 5, 6, 7, 8], [[2, 5, 9], [0, 3, 4], [4, 8, 1], [1, 6, 7], [3, 4, 2]]],
  main: paint,
  check: (out: int[][], data: int[], ops: int[][]) => eq(out.flatMap((s, i) => Array(((out[i + 1] ?? [data.length])[0]) - s[0]).fill(s[1])), (() => { const a = [...data]; for (const [l, r, v] of ops) a.fill(v, l, r); return a; })()),
};
