import { $, Bars, eq, range, sorted, type Card, type int } from "../kit.ts";

function mergeSortBottomUp(a: int[]): int[] {
  const n = a.length;
  let width = 1;
  $("1 個ずつの列は、どれも整列済み。", Bars("配列", a), { 幅: 1 });
  while (width < n) {
    const out: int[] = [];
    for (let lo = 0; lo < n; lo += 2 * width) {
      const mid = Math.min(lo + width, n), hi = Math.min(lo + 2 * width, n);
      let i = lo, j = mid;
      while (i < mid || j < hi) {
        if (j >= hi || (i < mid && a[i] <= a[j])) {
          out.push(a[i]);
          i++;
        } else {
          out.push(a[j]);
          j++;
        }
      }
      $(`${lo}〜${mid - 1} と ${mid}〜${hi - 1} を混ぜて、長さ ${hi - lo} の列にした。`, Bars("配列", a, { c: range(n).filter((k) => k >= lo && k < mid), p: range(n).filter((k) => k >= mid && k < hi) }), Bars("混ぜた列", out, { s: range(out.length).filter((k) => k >= lo) }));
    }
    a = out;
    width *= 2;
    $(`幅が ${width} になった。`, Bars("配列", a, { d: width >= n ? range(n) : [] }), { 幅: width });
  }
  return a;
}

export const card: Card = {
  id: "bottom-up-merge-sort",
  name: "ボトムアップマージソート",
  category: "ソート",
  sub: "比較ベース",
  cost: "O(n log n)",
  summary: "長さ 1 の列から始めて、隣どうしを混ぜながら長さを倍にしていくマージソート。",
  about: [
    "ふつうのマージソートは、半分に分ける再帰で書く。分けるだけの作業は値を動かさないので、最初から「長さ 1 の整列済みの列」が並んでいると見れば、再帰なしで書ける。リンクリストや外部記憶のソートの基本形。",
  ],
  steps: [
    "幅を 1 にする。1 個だけの列は整列済み",
    "隣り合う幅ずつの 2 つの列を、小さい方から順に取って混ぜる",
    "端まで済んだら幅を 2 倍にする",
    "幅が全体の長さ以上になったら終わり",
  ],
  traits: [
    "計算量: 幅を倍にするのが log₂ n 回、1 回に全部を動かすので O(n log n)",
    "再帰: 使わないので、呼び出しの深さを気にしなくてよい",
    "安定性: 等しいとき左から取れば安定",
  ],
  input: () => [[8, 3, 5, 1, 9, 6, 2, 7]],
  main: mergeSortBottomUp,
  check: (out: int[], a: int[]) => eq(out, sorted(a)),
};
