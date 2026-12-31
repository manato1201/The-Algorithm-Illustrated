import { $, Cells, range, str, type Card, type bool } from "../kit.ts";

function globMatch(s: str, p: str): bool {
  let i = 0, j = 0, star = -1, back = 0;
  while (i < s.length) {
    let $say = "", $bad = false;
    const $i = i, $j = j;
    if (j < p.length && p[j] === '*') {
      star = j;
      back = i;
      j++;
      $say = `「*」に出会う。型の ${star} 番と、文の ${i} 番を覚えて、まずは 0 文字食べる。`;
    } else if (j < p.length && (p[j] === s[i] || p[j] === '?')) {
      $say = `「${s[i]}」と「${p[j]}」が合う。両方進める。`;
      i++;
      j++;
    } else if (star >= 0) {
      back++;
      $say = `合わない。覚えた「*」に「${s[back - 1]}」まで食べさせて、その次からやり直す。`;
      $bad = true;
      i = back;
      j = star + 1;
    } else return false;
    $($say, Cells("文", [...s], { [$bad ? "s" : "c"]: $i, d: range($i).filter((k) => k < i || !$bad) }), Cells("型", [...p], { [$bad ? "s" : "c"]: $j < p.length ? $j : -1, p: star !== $j ? star : -1 }));
  }
  while (j < p.length && p[j] === '*') j++;
  $(j === p.length ? "文も型も終わりまで来た。合っている。" : "型が余った。合わない。", Cells("文", [...s], { d: range(s.length) }), Cells("型", [...p], { d: range(j) }));
  return j === p.length;
}

export const card: Card = {
  id: "glob-pattern-matching",
  name: "ワイルドカードの戻り 1 回照合",
  category: "文字列",
  sub: "パターンマッチング",
  cost: "平均 O(n)、最悪 O(n × m)",
  summary: "「*」に出会うたびに戻り先を 1 つだけ覚え、合わなくなったら、直前の「*」に 1 文字多く食べさせてやり直す。",
  about: [
    "ファイルの名前を「*.txt」のように指定する書き方は、1970 年ごろの Unix の glob という小さな道具から始まった。再帰で書くと「*」が多いときに爆発的に遅くなる。だが、直前の「*」だけを覚えておけば十分だと分かると、短いくり返しだけで書け、場所もほとんど使わない。",
  ],
  steps: [
    "同じ文字か「?」なら、両方を進める",
    "「*」なら、場所を覚えて型だけを進める",
    "合わなければ、覚えた「*」に 1 文字食べさせて戻る",
    "覚えた「*」がなければ失敗",
  ],
  traits: [
    "直前だけでよい理由: 前の「*」が多く食べても、後の「*」でまかなえるから",
  ],
  legend: { c: "いま比べる文字", p: "覚えた「*」", d: "合った文字", s: "合わない" },
  input: () => ["report_final.txt", "r*t_*?.txt"],
  main: globMatch,
  check: (out: bool) => out === true,
};
