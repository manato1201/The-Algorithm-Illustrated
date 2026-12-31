import { $, Graph, eq, fill, range, sorted, type Card, type int, type Marks } from "../kit.ts";

function binomialHeap(a: int[]): int[] {
  const parent = fill(a.length, -1), slot = fill(8, -1);
  const $see = (n: number, m: Marks) => Graph("木の集まり", n, range(n).filter((v) => parent[v] >= 0).map((v) => [parent[v], v]), m, undefined, { dir: true, names: a, xy: range(n).map((v) => { const kids = (u: number): number[] => range(n).filter((w) => parent[w] === u), wide = (u: number): number => Math.max(1, kids(u).reduce((t, w) => t + wide(w), 0)), up = (u: number): number => (parent[u] < 0 ? 0 : 1 + up(parent[u])), left = (u: number): number => { const p = parent[u], sib = p < 0 ? range(n).filter((w) => parent[w] < 0) : kids(p); return (p < 0 ? 0 : left(p)) + sib.filter((w) => w < u).reduce((t, w) => t + wide(w), 0); }; return [(left(v) + wide(v) / 2) / 8, up(v) / 3]; }) });
  for (let i = 0; i < a.length; i++) {
    let t = i, k = 0;
    $(`${a[i]} を、大きさ 1 の木として加える。`, $see(i + 1, { c: i, d: slot.filter((v) => v >= 0) }));
    while (slot[k] >= 0) {
      const u = slot[k];
      slot[k] = -1;
      const top = a[t] < a[u] ? t : u, low = top === t ? u : t;
      parent[low] = top;
      t = top;
      k++;
      $(`大きさ ${2 ** (k - 1)} の木が 2 本。${a[low]} を ${a[top]} の下につなぎ、大きさ ${2 ** k} にする。`, $see(i + 1, { s: low, d: top }));
    }
    slot[k] = t;
  }
  const roots: int[] = [];
  for (const v of slot) {
    if (v >= 0) roots.push(a[v]);
  }
  return roots;
}

export const card: Card = {
  id: "binomial-heap",
  name: "二項ヒープ",
  category: "データ構造",
  sub: "木構造",
  cost: "追加・合併 O(log n)",
  summary: "大きさが 1, 2, 4, 8, … の木を持ち、2 進数の足し算のように合わせるヒープ。",
  about: [
    "同じ大きさの木が 2 本あれば、根の大きい方を小さい方の下につなぐだけで 2 倍の木になる。これは 2 進数の繰り上がりと同じ。木の本数は要素数の 2 進数の 1 の数だけなので、いつも log n 本以下になる。1978 年に考えられた。",
  ],
  steps: [
    "新しい値を、大きさ 1 の木として加える",
    "同じ大きさの木が 2 本あれば、根の大きい方を小さい方の子にする",
    "同じ大きさがなくなるまで続ける",
  ],
  traits: [
    "計算量: 追加はならすと O(1)、合併と最小の取り出しは O(log n)",
    "形: k 番の木は、子に k−1, …, 1, 0 番の木を持つ",
    "発展: 合わせる作業を後回しにしたのがフィボナッチヒープ",
  ],
  legend: { c: "新しい値", s: "つながれた根", d: "いまの根" },
  input: () => [[9, 4, 7, 1, 8, 3, 6]],
  main: binomialHeap,
  check: (out: int[]) => eq(sorted(out), [1, 3, 6]),
};
