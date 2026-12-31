import { $, Cells, Tree, eq, range, sorted, type Card, type int } from "../kit.ts";

const $up = (n: number) => range(n).map((i) => (i ? Math.floor((i - 1) / 3) : -1));
function sink(a: int[], start: int, size: int): void {
  let i = start;
  while (3 * i + 1 < size) {
    let big = 3 * i + 1;
    for (let c = 3 * i + 2; c <= Math.min(3 * i + 3, size - 1); c++) {
      if (a[c] > a[big]) big = c;
    }
    if (a[i] >= a[big]) return;
    [a[i], a[big]] = [a[big], a[i]];
    $(`${a[big]} を、3 つの子の中で最大の ${a[i]} と入れ替えて沈める。`, Tree("ヒープ", $up(a.length), { s: [i, big], d: range(a.length).filter((k) => k >= size) }, { names: a }), Cells("配列", a, { s: [i, big], d: range(a.length).filter((k) => k >= size) }));
    i = big;
  }
}
function heapSort3(a: int[]): int[] {
  const b = [...a], n = b.length;
  $("配列を、子が 3 つの木と見る。", Tree("ヒープ", $up(n), undefined, { names: b }), Cells("配列", b));
  for (let i = Math.floor((n - 2) / 3); i >= 0; i--) sink(b, i, n);
  for (let end = n - 1; end > 0; end--) {
    [b[0], b[end]] = [b[end], b[0]];
    $(`根の ${b[end]} が最大。末尾に置いて決まり。`, Tree("ヒープ", $up(n), { s: 0, d: range(n).filter((k) => k >= end) }, { names: b }), Cells("配列", b, { s: 0, d: range(n).filter((k) => k >= end) }));
    sink(b, 0, end);
  }
  return b;
}

export const card: Card = {
  id: "d-ary-heap-sort",
  name: "3 分木ヒープソート",
  category: "ソート",
  sub: "比較ベース",
  cost: "O(n log n)",
  summary: "子を 3 つ持つヒープを使うヒープソート。木が浅くなる。",
  about: [
    "二分ヒープの子を 2 つから 3 つ以上に増やすと、木の高さが減って、値を沈める段数が少なくなる。そのぶん 1 段で比べる子が増える。並んだ子はメモリの上で隣り合うので、キャッシュに乗りやすい。",
  ],
  steps: [
    "配列を「親 i の子は 3i+1, 3i+2, 3i+3」の木と見る",
    "後ろの親から順に沈めて、親が子以上になるようにする",
    "根(最大)を末尾と入れ替え、ヒープを 1 つ縮める",
    "新しい根を沈める。これを繰り返す",
  ],
  traits: [
    "計算量: O(n log n)。段数は log₃ n、1 段の比較は 3 回",
    "使い分け: 入れる操作が多い優先度つきキューでは、子を増やすほど有利",
    "安定性: 安定ではない",
  ],
  input: () => [[5, 9, 3, 7, 1, 8, 6, 2, 4]],
  main: heapSort3,
  check: (out: int[], a: int[]) => eq(out, sorted(a)),
};
