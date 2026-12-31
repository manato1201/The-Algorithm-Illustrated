import { $, Cells, chars, eq, range, str, text, type Card } from "../kit.ts";

function longestMatch(s: str, words: str[]): str[] {
  const dict = new Set<str>(), a = chars(s), out: str[] = [];
  let most = 0;
  for (const w of words) {
    dict.add(w);
    most = Math.max(most, chars(w).length);
  }
  let i = 0;
  while (i < a.length) {
    let size = Math.min(most, a.length - i);
    while (size > 1) {
      const part = text(a.slice(i, i + size));
      $(dict.has(part) ? `「${part}」は辞書にある。` : `「${part}」は辞書にない。1 文字短くする。`, Cells("文", a, { c: range(i, i + size) }), Cells("切り取った単語", out), Cells("辞書", words, { d: words.indexOf(part) }));
      if (dict.has(part)) break;
      size--;
    }
    out.push(text(a.slice(i, i + size)));
    $(`「${out.at(-1)}」を切り取った。`, Cells("文", a, { d: range(i, i + size) }), Cells("切り取った単語", out, { d: out.length - 1 }), Cells("辞書", words));
    i += size;
  }
  return out;
}

export const card: Card = {
  id: "dictionary-longest-match-segmentation",
  name: "最長一致による単語分割",
  category: "自然言語処理",
  sub: "トークン化・前処理",
  cost: "O(文字数 × 単語の長さ)",
  summary: "辞書にある最も長い単語を左から順に取り、空白のない文を単語に分ける。",
  about: [
    "日本語や中国語の文には、単語の区切りがない(図では、空白を取った英語の文で試す)。いちばん簡単なのは、左から見て辞書にある最も長い単語を切り取っていく方法。短いのにかなり当たるが、先の事を考えないので、ときどき変な所で切ってしまう。",
  ],
  steps: [
    "いまの場所から始まる単語を、長い方から辞書で探す",
    "見つかったら切り取り、次へ進む",
    "見つからなければ、1 文字だけを切り取る",
  ],
  traits: [
    "計算量: 文字数 × いちばん長い単語の長さ",
    "弱点: 「the table down there」を「theta bled own there」と切ってしまう",
  ],
  legend: { c: "調べている部分", d: "切り取った単語" },
  input: () => ["thetabledownthere", ["the", "theta", "table", "bled", "own", "down", "there", "here"]],
  main: longestMatch,
  check: (out: str[]) => eq(out, ["theta", "bled", "own", "there"]),
};
