import { $, Bars, eq, range, sorted, type Card, type int } from "../kit.ts";

function pairInsertionSort(a: int[]): int[] {
  const n = a.length;
  for (let i = 0; i < n; i += 2) {
    if (i + 1 >= n) {
      // 1 個余ったら、ふつうに入れる
      const x = a[i];
      let k = i - 1;
      while (k >= 0 && a[k] > x) {
        a[k + 1] = a[k];
        k--;
      }
      a[k + 1] = x;
    } else {
      const big = Math.max(a[i], a[i + 1]), small = Math.min(a[i], a[i + 1]);
      $(`${small} と ${big} の組を取り出した。`, Bars("配列", a, { d: range(i), p: [i, i + 1] }));
      let k = i - 1;
      while (k >= 0 && a[k] > big) {
        a[k + 2] = a[k];
        k--;
      }
      a[k + 2] = big;
      const $big = k + 2;
      while (k >= 0 && a[k] > small) {
        a[k + 1] = a[k];
        k--;
      }
      a[k + 1] = small;
      $(`${big} を ${$big} 番に入れ、その続きから ${small} を ${k + 1} 番に入れた。`, Bars("配列", a, { d: range(i + 2), s: [k + 1, $big] }));
    }
  }
  return a;
}

export const card: Card = {
  id: "pair-insertion-sort",
  name: "組挿入ソート",
  category: "ソート",
  sub: "比較ベース",
  cost: "O(n²)",
  summary: "2 個ずつ取り出し、大きい方の場所から続けて小さい方を探す挿入ソート。",
  about: [
    "挿入ソートで隣り合う 2 個を別々に入れると、大きい値の列を 2 回ずらすことになる。先に 2 個を比べておけば、大きい方を入れた場所から左だけを見れば小さい方が入る。Java の双軸クイックソートが、短い区間で使っている。",
  ],
  steps: [
    "隣り合う 2 個を取り出し、大小を決める",
    "大きい方より大きい値を、2 つ分ずつ右へずらす",
    "大きい方を入れたら、続きから小さい方を入れる",
  ],
  traits: [
    "比較とずらし: ふつうの挿入ソートの 3 分の 2 ほどに減る",
    "使いどころ: 数十個までの短い区間",
    "安定性: 組の中の扱いをそろえれば安定",
  ],
  input: () => [[6, 2, 8, 5, 1, 9, 4, 3]],
  main: pairInsertionSort,
  check: (out: int[], a: int[]) => eq(out, sorted(a)),
};
