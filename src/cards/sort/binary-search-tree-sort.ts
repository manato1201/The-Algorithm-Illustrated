import { $, Cells, Tree, eq, range, sorted, type Card, type int } from "../kit.ts";

function walk(v: int, key: int[], left: int[], right: int[], out: int[]): void {
  if (v < 0) return;
  walk(left[v], key, left, right, out);
  out.push(key[v]);
  $(`左がすべて済んだので、${key[v]} を取り出す。`, Tree("木", $parent, { d: range(key.length).filter((i) => out.includes(key[i])), s: v }, { names: key }), Cells("取り出した順", out, { s: out.length - 1 }));
  walk(right[v], key, left, right, out);
}
let $parent: int[] = [];
function treeSort(a: int[]): int[] {
  const key: int[] = [], left: int[] = [], right: int[] = [];
  $parent = [];
  for (const x of a) {
    const node = key.length;
    key.push(x);
    left.push(-1);
    right.push(-1);
    let v = 0, from = -1;
    const $path: int[] = [];
    // 根から下りて、空いている所を探す
    while (v !== node && v >= 0) {
      from = v;
      $path.push(v);
      v = x < key[v] ? left[v] : right[v];
    }
    if (from >= 0 && x < key[from]) left[from] = node;
    else if (from >= 0) right[from] = node;
    $parent.push(from);
    $(from < 0 ? `${x} を根にする。` : `${x} は ${key[from]} より${x < key[from] ? "小さいので左" : "大きいので右"}に付く。`, Tree("木", $parent, { c: $path, s: node }, { names: key }));
  }
  const out: int[] = [];
  walk(0, key, left, right, out);
  return out;
}

export const card: Card = {
  id: "binary-search-tree-sort",
  name: "二分探索木ソート",
  category: "ソート",
  sub: "比較ベース",
  cost: "平均 O(n log n)・最悪 O(n²)",
  summary: "値を二分探索木に順に入れ、左・自分・右の順にたどって取り出すソート。",
  about: [
    "「木に入れて、順にたどる」だけで整列ができることを示す、いちばん素直な木のソート。クイックソートと同じ比較を、木の形で行っていると見ることもできる(根が最初の基準値にあたる)。",
  ],
  steps: [
    "根から、入れる値が小さければ左、そうでなければ右へ進む",
    "空いている所に着いたら、そこに新しい節を付ける",
    "すべて入れたら、左の部分木・自分・右の部分木の順にたどる",
    "たどった順に並べると、整列した列になる",
  ],
  traits: [
    "計算量: 平均 O(n log n)。整列済みの入力では木が一本に伸び、O(n²) になる",
    "場所: 節ごとに左右の番号が要るので O(n)",
    "安定性: 同じ値を右へ送れば、元の順番が保たれる",
    "改良: 赤黒木などの平衡木にすると、最悪でも O(n log n)",
  ],
  legend: { c: "通った節", s: "付けた節", d: "取り出した節" },
  input: () => [[50, 30, 70, 20, 40, 60, 80, 35]],
  main: treeSort,
  check: (out: int[], a: int[]) => eq(out, sorted(a)),
};
