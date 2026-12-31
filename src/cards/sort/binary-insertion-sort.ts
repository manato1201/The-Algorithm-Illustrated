import { $, Bars, eq, range, sorted, type Card, type int } from "../kit.ts";

function binaryInsertionSort(a: int[]): int[] {
  $("先頭の 1 個は、それだけで整列済み。", Bars("配列", a, { d: 0 }));
  for (let i = 1; i < a.length; i++) {
    const x = a[i];
    let lo = 0, hi = i;
    // 入れる位置を二分探索で決める
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      $(`${x} の位置を探す。真ん中の ${a[mid]} と比べると、${a[mid] <= x ? "もっと右" : "ここか左"}。`, Bars("配列", a, { d: range(i), p: i, c: mid }, { lo, hi }), { 比較の範囲: `${lo}〜${hi}` });
      if (a[mid] <= x) lo = mid + 1;
      else hi = mid;
    }
    for (let j = i; j > lo; j--) a[j] = a[j - 1];
    a[lo] = x;
    $(`${x} を ${lo} 番目に入れ、後ろを 1 つずつ右へずらした。`, Bars("配列", a, { d: range(i + 1), s: lo }));
  }
  return a;
}

export const card: Card = {
  id: "binary-insertion-sort",
  name: "二分挿入ソート",
  category: "ソート",
  sub: "比較ベース",
  cost: "比較 O(n log n)・移動 O(n²)",
  summary: "入れる位置を二分探索で決めてから、まとめて右へずらす挿入ソート。",
  about: [
    "挿入ソートは、整列済みの部分に新しい値を入れる位置を、右から順に比べて探す。整列済みなら二分探索が使えるはずだ、という発想で比較の回数を減らしたのがこの方法。文字列や構造体のように「比べる」ことが高くつくデータで効く。",
  ],
  steps: [
    "先頭の 1 個を、整列済みの部分とみなす",
    "次の値を取り出し、整列済みの部分の中で入れる位置を二分探索する",
    "その位置から右を 1 つずつずらして、空いた所に入れる",
    "最後の値まで繰り返す",
  ],
  traits: [
    "比較の回数: 1 個につき log₂ i 回ほどで済み、全体で O(n log n)",
    "移動の回数: ずらす手間は減らないので、全体では O(n²) のまま",
    "安定性: 同じ値の「右側」に入れれば、元の順番が保たれる",
    "使いどころ: TimSort が、短い区間を整えるときに使っている",
  ],
  legend: { c: "比べる真ん中", s: "ずらした・入れた", p: "入れる値", d: "整列済み" },
  input: () => [[7, 3, 9, 5, 1, 8, 5, 2]],
  main: binaryInsertionSort,
  check: (out: int[], a: int[]) => eq(out, sorted(a)),
};
