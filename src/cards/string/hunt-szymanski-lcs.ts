import { $, Cells, code, lists, range, str, type Card, type int } from "../kit.ts";

function lcsLength(a: str, b: str): int {
  const spot = lists(26), end: int[] = [];
  for (let j = b.length - 1; j >= 0; j--) spot[code(b[j]) - 97].push(j);
  for (let i = 0; i < a.length; i++) {
    const hit = spot[code(a[i]) - 97];
    const $log: string[] = [];
    for (const j of hit) {
      let lo = 0, hi = end.length;
      while (lo < hi) {
        const mid = Math.floor((lo + hi) / 2);
        if (end[mid] < j) lo = mid + 1;
        else hi = mid;
      }
      if (lo === end.length) end.push(j);
      else end[lo] = j;
      const $q = $log.push(`長さ ${lo + 1} が場所 ${j} で終わる`);
    }
    $(hit.length ? `「${a[i]}」は 2 つ目の場所 ${hit.join("・")} にある。${$log.join("、")}。` : `「${a[i]}」は 2 つ目にない。`, Cells("1 つ目の文", [...a], { c: i }), Cells("2 つ目の文", [...b], { p: [...hit] }), Cells("長さ 1, 2, … の、いちばん早い終わり", end, { d: range(end.length) }), { 共通の並びの長さ: end.length });
  }
  return end.length;
}

export const card: Card = {
  id: "hunt-szymanski-lcs",
  name: "ハント・シマンスキー法(速い差分)",
  category: "文字列",
  sub: "パターンマッチング",
  cost: "O((一致の数 + n) log n)",
  summary: "2 つの文で同じ物がある場所だけを見て、最長増加部分列に直すことで、共通の並びを素早く求める。",
  about: [
    "ファイルの違いを見せる道具 diff の、最初の中身。1970 年代、ベル研究所のマキルロイたちは、行がほとんど重ならない文書では、同じ行の組だけを調べれば十分に速いことに気づいた。1977 年にハントとシマンスキーが発表し、しきい値を並べた列への二分探索だけで進む形にまとめた。",
  ],
  steps: [
    "2 つ目の文での、それぞれの文字の場所を、後ろから並べて持つ",
    "1 つ目の文字を順に見て、同じ文字の場所を取り出す",
    "「長さ k の共通の並びが、いちばん早く終わる場所」の列を、二分探索で直す",
    "列の長さが答え",
  ],
  traits: [
    "得意: 一致がまれな文(プログラムの行など)",
    "苦手: 同じ文字ばかりの文",
  ],
  legend: { c: "いまの文字", p: "同じ文字の場所", d: "長さごとの、いちばん早い終わり" },
  input: () => ["abcbdab", "bdcaba"],
  main: lcsLength,
  check: (out: int) => out === 4,
};
