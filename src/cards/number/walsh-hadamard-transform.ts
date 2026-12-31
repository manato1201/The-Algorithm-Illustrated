import { $, Cells, range, type Card, type int } from "../kit.ts";

function wht(x: int[]): void {
  for (let half = 1; half < x.length; half *= 2) {
    for (let s = 0; s < x.length; s += 2 * half) {
      for (let i = s; i < s + half; i++) {
        const u = x[i], v = x[i + half];
        x[i] = u + v;
        x[i + half] = u - v;
      }
    }
    $(`間を ${half} あけた 2 つを、和と差に置きかえた。`, Cells("変換中の列", x, { c: range(x.length).filter((i) => i & half) }));
  }
}
function xorConvolution(a: int[], b: int[]): int[] {
  const x = [...a], y = [...b], n = a.length;
  $("2 つの列を、それぞれ変換する。", Cells("列 A", a), Cells("列 B", b), Cells("変換中の列", x));
  wht(x);
  wht(y);
  for (let i = 0; i < n; i++) x[i] *= y[i];
  $("変換した 2 つを、同じ番号どうしで掛けた。", Cells("変換中の列", x, { c: range(n) }));
  wht(x);
  for (let i = 0; i < n; i++) x[i] = Math.floor(x[i] / n);
  $(`もう一度変換して ${n} で割ると、答えになる。`, Cells("変換中の列", x, { d: range(n) }));
  return x;
}

export const card: Card = {
  id: "walsh-hadamard-transform",
  name: "高速ウォルシュ・アダマール変換",
  category: "数論・暗号",
  sub: "高速演算",
  cost: "O(n log n)",
  summary: "足し算と引き算だけの変換で、番号の排他的論理和についての畳み込みを速くする。",
  about: [
    "「番号の和」でまとめる畳み込みはフーリエ変換で速くなる。「番号の排他的論理和」でまとめたいときは、根の代わりに +1 と −1 だけを使う。掛け算がいらないので、とても速い。",
  ],
  steps: [
    "長さ 2, 4, 8, … の組に分ける",
    "組の前半と後半を、和と差に置きかえる",
    "2 つの列の変換を掛け合わせ、もう一度変換して n で割る",
  ],
  traits: [
    "計算量: 足し引きだけで O(n log n)",
    "もとに戻す: 同じ変換をもう一度して n で割る",
    "使いどころ: 2 つの集まりから選んだ数の排他的論理和が、何通りあるか",
  ],
  legend: { c: "いま合わせた組", d: "答え" },
  input: () => [[1, 0, 2, 1, 0, 0, 1, 0], [0, 1, 1, 0, 0, 2, 0, 0]],
  main: xorConvolution,
  check: (out: int[], a: int[], b: int[]) => out.every((v, k) => v === range(8).reduce((s, i) => s + a[i] * b[i ^ k], 0)),
};
