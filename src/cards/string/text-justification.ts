import { $, Cells, Table, range, str, type Card, type int } from "../kit.ts";

function justify(words: str[], width: int): str[] {
  const lines: str[] = [];
  let i = 0;
  while (i < words.length) {
    let j = i, used = 0;
    while (j < words.length && used + words[j].length + (j - i) <= width) {
      used += words[j].length;
      j++;
    }
    const gaps = j - i - 1, room = width - used, last = j === words.length;
    $(`${words.slice(i, j).join(" ")} が入る。文字は ${used}、空白は ${room} 個。`, Cells("語", words, { c: range(j - i).map((k) => i + k), d: range(i) }), { 語の間: gaps });
    let line = "";
    for (let k = i; k < j; k++) {
      line += words[k];
      let space = 0;
      if (k - i < gaps) space = last ? 1 : Math.floor(room / gaps) + (k - i < room % gaps ? 1 : 0);
      for (let t = 0; t < space; t++) line += " ";
    }
    while (line.length < width) line += " ";
    lines.push(line);
    $(last ? "最後の行は左にそろえる。" : "空白を語の間に配った。", Table("組んだ行", lines.map((l) => [...l].map((c) => (c === " " ? null : c))), { d: range(width).filter((c) => line[c] !== " ").map((c) => [lines.length - 1, c]) }));
    i = j;
  }
  return lines;
}

export const card: Card = {
  id: "text-justification",
  name: "文章の両端そろえ",
  category: "文字列",
  sub: "回文・圧縮その他",
  cost: "O(文字数)",
  summary: "1 行の幅に入るだけ語を詰め、空白を配って右端までそろえる。",
  about: [
    "活字の時代、職人は語の間に薄い板をはさんで行の端をそろえていた。余った空白を語の間に同じだけ配り、割り切れない分は左から 1 つずつ足す。画面の文章の組み方の基本で、行全体の見ばえを考えるなら動的計画法になる。",
  ],
  steps: [
    "幅を超えないあいだ、語を行に入れる",
    "余った空白を、語の間の数で割って配る",
    "割り切れない分は、左の間から 1 つずつ足す",
    "最後の行は左にそろえる",
  ],
  traits: [
    "計算量: 文字数に比例",
    "よりきれいに: クヌースとプラスの方法は、段落全体で行の切れ目を選ぶ",
  ],
  legend: { c: "いまの行の語", d: "できた行" },
  input: () => [["The", "quick", "brown", "fox", "jumps", "over", "a", "lazy", "dog"], 14],
  main: justify,
  check: (out: str[], words: str[], width: int) => out.every((l) => l.length === width) && out.join(" ").split(/ +/).filter((w) => w).join(" ") === words.join(" "),
};
