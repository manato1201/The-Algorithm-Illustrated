import { $, Cells, fill, range, str, type Card, type int } from "../kit.ts";

function longestValid(s: str): int {
  const n = s.length, len = fill(n, 0);
  let best = 0;
  for (let i = 1; i < n; i++) {
    const mate = i - len[i - 1] - 1;
    if (s[i] === ')' && mate >= 0 && s[mate] === '(') {
      len[i] = len[i - 1] + 2;
      if (mate > 0) len[i] += len[mate - 1];
      best = Math.max(best, len[i]);
    }
    $(s[i] === "(" ? `${i} 番は開き括弧。ここで終わる正しい列はない。` : len[i] ? `${i} 番の閉じ括弧の相手は ${mate} 番。長さは ${len[i]}。` : `${i} 番の閉じ括弧には相手がいない。`, Cells("括弧の列", [...s], { c: i, p: len[i] ? mate : -1 }), Cells("ここで終わる長さ", len, { c: i }), { 最長: best });
  }
  const $e = len.indexOf(best);
  $(`最長は ${best}。`, Cells("括弧の列", [...s], { d: range(n).filter((i) => i <= $e && i > $e - best) }));
  return best;
}

export const card: Card = {
  id: "longest-valid-parentheses",
  name: "最長の正しい括弧",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(n)",
  summary: "括弧の列の中で、正しく対応している最も長い続いた部分を求める。",
  about: [
    "「対応しているか」だけなら数えれば分かるが、最長の区間となると工夫が要る。閉じ括弧ごとに「ここで終わる正しい長さ」を求めておくと、その長さだけ左へ飛んだ所に、対応する開き括弧があるかを見るだけで決まる。",
  ],
  steps: [
    "閉じ括弧 i について、直前で終わる長さの分だけ左へ飛ぶ",
    "そこが開き括弧なら、長さは +2",
    "さらにその左で終わる長さがあれば、つなげて足す",
  ],
  traits: [
    "計算量: O(n)",
    "別の方法: スタックに「対応しない位置」を積む",
    "考え方: 直前の答えを使うと、遠くの相手の場所が計算で分かる",
  ],
  legend: { c: "いまの括弧", p: "対応する括弧", d: "最長の区間" },
  input: () => [")(()())(()"],
  main: longestValid,
  check: (out: int) => out === 6,
};
