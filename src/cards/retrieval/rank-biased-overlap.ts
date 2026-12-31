import { $, Cells, Plot, f, range, series, type Card, type int, type float } from "../kit.ts";

function rbo(a: int[], b: int[], p: float): float {
  let total = 0.0, w = 1.0;
  const $h: number[] = [];
  for (let d = 1; d <= a.length; d++) {
    let same = 0;
    for (let i = 0; i < d; i++) {
      for (let j = 0; j < d; j++) {
        if (a[i] === b[j]) same++;
      }
    }
    total += (w * same) / d;
    const $m = (x: number[], y: number[]) => ({ c: d - 1, d: range(d - 1).filter((i) => y.slice(0, d).includes(x[i])) });
    $h.push((1 - p) * total);
    $(`上から ${d} 件までで、両方にあるのは ${same} 件。割合 ${f(same / d)} に重み ${f(w)} を掛けて足す。`, Cells("順位表 A", a.map((v) => "　ABCDEFGHI"[v]), $m(a, b)), Cells("順位表 B", b.map((v) => "　ABCDEFGHI"[v]), $m(b, a)), Plot("似ている度合い(横は深さ)", { line: { p: [series($h, 1)], i: [[[0, 0], [a.length, 0]], [[0, 1], [a.length, 1]]] } }), { 度合い: f((1 - p) * total, 3) });
    w *= p;
  }
  return (1 - p) * total;
}

export const card: Card = {
  id: "rank-biased-overlap",
  name: "順位のかたより付き重なり(RBO)",
  category: "情報検索・ランキング",
  sub: "スコアリング",
  cost: "O(見る深さ)",
  summary: "2 つの順位表を上から見て、上の方の一致ほど重く数え、長さや中身が違っても似ている度合いを 1 つの数にする。",
  about: [
    "2 つの検索の結果がどれだけ似ているかを知りたい。よく使われる順位の相関は、同じ品が全部そろっていないと計算できず、1 位の違いも 100 位の違いも同じに扱う。2010 年、ウェバーたちは「人は上から見て、確率 p で次へ進む」と考え、上ほど重い比べ方を作った。",
  ],
  steps: [
    "深さ d までの、両方に入っている品の割合を出す",
    "p の (d − 1) 乗を掛けて足す",
    "(1 − p) を掛けて、0〜1 に収める",
  ],
  traits: [
    "p の意味: 0.9 なら、上位 10 件でおよそ 86% の重みになる",
    "長所: 途中までの表でも、片方にしかない品があっても使える",
  ],
  legend: { c: "いまの深さ", d: "両方にある品", p: "足した重み" },
  input: () => [[1, 2, 3, 4, 5, 6, 7], [1, 3, 2, 8, 4, 9, 6], 0.8],
  main: rbo,
  check: (out: float) => out > 0.6 && out < 0.72,
};
