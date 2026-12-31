import { $, Bars, f, near, type Card, type int, type float } from "../kit.ts";

function err(grade: int[], top: int): float {
  let reach = 1.0, score = 0.0;
  const $p: number[] = [];
  for (let i = 0; i < grade.length; i++) {
    const stop = ((1 << grade[i]) - 1) / (1 << top);
    $p.push(Math.round(reach * 100));
    score += (reach * stop) / (i + 1);
    $(`${i + 1} 位の評価は ${grade[i]}。${f(reach * 100, 0)}% の人がここまで読み、その ${f(stop * 100, 0)}% が満足してやめる。`, Bars("結果の評価", grade, { c: i }), Bars("読み進む人の割合(%)", $p, { p: i }), { 点数: f(score, 3) });
    reach *= 1 - stop;
  }
  return score;
}

export const card: Card = {
  id: "expected-reciprocal-rank",
  name: "期待逆順位(ERR)",
  category: "情報検索・ランキング",
  sub: "スコアリング",
  cost: "O(k)",
  summary: "上から読んで「満足したらやめる」人を考えて、結果の並びを採点する。",
  about: [
    "よい結果が 1 位にあれば、2 位以降がどれだけよくてもほとんど読まれない。NDCG は、前の結果で満足したかどうかを考えない。満足してやめる確率を順に掛けていけば、実際の読まれ方に近い点数になる(2009 年)。",
  ],
  steps: [
    "評価の段階から、その結果で満足する確率を決める",
    "そこまで読み進む確率 × 満足する確率 ÷ 順位 を足す",
    "読み進む確率に(1 − 満足する確率)を掛けて次へ",
  ],
  traits: [
    "満足の確率: (2^評価 − 1) ÷ 2^最高評価",
    "使いどころ: ウェブ検索の採点",
  ],
  legend: { c: "いま読んでいる結果", p: "ここまで読み進む確率" },
  input: () => [[3, 2, 0, 3, 1], 3],
  main: err,
  check: (out: float, grade: int[]) => near(out, (() => { let q = 1, s = 0; grade.forEach((g, i) => { const r = (2 ** g - 1) / 8; s += (q * r) / (i + 1); q *= 1 - r; }); return s; })()),
};
