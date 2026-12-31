import { $, Cells, Tree, eq, fill, range, sorted, type Card, type int } from "../kit.ts";

function join(a: int[], flip: int[], up: int, down: int): void {
  if (a[up] < a[down]) {
    [a[up], a[down]] = [a[down], a[up]];
    flip[down] = 1 - flip[down];
  }
}
function weakHeapSort(a: int[]): int[] {
  const n = a.length, flip = fill(n, 0);
  const $up = range(n).map((i) => (i < 1 ? -1 : i === 1 ? 0 : Math.floor(i / 2)));
  $("配列を、根の子が 1 つだけの木と見る。", Tree("弱ヒープ", $up, undefined, { names: a }), Cells("左右を入れ替えた印", flip));
  for (let i = n - 1; i > 0; i--) {
    let j = i;
    // 自分が右の部分木に入る、最初の祖先を探す
    while (j % 2 === flip[Math.floor(j / 2)]) j = Math.floor(j / 2);
    const g = Math.floor(j / 2);
    join(a, flip, g, i);
    $(`${i} 番を、特別な祖先 ${g} 番と合わせた。大きい方が上に来る。`, Tree("弱ヒープ", $up, { p: g, c: i }, { names: a }), Cells("左右を入れ替えた印", flip, { c: i }));
  }
  for (let end = n - 1; end >= 2; end--) {
    [a[0], a[end]] = [a[end], a[0]];
    let x = 1;
    while (2 * x + flip[x] < end) x = 2 * x + flip[x];
    while (x > 0) {
      join(a, flip, 0, x);
      x = Math.floor(x / 2);
    }
    $(`最大の ${a[end]} を末尾へ送り、左の枝を下から根と合わせ直した。`, Tree("弱ヒープ", $up, { d: range(n).filter((k) => k >= end), s: 0 }, { names: a }));
  }
  [a[0], a[1]] = [a[1], a[0]];
  $("最後の 2 つを入れ替えて、整列が終わった。", Tree("弱ヒープ", $up, { d: range(n) }, { names: a }));
  return a;
}

export const card: Card = {
  id: "weak-heap-sort",
  name: "弱ヒープソート",
  category: "ソート",
  sub: "比較ベース",
  cost: "O(n log n)",
  summary: "左の子との大小を決めない「弱いヒープ」で、比較の回数を減らすヒープソート。",
  about: [
    "二分ヒープは、1 段沈めるのに 2 回比べる。弱ヒープは「右の部分木だけが親以下」とゆるめて、どちらが右かを 1 ビットの印で入れ替えられるようにした。1 段 1 回の比較で済み、比較の総数が理論の下限に近づく。",
  ],
  steps: [
    "各節に印 r を付け、左右の子を入れ替えたことにできるようにする",
    "後ろの節から、特別な祖先(自分が右の部分木に入る最初の親)と比べて合わせる",
    "根(最大)を末尾へ送り、残りの左の枝を下から順に根と合わせ直す",
  ],
  traits: [
    "比較の回数: 多くても n⌈log₂ n⌉ − 2^⌈log₂ n⌉ + n − 1 回",
    "場所: 要素ごとに 1 ビットだけ余分に使う",
    "安定性: 安定ではない",
  ],
  input: () => [[4, 9, 2, 7, 5, 1, 8, 3]],
  main: weakHeapSort,
  check: (out: int[], a: int[]) => eq(out, sorted(a)),
};
