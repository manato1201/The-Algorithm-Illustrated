import { $, Bars, Table, f, range, str, type Card, type float } from "../kit.ts";

function readability(text2: str[]): float[] {
  const out: float[] = [], vowel = "aeiouy";
  for (const s of text2) {
    let words = 0, syl = 0, dots = 0, len = 0, here = 0, was = false;
    let $w = "";
    const $words: string[] = [], $syl: number[] = [];
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === ' ' || c === '.') {
        if (len > 0) {
          // 語の終わりの e は読まない
          if (s[i - 1] === 'e' && here > 1) here--;
          words++;
          syl += here;
          const $a = $words.push($w), $b = $syl.push(here);
          $w = "";
        }
        if (c === '.') dots++;
        len = 0;
        here = 0;
        was = false;
        if ($words.length && c === ' ') $(`「${$words[$words.length - 1]}」の音節は ${$syl[$syl.length - 1]} つ。`, Table("語", $words.map((v, k) => [v, $syl[k]]), { c: [[$words.length - 1, 0]], p: [[$words.length - 1, 1]] }, undefined, ["語", "音節"]), Bars("点数", out.map((v) => Math.round(v)), { d: range(out.length) }));
        continue;
      }
      let is = false;
      for (let k = 0; k < 6; k++) {
        if (vowel[k] === c) is = true;
      }
      if (is && !was) here++;
      was = is;
      len++;
      $w += c;
    }
    out.push(206.835 - (1.015 * words) / dots - (84.6 * syl) / words);
    $(`語が ${words}、音節が ${syl}。点数は ${f(out[out.length - 1], 1)}。${out[out.length - 1] > 60 ? "とても読みやすい。" : "とても読みにくい。"}`, Table("語", $words.map((v, k) => [v, $syl[k]]), { d: $words.map((_, k) => [k, 1]) }, undefined, ["語", "音節"]), Bars("点数", out.map((v) => Math.round(v)), { d: out.length - 1 }));
  }
  return out;
}

export const card: Card = {
  id: "flesch-readability",
  name: "文章の読みやすさの点数",
  category: "自然言語処理",
  sub: "トークン化・前処理",
  cost: "O(文字数)",
  summary: "1 文の長さと、1 語の音節の数だけから、文章がどれくらい読みやすいかを点数にする。",
  about: [
    "第二次大戦のころ、説明書が難しすぎて兵士に伝わらないことが問題になった。1948 年、フレッシュは、長い文と長い語が読みにくさの大半を決めることに気づき、数えるだけの式を作った。いまも、役所や会社の文書、ワープロの機能で使われている。",
  ],
  steps: [
    "文の数、語の数、音節の数を数える",
    "音節は、続いた母音を 1 つと数える(語の終わりの e は数えない)",
    "206.835 − 1.015 × (語 ÷ 文) − 84.6 × (音節 ÷ 語)",
    "高いほど読みやすい",
  ],
  traits: [
    "目安: 60〜70 で中学生、30 以下で専門の論文",
    "限界: 話の分かりやすさや、語のなじみは測れない",
  ],
  legend: { c: "いま読んだ語", p: "音節", d: "点数" },
  model: "英語の文だけに使える式。音節の数え方は簡単にしている。",
  input: () => [["the cat sat on the mat.", "institutional considerations necessitate evaluation."]],
  main: readability,
  check: (out: float[]) => out[0] > 100 && out[1] < 0,
};
