import { $, Cells, Table, eq, range, str, type Card, type int } from "../kit.ts";

function lookAndSay(first: str, rounds: int): str[] {
  const out: str[] = [first];
  while (out.length < rounds) {
    const s = out[out.length - 1];
    let next = "";
    let i = 0;
    while (i < s.length) {
      let j = i;
      while (j < s.length && s[j] === s[i]) j++;
      next += str(j - i);
      next += s[i];
      $(`${out.length} 段目を読む。「${s[i]} が ${j - i} 個」なので、${j - i}${s[i]} と書く。`, Cells("いまの列", [...s], { c: range(j - i).map((k) => i + k) }), Cells("次の列", [...next], { d: [next.length - 2, next.length - 1] }), Table("これまでの列", out.map((v, k) => [k + 1, v]), {}, undefined, ["段", "列"]));
      i = j;
    }
    out.push(next);
  }
  return out;
}

export const card: Card = {
  id: "look-and-say-sequence",
  name: "見て言う数列",
  category: "文字列",
  sub: "回文・圧縮その他",
  cost: "1 段が O(長さ)",
  summary: "「1 が 1 個、2 が 1 個…」と、前の列を声に出して読んだ結果を、次の列として書いていく。",
  about: [
    "1, 11, 21, 1211, 111221 … と続く、なぞなぞのような数列。1986 年、数学者のコンウェイは、これが 92 種類の「元素」に分かれて増えていくことを見つけ、長さが毎回およそ 1.3036 倍になることを証明した。同じ文字の続きを数えるだけの、連長圧縮そのものでもある。",
  ],
  steps: [
    "前の列を左から読む",
    "同じ数字が続く間、数える",
    "「個数」と「数字」を書く",
    "それを次の列にする",
  ],
  traits: [
    "性質: 1 から始めると、4 以上の数字は出てこない",
    "仲間: 連長圧縮。ただし、縮むとは限らない",
  ],
  legend: { c: "いま数えた続き", d: "書いた所" },
  input: () => ["1", 6],
  main: lookAndSay,
  check: (out: str[]) => eq(out, ["1", "11", "21", "1211", "111221", "312211"]),
};
