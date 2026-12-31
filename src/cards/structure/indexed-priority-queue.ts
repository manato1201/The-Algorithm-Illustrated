import { $, Cells, Tree, eq, fill, range, type Card, type int, type Marks } from "../kit.ts";

function siftUp(heap: int[], where: int[], cost: int[], start: int): void {
  let i = start;
  while (i > 0) {
    const p = Math.floor((i - 1) / 2);
    if (cost[heap[p]] <= cost[heap[i]]) break;
    [heap[i], heap[p]] = [heap[p], heap[i]];
    where[heap[i]] = i;
    where[heap[p]] = p;
    i = p;
  }
}
function indexedQueue(cost: int[], changes: int[][]): int[] {
  const heap: int[] = [], where = fill(cost.length, -1), out: int[] = [];
  const $see = (m: Marks) => Tree("ヒープ(番号と優先度)", heap.map((_, i) => (i ? Math.floor((i - 1) / 2) : -1)), m, { names: heap.map((v) => `${v}番`), sub: heap.map((v) => cost[v]) }), $w = (m: Marks) => Cells("番号 → ヒープの場所", where.map((v) => (v < 0 ? "" : v)), m);
  for (let v = 0; v < cost.length; v++) {
    heap.push(v);
    where[v] = v;
    siftUp(heap, where, cost, v);
  }
  $("6 個を全部入れた。下の表で、番号からヒープの場所が分かる。", $see({ d: 0 }), $w({}));
  for (const [v, c] of changes) {
    $(`${v} 番の優先度を ${cost[v]} から ${c} に下げる。表から、場所は ${where[v]} だと分かる。`, $see({ c: where[v] }), $w({ c: v }));
    cost[v] = c;
    siftUp(heap, where, cost, where[v]);
    $(`上へ動かして、場所は ${where[v]} になった。`, $see({ s: where[v] }), $w({ s: v }));
  }
  for (let t = 0; t < 4; t++) {
    const top = heap[0], last = heap.pop()!;
    where[top] = -1;
    out.push(top);
    heap[0] = last;
    where[last] = 0;
    let i = 0;
    while (2 * i + 1 < heap.length) {
      let c = 2 * i + 1;
      if (c + 1 < heap.length && cost[heap[c + 1]] < cost[heap[c]]) c++;
      if (cost[heap[i]] <= cost[heap[c]]) break;
      [heap[i], heap[c]] = [heap[c], heap[i]];
      where[heap[i]] = i;
      where[heap[c]] = c;
      i = c;
    }
    $(`${top} 番を取り出した。`, $see({ d: 0 }), $w({}), Cells("取り出した順", out, { d: range(out.length) }));
  }
  return out;
}

export const card: Card = {
  id: "indexed-priority-queue",
  name: "番号付き優先度付きキュー",
  category: "データ構造",
  sub: "木構造",
  cost: "O(log n)",
  summary: "中に入っているものの優先度を、番号で指して後から変えられるヒープ。",
  about: [
    "ふつうのヒープは、途中の値を下げたくても、その場所が分からない。「何番のものが、ヒープのどこにいるか」の表をもう 1 枚持てば、すぐに見つけて動かせる。ダイクストラ法で、同じ点を何度も入れずに済む。",
  ],
  steps: [
    "ヒープには番号を入れ、比べるときは優先度の表を見る",
    "入れ替えるたびに「番号 → 場所」の表も直す",
    "優先度を下げたら、その場所から上へ動かす",
  ],
  traits: [
    "計算量: 追加・取り出し・優先度の変更が O(log n)",
    "代わりの方法: 何度も入れて、古いものは取り出すときに捨てる",
  ],
  legend: { c: "優先度を変えた", s: "入れ替えた", d: "いちばん小さい" },
  input: () => [[40, 10, 30, 60, 50, 20], [[3, 5], [0, 15]]],
  main: indexedQueue,
  check: (out: int[]) => eq(out, [3, 1, 0, 5]),
};
