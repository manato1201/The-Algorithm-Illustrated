import { $, Bars, Cells, Table, eq, fill, maxOf, range, sorted, type Card, type int } from "../kit.ts";

function proxmapSort(a: int[]): int[] {
  const n = a.length, top = maxOf(a) + 1;
  const count = fill(n, 0), start = fill(n, 0);
  for (const x of a) count[Math.floor((x * n) / top)]++;
  let pos = 0;
  for (let b = 0; b < n; b++) {
    start[b] = pos;
    pos += count[b];
  }
  $("値の大きさからバケツを決めて数え、始まりの位置を求めた。", Bars("入力", a), Table("バケツ", [count, start], undefined, ["数", "始まり"], range(n)));
  const out = fill(n, -1);
  for (const x of a) {
    const b = Math.floor((x * n) / top), first = start[b];
    let i = first;
    while (out[i] >= 0 && out[i] <= x) i++;
    let end = i;
    while (out[end] >= 0) end++;
    for (let k = end; k > i; k--) out[k] = out[k - 1];
    out[i] = x;
    $(`${x} はバケツ ${b}。${first} 番から見て、${i} 番に入れた。`, Bars("入力", a, { c: a.indexOf(x) }), Table("バケツ", [count, start], { c: [[0, b], [1, b]] }, ["数", "始まり"], range(n)), Cells("結果", out.map((v) => (v < 0 ? null : v)), { s: i }));
  }
  return out;
}

export const card: Card = {
  id: "proxmap-sort",
  name: "プロックスマップソート",
  category: "ソート",
  sub: "非比較ベース",
  cost: "平均 O(n)",
  summary: "各バケツの始まりの位置を先に計算し、1 本の配列の中で直接そこへ入れるソート。",
  about: [
    "バケツソートは、バケツごとの入れ物を用意する。入る数を先に数えれば「どのバケツがどこから始まるか」が分かり、1 本の配列だけで済む。その始まりの位置(近接地図)から、挿入ソートで少しずらして入れる。",
  ],
  steps: [
    "値から、おおよその行き先(バケツ番号)を計算する",
    "バケツごとの数を数え、始まりの位置を足し算で求める",
    "値を始まりの位置から見て、ふさがっていれば大小を見ながら右へずらして入れる",
  ],
  traits: [
    "計算量: 値がほどよく散らばっていれば平均 O(n)",
    "弱い所: 同じバケツに集まると、挿入ソートと同じ O(n²)",
    "考え方: 「行き先を計算で当てる」のは、補間探索やフラッシュソートと同じ",
  ],
  input: () => [[37, 12, 85, 44, 9, 61, 58, 23]],
  main: proxmapSort,
  check: (out: int[], a: int[]) => eq(out, sorted(a)),
};
