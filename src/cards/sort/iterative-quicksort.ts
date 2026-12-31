import { $, Bars, Cells, eq, range, sorted, type Card, type int } from "../kit.ts";

function quickSortStack(a: int[]): int[] {
  const stack: int[][] = [[0, a.length - 1]];
  while (stack.length > 0) {
    const [lo, hi] = stack.pop()!;
    // 右端を基準にして、小さい値を左へ集める
    const pivot = a[hi];
    let p = lo;
    for (let i = lo; i < hi; i++) {
      if (a[i] < pivot) {
        [a[i], a[p]] = [a[p], a[i]];
        p++;
      }
    }
    [a[p], a[hi]] = [a[hi], a[p]];
    const left = [lo, p - 1], right = [p + 1, hi], small = p - lo < hi - p;
    const first = small ? right : left, last = small ? left : right;
    if (first[0] < first[1]) stack.push(first);
    if (last[0] < last[1]) stack.push(last);
    $(`${lo}〜${hi} を ${pivot} で分けた。${pivot} は ${p} 番で決まり。`, Bars("配列", a, { d: p, c: range(a.length).filter((k) => k >= lo && k <= hi && k !== p) }), Cells("これから分ける範囲", stack, { s: stack.length - 1 }));
  }
  $("積んだ範囲がなくなった。", Bars("配列", a, { d: range(a.length) }));
  return a;
}

export const card: Card = {
  id: "iterative-quicksort",
  name: "再帰なしのクイックソート",
  category: "ソート",
  sub: "比較ベース",
  cost: "平均 O(n log n)",
  summary: "これから分ける範囲を、自分でスタックに積むクイックソート。",
  about: [
    "再帰で書くと、悪い入力では呼び出しが深くなってスタックがあふれる。範囲を自分で積めば、深さを管理できる。大きい方を先に積み、小さい方から片づけると、積む数は log₂ n 個ほどで収まる。",
  ],
  steps: [
    "全体の範囲をスタックに積む",
    "範囲を 1 つ取り出し、基準で左右に分ける",
    "長さ 2 以上の側を積む。短い方が上に来るようにする",
    "スタックが空になったら終わり",
  ],
  traits: [
    "積む数: 短い方を先に処理すると、多くても log₂ n 組",
    "計算量: 分け方はふつうのクイックソートと同じ",
    "使いどころ: 再帰を避けたい組み込みや、GPU の実装",
  ],
  input: () => [[6, 3, 8, 2, 9, 1, 7, 5]],
  main: quickSortStack,
  check: (out: int[], a: int[]) => eq(out, sorted(a)),
};
