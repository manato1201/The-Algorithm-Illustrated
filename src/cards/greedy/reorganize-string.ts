import { $, Bars, Cells, chr, code, fill, str, text, type Card, type ch } from "../kit.ts";

function reorganize(s: str): str {
  const left = fill(26, 0), out: ch[] = [];
  for (const c of s) left[code(c) - code('a')]++;
  let prev = -1;
  const $k = [...new Set(s)].sort(), $n = $k.map((c) => c.charCodeAt(0) - 97);
  $("文字ごとの残りの数。", Bars("残り(a, b, c, d の順)", $n.map((i) => left[i])), Cells("並べた文字", out));
  for (let t = 0; t < s.length; t++) {
    let pick = -1;
    for (let c = 0; c < 26; c++) {
      if (c !== prev && left[c] > 0 && (pick < 0 || left[c] > left[pick])) pick = c;
    }
    if (pick < 0) return "";
    left[pick]--;
    out.push(chr(code('a') + pick));
    $(`残りが最も多い ${out.at(-1)} を置く。${prev < 0 ? "" : `直前の ${String.fromCharCode(97 + prev)} は選べなかった。`}`, Bars("残り(a, b, c, d の順)", $n.map((i) => left[i]), { c: $n.indexOf(pick), p: $n.indexOf(prev) }), Cells("並べた文字", out, { c: t }));
    prev = pick;
  }
  return text(out);
}

export const card: Card = {
  id: "reorganize-string",
  name: "同じ文字を隣り合わせない",
  category: "貪欲法",
  sub: "基本貪欲法",
  cost: "O(n × 文字の種類)",
  summary: "文字を並べ替えて、同じ文字が隣に来ないようにする。",
  about: [
    "いちばん困るのは、数の多い文字が最後に余ること。だから、いつも「残りがいちばん多い文字」を、直前と違う範囲で先に置いていく。困るものから片づけるという、貪欲法のもう 1 つの考え方。",
  ],
  steps: [
    "文字ごとの残りの数を数える",
    "直前に置いた文字を除き、残りが最も多い文字を置く",
    "置ける文字がなくなったのに残っていれば、不可能",
  ],
  traits: [
    "計算量: 文字の種類が決まっていれば O(n)",
    "できない条件: ある文字が (n + 1) ÷ 2 より多い",
    "仲間: クールダウン付きのタスクの並べ方",
  ],
  legend: { c: "置いた文字", p: "直前の文字(いまは置けない)" },
  input: () => ["aaabbcd"],
  main: reorganize,
  check: (out: str, s: str) => out.length === s.length && [...out].every((c, i) => i === 0 || c !== out[i - 1]),
};
