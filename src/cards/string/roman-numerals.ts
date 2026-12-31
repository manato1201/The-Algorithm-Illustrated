import { $, Cells, Table, range, str, type Card, type int } from "../kit.ts";

function roman(n: int): str {
  const value = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1];
  const sign: str[] = ["M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"];
  let left = n, out = "";
  for (let i = 0; i < value.length; i++) {
    while (left >= value[i]) {
      left -= value[i];
      out += sign[i];
      $(`${left + value[i]} から ${value[i]} を引いて「${sign[i]}」と書く。残りは ${left}。`, Table("記号の表", [value, sign], { c: [[0, i], [1, i]], p: range(i).flatMap((k) => [[0, k], [1, k]]) }, ["値", "記号"]), Cells("書いた数", [...out], { d: range(out.length) }), { 残り: left });
    }
  }
  return out;
}

export const card: Card = {
  id: "roman-numerals",
  name: "ローマ数字への変換",
  category: "文字列",
  sub: "回文・圧縮その他",
  cost: "O(文字数)",
  summary: "大きい記号から引けるだけ引き、4 や 9 は「引き算の組」を記号として混ぜておくことで、決まり通りの書き方にする。",
  about: [
    "古代ローマでは、足し算だけで書いていた時代が長く、4 を IIII と書いた時計もある。いまの「IV は 5 から 1 を引く」書き方は、中世より後に広まった。例外に見える 900・400・90・40・9・4 を最初から表に入れておけば、特別な場合分けがいらなくなる。",
  ],
  steps: [
    "記号と値を、大きい順の表にする(引き算の組も入れる)",
    "引けるうちは引いて、記号を書く",
    "0 になったら終わり",
  ],
  traits: [
    "読むとき: 右の記号より小さければ引き、そうでなければ足す",
    "範囲: ふつうの書き方では 3999 まで",
  ],
  legend: { c: "いま使った記号", d: "書いた記号", p: "使い終わった記号" },
  input: () => [3749],
  main: roman,
  check: (out: str) => out === "MMMDCCXLIX",
};
