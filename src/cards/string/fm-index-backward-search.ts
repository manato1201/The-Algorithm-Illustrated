import { $, Cells, Table, range, str, type Card, type int, type ch } from "../kit.ts";

function countBefore(bwt: str, c: ch, end: int): int {
  let n = 0;
  for (let i = 0; i < end; i++) {
    if (bwt[i] === c) n++;
  }
  return n;
}
function backwardSearch(bwt: str, first: str, word: str): int {
  let lo = 0, hi = bwt.length;
  const $see = (c: string) => Table("並べ替えの先頭と最後の列", [[...first], [...bwt]], { d: range(bwt.length).filter((i) => i >= lo && i < hi).map((i) => [0, i]), c: range(bwt.length).filter((i) => i >= lo && i < hi && bwt[i] === c).map((i) => [1, i]) }, ["先頭", "最後(BWT)"]);
  $("範囲は、はじめは全体。下の段の文字は、上の段の文字の 1 つ前にある。", $see(""), Cells("探す語", [...word]));
  for (let i = word.length - 1; i >= 0; i--) {
    const c = word[i];
    $(`範囲の下の段から ${c} を探す。${range(bwt.length).filter((k) => k >= lo && k < hi && bwt[k] === c).length} 個ある。`, $see(c), Cells("探す語", [...word], { c: i }));
    const start = first.indexOf(c);
    const nextLo = start + countBefore(bwt, c, lo), nextHi = start + countBefore(bwt, c, hi);
    lo = nextLo;
    hi = nextHi;
    if (lo >= hi) return 0;
    $(`${word.slice(i)} で始まる範囲は ${lo}〜${hi - 1}。`, $see(""), Cells("探す語", [...word], { d: range(word.length).filter((k) => k >= i) }), { 個数: hi - lo });
  }
  return hi - lo;
}

export const card: Card = {
  id: "fm-index-backward-search",
  name: "FM インデックスの後ろ向き探索",
  category: "文字列",
  sub: "接尾辞構造",
  cost: "O(m)",
  summary: "BWT で並べ替えた文字列だけを使い、語を後ろから 1 文字ずつ絞り込んで探す。",
  about: [
    "接尾辞配列は速いが、本文の何倍もの場所を取る。BWT をかけた列と文字の出た回数だけで、辞書順の範囲を後ろから 1 文字ずつ狭められることが 2000 年に示された。圧縮したまま検索でき、ヒトゲノムの検索を手元の計算機で可能にした。",
  ],
  steps: [
    "範囲を全体から始める",
    "語の最後の文字から、前へ 1 文字ずつ読む",
    "「その文字で始まる場所 + 範囲より上に出た回数」で、新しい範囲を作る",
    "範囲の大きさが、現れる回数",
  ],
  traits: [
    "計算量: 語の長さだけ。本文の長さに関係しない",
    "必要なもの: BWT と、文字ごとの途中までの回数の表",
  ],
  legend: { d: "いまの範囲", c: "その文字" },
  input: () => ["annb$aa", "$aaabnn", "ana"],
  main: backwardSearch,
  check: (out: int) => out === 2,
};
