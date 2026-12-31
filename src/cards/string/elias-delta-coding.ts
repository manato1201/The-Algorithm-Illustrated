import { $, Cells, eq, range, str, type Card, type int } from "../kit.ts";

function binary(v: int): str {
  let out = "", x = v;
  while (x > 0) {
    out = (x % 2 === 1 ? "1" : "0") + out;
    x = Math.floor(x / 2);
  }
  return out;
}
function eliasDelta(values: int[]): str[] {
  const out: str[] = [];
  for (const v of values) {
    const bits = binary(v), size = binary(bits.length);
    let word = "";
    for (let i = 1; i < size.length; i++) word += "0";
    const $z = size.length - 1;
    $(`${v} は 2 進数で ${bits}。桁数は ${bits.length} で、その 2 進数は ${size}。`, Cells("数", values, { c: out.length }), Cells("符号", [..."0".repeat($z)], { p: range($z) }));
    word += size + bits.slice(1);
    out.push(word);
    $(`桁数 ${size} と、先頭の 1 を除いた ${bits.slice(1) || "(なし)"} を並べて ${word}。`, Cells("符号", [...word], { p: range($z), c: range(size.length).map((i) => $z + i), d: range(bits.length - 1).map((i) => $z + size.length + i) }), Cells("できた符号", out));
  }
  return out;
}

export const card: Card = {
  id: "elias-delta-coding",
  name: "Elias delta 符号",
  category: "文字列",
  sub: "回文・圧縮その他",
  cost: "O(log n)",
  summary: "数の桁数も短く書いて、大きな数をガンマ符号より短くする符号。",
  about: [
    "終わりの印がなくても、続けて書いた数を切り分けられる符号がほしい。ガンマ符号は桁数を 0 の並びで書くので、大きな数で長くなる。デルタ符号は、桁数そのものをガンマ符号で書く。1975 年にイライアスが示した。",
  ],
  steps: [
    "数を 2 進数にし、桁数 L を数える",
    "L をガンマ符号で書く(L の桁数 − 1 個の 0 と、L の 2 進数)",
    "最後に、もとの数の 2 進数から先頭の 1 を除いて書く",
  ],
  traits: [
    "長さ: log n + 2 log log n ほど",
    "ガンマより短くなるのは: 32 以上の数",
    "使いどころ: 転置インデックスの番号の差",
  ],
  legend: { p: "桁数の桁数を表す 0", c: "桁数", d: "数の残りのビット" },
  input: () => [[1, 3, 10, 17, 100]],
  main: eliasDelta,
  check: (out: str[]) => eq(out, ["1", "0101", "00100010", "001010001", "00111100100"]),
};
