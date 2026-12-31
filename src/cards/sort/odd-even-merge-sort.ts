import { $, Bars, Table, eq, range, sorted, type Card, type int } from "../kit.ts";

function oddEvenMergeSort(a: int[]): int[] {
  const n = a.length;
  let p = 1;
  while (p < n) {
    let k = p;
    while (k >= 1) {
      const $done: int[][] = [], $hit: int[] = [];
      for (let j = k % p; j + k < n; j += 2 * k) {
        for (let i = 0; i < k; i++) {
          const x = i + j, y = x + k;
          // 同じかたまりの中の組だけを比べる
          if (y < n && Math.floor(x / (2 * p)) === Math.floor(y / (2 * p))) {
            $done.push([x, y]);
            if (a[x] > a[y]) $hit.push(x, y);
            if (a[x] > a[y]) [a[x], a[y]] = [a[y], a[x]];
          }
        }
      }
      $(`距離 ${k} の ${$done.length} 組を同時に比べ、${$hit.length / 2} 組を入れ替えた。`, Bars("配列", a, { c: $done.flat(), s: $hit }), Table("比べた組", [$done.map((d) => d[0]), $done.map((d) => d[1])], undefined, ["左", "右"]), { 列の長さ: 2 * p });
      k = Math.floor(k / 2);
    }
    p *= 2;
  }
  $("最後の段まで済んだ。", Bars("配列", a, { d: range(n) }));
  return a;
}

export const card: Card = {
  id: "odd-even-merge-sort",
  name: "バッチャー奇偶マージソート",
  category: "ソート",
  sub: "比較ベース",
  cost: "O(log² n) 段(並列)",
  summary: "偶数番と奇数番を別々に混ぜ、最後に隣どうしを直す整列ネットワーク。",
  about: [
    "比べる組が入力の値によらず決まっている「整列ネットワーク」の代表。1968 年にケン・バッチャーが発表した。同じ段の比較は互いに関係しないので、回路や GPU で一度に行える。",
  ],
  steps: [
    "長さ 2 の組から始めて、整列済みの列の長さを倍にしていく",
    "混ぜるときは、離れた距離 k の組を比べ、k を半分にしながら続ける",
    "どの段でも、比べる 2 か所は決まっていて、逆順なら入れ替えるだけ",
  ],
  traits: [
    "比較の数: O(n log² n)。ふつうのソートより多い",
    "段の数: n=8 で 6 段。並列なら段の数だけの時間で済む",
    "制限: 長さは 2 のべき乗にそろえる",
  ],
  input: () => [[7, 2, 6, 3, 8, 1, 5, 4]],
  main: oddEvenMergeSort,
  check: (out: int[], a: int[]) => eq(out, sorted(a)),
};
