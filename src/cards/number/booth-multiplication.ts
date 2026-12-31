import { $, Cells, range, type Card, type int } from "../kit.ts";

function booth(a: int, b: int, bits: int): int {
  let total = 0, prev = 0;
  const $b = range(bits).map((i) => (b >> i) & 1), $w: string[] = [];
  $(`${b} を 2 の補数で書き、下の桁から見る。`, Cells("掛ける数のビット(下の桁から)", $b), Cells("すること", $w));
  for (let i = 0; i < bits; i++) {
    const cur = (b >> i) & 1;
    if (cur === 1 && prev === 0) total -= a * (1 << i);
    if (cur === 0 && prev === 1) total += a * (1 << i);
    $w.push(cur === prev ? "なし" : cur ? `−${a}×${1 << i}` : `+${a}×${1 << i}`);
    $(cur === prev ? "前の桁と同じなので、ずらすだけ。" : cur ? "1 の並びが始まったので、引く。" : "1 の並びが終わったので、足す。", Cells("掛ける数のビット(下の桁から)", $b, { c: i, p: i - 1 }), Cells("すること", $w, cur === prev ? undefined : { s: i }), { 合計: total });
    prev = cur;
  }
  return total;
}

export const card: Card = {
  id: "booth-multiplication",
  name: "ブースの乗算",
  category: "数論・暗号",
  sub: "高速演算",
  cost: "O(桁数)",
  summary: "1 が続く部分を「1 回引いて 1 回足す」に置きかえ、足し算の回数を減らす掛け算。",
  about: [
    "7 を掛けるとき、「1 + 2 + 4 倍」ではなく「8 倍から 1 倍を引く」と考えると 2 回で済む。1950 年、机の上の計算機がずらすのは速いが足すのは遅かったことから考えられた。負の数も同じ手順で正しく計算できる。",
  ],
  steps: [
    "掛ける数のビットを、下から 2 つずつ(前の桁といっしょに)見る",
    "1 の並びの始まり(前が 0・いま 1)なら引く",
    "1 の並びの終わり(前が 1・いま 0)なら足す",
  ],
  traits: [
    "計算量: 桁の数だけずらす。足し引きは並びの数の 2 倍",
    "負の数: 2 の補数のまま正しい答えになる",
    "いま: 2 桁ずつ見る改良版が、CPU の掛け算回路で使われる",
  ],
  legend: { c: "いまの桁", p: "前の桁", s: "足し引きした" },
  input: () => [13, -10, 6],
  main: booth,
  check: (out: int, a: int, b: int) => out === a * b,
};
