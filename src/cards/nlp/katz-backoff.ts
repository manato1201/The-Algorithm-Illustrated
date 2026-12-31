import { $, Bars, f, fill, near, range, sum, type Card, type int, type float } from "../kit.ts";

function katz(pair: int[], single: float[], cut: float): float[] {
  const n = pair.length, out: float[] = fill(n, 0.0);
  let total = 0, left = 1.0, rest = 0.0;
  for (const c of pair) total += c;
  $("「青い」の次に来た言葉の回数。3 つは見たことがない。", Bars("2 語のつながりの回数", pair), Bars("1 語だけの出やすさ(%)", single.map((v) => Math.round(v * 100))));
  for (let i = 0; i < n; i++) {
    if (pair[i] > 0) {
      out[i] = (pair[i] - cut) / total;
      left -= out[i];
      $(`見た組なので、${cut} だけ引いて確率にする。(${pair[i]} − ${cut}) ÷ ${total} = ${f(out[i])}。`, Bars("2 語のつながりの回数", pair, { c: i }), Bars("できた確率(%)", out.map((v) => f(v * 100, 1)), { c: i }), { 残りの取り分: f(left, 3) });
    } else rest += single[i];
  }
  for (let i = 0; i < n; i++) {
    if (pair[i] > 0) continue;
    out[i] = (left * single[i]) / rest;
    $(`見ていない組。残りの ${f(left)} を、1 語の出やすさに合わせて配る。${f(out[i], 3)}。`, Bars("1 語だけの出やすさ(%)", single.map((v) => Math.round(v * 100)), { p: i }), Bars("できた確率(%)", out.map((v) => f(v * 100, 1)), { p: i }));
  }
  $("合計は 1 のまま、どの言葉も 0 ではなくなった。", Bars("できた確率(%)", out.map((v) => f(v * 100, 1)), { c: range(n).filter((i) => pair[i]), p: range(n).filter((i) => !pair[i]) }), { 合計: f(sum(out)) });
  return out;
}

export const card: Card = {
  id: "katz-backoff",
  name: "カッツのバックオフ",
  category: "自然言語処理",
  sub: "言語モデル・分散表現",
  cost: "O(語彙の数)",
  summary: "2 語のつながりを見たことがあればそれを使い、なければ 1 語だけの出やすさに下がって考える。",
  about: [
    "長いつながりほど正確だが、見たことのない組が増える。1987 年、カッツは「長い方に証拠があればそれを使い、なければ短い方に戻る(バックオフ)」という決め方を示した。見た組の確率を少し削り、その分を見ていない組に配るので、合計は 1 のまま保たれる。",
  ],
  steps: [
    "見た組の回数から少しだけ引いて、確率にする",
    "引いた分の合計を、残りの取り分とする",
    "見ていない組には、1 語の出やすさに比例して配る",
  ],
  traits: [
    "計算量: 語彙の数に比例",
    "補間との違い: 証拠があるときは、短い方を混ぜない",
  ],
  legend: { c: "見た組", p: "1 語の確率から配った組", s: "引いた分" },
  input: () => [[6, 3, 1, 0, 0, 0], [0.2, 0.1, 0.1, 0.3, 0.2, 0.1], 0.5],
  main: katz,
  check: (out: float[]) => near(sum(out), 1) && out[3] > out[4] && out[4] > out[5],
};
