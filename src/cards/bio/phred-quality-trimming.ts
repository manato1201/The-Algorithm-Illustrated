import { $, Bars, Cells, range, type Card, type int } from "../kit.ts";

function trimEnd(q: int[], base: int): int {
  let total = 0, low = 0, cut = q.length;
  const $s: (number | string)[] = q.map(() => "");
  for (let i = q.length - 1; i >= 0; i--) {
    total += q[i] - base;
    $s[i] = total;
    const best = total < low;
    if (best) {
      low = total;
      cut = i;
    }
    if (total > 0) {
      $("合計が + になった。これより左に、もっとよい切り場所はない。", Bars("1 文字ごとの品質", q, { c: i, s: range(cut, q.length) }), Cells("右からの合計(品質 − 基準)", $s, { c: i, s: cut }));
      break;
    }
    $(best ? `品質 ${q[i]} を足すと、合計は ${total}。いちばん小さいので、ここを切り場所の候補にする。` : `品質 ${q[i]} は基準より高い。合計は ${total}。`, Bars("1 文字ごとの品質", q, { c: i, s: range(i + 1, q.length).filter((k) => k >= cut) }), Cells("右からの合計(品質 − 基準)", $s, { c: i }));
  }
  $(`${cut} 番から右を切り落とす。`, Bars("1 文字ごとの品質", q, { d: range(cut), s: range(cut, q.length) }));
  return cut;
}

export const card: Card = {
  id: "phred-quality-trimming",
  name: "品質によるトリミング",
  category: "バイオインフォマティクス",
  sub: "ゲノムアセンブリ",
  cost: "O(n)",
  summary: "読み取りの確かさが低い端を、合計が最も小さくなる所で切り落とす。",
  about: [
    "DNA を読む機械は、終わりに近づくほど間違いが増える。1998 年、グリーンの作った Phred は、1 文字ごとに間違いの確率を「Q20 = 100 回に 1 回」のように数で付けた。低い所で単純に切ると 1 つの外れで切れてしまうので、足し合わせて最もよい切り場所を選ぶ。",
  ],
  steps: [
    "右端から順に「品質 − 基準」を足していく",
    "合計が最も小さくなった場所を覚える",
    "そこから右を切り落とす",
  ],
  traits: [
    "計算量: 長さに比例",
    "Q の意味: Q = −10 × log₁₀(間違いの確率)",
  ],
  legend: { c: "いま足した所", s: "切り落とす所", d: "残す所" },
  input: () => [[35, 38, 36, 34, 37, 30, 33, 28, 12, 25, 18, 9, 21, 7, 5], 20],
  main: trimEnd,
  check: (out: int) => out === 8,
};
