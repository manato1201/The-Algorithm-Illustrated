import { $, Cells, Graph, circleXY, range, sum, type Card, type int, type Marks } from "../kit.ts";

function bjorklund(hits: int, steps: int): int[] {
  let a: int[][] = [], b: int[][] = [];
  for (let i = 0; i < steps; i++) {
    if (i < hits) a.push([1]);
    else b.push([0]);
  }
  const $see = (m: Marks = {}) => Cells("いまの組", [...a, ...b].map((v) => v.map((x) => (x ? "●" : "・")).join("")), m);
  $(`鳴らす組が ${hits}、休む組が ${steps - hits}。`, $see());
  while (b.length > 1) {
    const n = Math.min(a.length, b.length), next: int[][] = [], rest: int[][] = [];
    for (let i = 0; i < n; i++) {
      const g = [...a[i]];
      for (const v of b[i]) g.push(v);
      next.push(g);
    }
    for (let i = n; i < a.length; i++) rest.push(a[i]);
    for (let i = n; i < b.length; i++) rest.push(b[i]);
    a = next;
    b = rest;
    $(`${n} 組の後ろに 1 つずつ付けた。残りは ${b.length} 組。`, $see({ c: range(a.length) }));
  }
  const out: int[] = [];
  for (const g of a) {
    for (const v of g) out.push(v);
  }
  for (const g of b) {
    for (const v of g) out.push(v);
  }
  for (let $t = 0; $t < out.length; $t += 3) $("つなげて輪にすると、できるだけ均等な並びになっている。", $see(), Graph("リズム", steps, [], { d: range(steps).filter((i) => out[i]), c: $t }, {}, { xy: circleXY(steps) }));
  return out;
}

export const card: Card = {
  id: "euclidean-rhythm-bjorklund",
  name: "ユークリッドリズム",
  category: "音響・信号処理",
  sub: "音声合成・分析",
  cost: "O(n)",
  summary: "決まった数の音を、できるだけ等しい間隔で並べる。互除法と同じ手順で、世界中のリズムが現れる。",
  about: [
    "2003 年、ビョルクルンドは、実験装置の中で信号をできるだけ均等に配る方法を考えた。2005 年、トゥーサンは、この手順がユークリッドの互除法と同じ形をしていて、しかもキューバのトレシージョ(3 と 8)など、世界の伝統のリズムを次々に生み出すことを見つけた。",
  ],
  steps: [
    "音の数だけの「1」の組と、残りの「0」の組を作る",
    "少ない方の組を、多い方の後ろに 1 つずつ付ける",
    "余りの組が 1 つ以下になるまでくり返す",
  ],
  traits: [
    "例: E(3, 8) はトレシージョ、E(5, 8) はシンキージョ",
    "使いどころ: シーケンサーのリズム作り",
  ],
  legend: { d: "鳴らす", c: "いま後ろに付けた組" },
  input: () => [5, 13],
  main: bjorklund,
  check: (out: int[]) => sum(out) === 5 && out.length === 13,
};
