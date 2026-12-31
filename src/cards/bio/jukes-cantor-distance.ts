import { $, Plot, Table, chars, curve, f, near, str, type Card, type float } from "../kit.ts";

function jukesCantor(s: str, t: str): float {
  const a = chars(s), b = chars(t);
  let diff = 0;
  const $bad: number[] = [];
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) {
      diff++;
      $bad.push(i);
      $(`${i} 番は「${a[i]}」と「${b[i]}」で違う。`, Table("2 つの配列", [a, b], { s: $bad.slice(0, -1).flatMap((k) => [[0, k], [1, k]]), c: [[0, i], [1, i]] }), { 違う数: diff });
    }
  }
  const p = diff / a.length;
  $(`${a.length} か所のうち ${diff} か所が違う。見えている割合は ${f(p)}。`, Table("2 つの配列", [a, b], { s: $bad.flatMap((k) => [[0, k], [1, k]]) }), { 違う数: diff });
  const d = -0.75 * Math.log(1 - (4 * p) / 3);
  $(`隠れた変化を補うと、本当の変化は ${f(d, 3)}。見えている割合より大きい。`, Plot("違いの割合(横)と、本当の変化の回数(縦)", { line: { i: [[[0, 0], [0.7, 0.7]]], p: [curve((x) => -0.75 * Math.log(1 - (4 * x) / 3), 0, 0.7, 50)] }, pt: { d: [[p, d]] } }), { 違う数: diff });
  return d;
}

export const card: Card = {
  id: "jukes-cantor-distance",
  name: "ジュークス・カンター距離",
  category: "バイオインフォマティクス",
  sub: "系統樹・クラスタリング",
  cost: "O(n)",
  summary: "配列の違いの割合から、見えない重ね書きの変化を補正して、本当の進化の距離を見積もる。",
  about: [
    "2 つの DNA を比べて 30% が違っていても、変化が 30% 起きたとは限らない。同じ場所が 2 度変わると、違いは 1 つにしか見えないからだ。1969 年、ジュークスとカンターは、どの文字へも同じ割合で変わると考え、隠れた変化を補う式を作った。",
  ],
  steps: [
    "同じ場所どうしを比べ、違う割合 p を求める",
    "d = −3/4 × log(1 − 4p/3) で補正する",
    "d は「1 か所あたりの変化の回数」",
  ],
  traits: [
    "限界: p が 3/4 に近づくと、でたらめな並びと見分けがつかない",
    "発展: 変わりやすさの違いを入れた木村の 2 変数モデル",
  ],
  legend: { s: "違う場所", c: "いま比べた所", d: "補正した距離" },
  input: () => ["GATTACAGATTACAGCATCA", "GACTACAGTTTACGGCATCT"],
  main: jukesCantor,
  check: (out: float) => near(out, -0.75 * Math.log(1 - (4 * 0.2) / 3)),
};
