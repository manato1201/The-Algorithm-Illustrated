import { $, Graph, Table, grid, range, sum, type Card, type int } from "../kit.ts";

function avoid(bad: int[], len: int): int {
  const m = bad.length, next = grid(m, 2, 0);
  for (let s = 0; s < m; s++) {
    for (let c = 0; c < 2; c++) {
      const seen: int[] = [];
      for (let i = 0; i < s; i++) seen.push(bad[i]);
      seen.push(c);
      for (let k = 1; k <= s + 1; k++) {
        let same = true;
        for (let i = 0; i < k; i++) {
          if (seen[seen.length - k + i] !== bad[i]) same = false;
        }
        if (same) next[s][c] = k;
      }
    }
  }
  const ways = grid(len + 1, m, 0);
  ways[0][0] = 1;
  const $g = (say: string, t: number) => $(say, Graph("合っている文字数の移り方", m + 1, next.flatMap((r, s) => r.map((v) => [s, v])).filter(([a, b]) => a !== b), { c: t < 0 ? [] : range(m).filter((s) => ways[t][s] > 0), s: m }, {}, { dir: true, names: range(m + 1).map((s) => (s === m ? "×" : `${s}`)), xy: [[0.1, 0.5], [0.4, 0.2], [0.65, 0.75], [0.95, 0.3]] }), Table("通り数(行 = 長さ、列 = 合っている文字数)", ways, { c: range(m).map((s) => [Math.max(0, t), s]), p: t > 0 ? range(m).map((s) => [t - 1, s]) : [] }, range(len + 1), range(m)));
  $g(`「${bad.join("")}」を含まない列を数える。何も書いていない状態から始める。`, 0);
  for (let t = 0; t < len; t++) {
    for (let s = 0; s < m; s++) {
      for (let c = 0; c < 2; c++) {
        if (next[s][c] < m) ways[t + 1][next[s][c]] += ways[t][s];
      }
    }
    $g(`長さ ${t + 1}。それぞれの状態に 0 か 1 を足す。言葉が完成する道は捨てる。合計 ${sum(ways[t + 1])} 通り。`, t + 1);
  }
  return sum(ways[len]);
}

export const card: Card = {
  id: "forbidden-pattern-automaton-dp",
  name: "禁止の言葉を含まない文字列の数",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(長さ × 言葉の長さ)",
  summary: "決まった並びが 1 度も出てこない文字列が何通りあるかを、「いま言葉の何文字目まで合っているか」だけを覚えて数える。",
  about: [
    "長さ 100 の 0 と 1 の列は 2 の 100 乗通りあり、1 つずつ調べられない。だが、この先に関係するのは「最後の数文字が、禁止の言葉の先頭と何文字合っているか」だけだ。文字列検索の状態の図と、動的計画法を組み合わせると、長さに比例する計算で済む。",
  ],
  steps: [
    "状態 = 禁止の言葉と、何文字目まで合っているか",
    "状態ごとに、0 と 1 を足した後の行き先を作る",
    "長さを 1 ずつのばし、通り数を行き先へ配る",
    "全部合った状態には入れない",
  ],
  traits: [
    "行き先の作り方: 合っている所の末尾と、言葉の先頭が重なる最大の長さ",
    "言葉がいくつもあるとき: エイホ・コラシック法の状態を使う",
  ],
  legend: { c: "いまの行", p: "配る元", d: "合計" },
  input: () => [[1, 0, 1], 7],
  main: avoid,
  check: (out: int) => out === range(128).filter((v) => !v.toString(2).padStart(7, "0").includes("101")).length,
};
