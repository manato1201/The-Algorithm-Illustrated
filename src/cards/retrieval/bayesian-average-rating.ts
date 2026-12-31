import { $, Plot, Table, eq, f, range, sortBy, type Card, type int, type float } from "../kit.ts";

function bayesian(items: int[][], c: int): int[] {
  // [件数, 星の合計]
  let many = 0, stars = 0;
  for (const [n, s] of items) {
    many += n;
    stars += s;
  }
  const mean = stars / many, score: float[] = [];
  const $r = items.map(([n, s]) => [n, f(s / n), ""] as (string | number)[]);
  for (const [n, s] of items) {
    score.push((c * mean + s) / (c + n));
    const $k = score.length - 1;
    $r[$k][2] = f(score[$k]);
    $(`品 ${"ABCDEF"[$k]} は ${n} 件。平均 ${f(mean)} の評価が ${c} 件あるとみなして足すと、${f(s / n)} → ${f(score[$k])}。`, Table("評価", $r, { c: [[$k, 2]], d: range($k).map((i) => [i, 2]) }, [..."ABCDEF"].map((v) => `品 ${v}`), ["件数", "ただの平均", "ベイズ平均"]), Plot("点数(縦は品、左が低い)", { box: [1.5, -0.5, 5.2, 5.5], pt: { i: items.map(([a, b], i) => [b / a, 5 - i]), d: score.map((v, i) => [v, 5 - i]) }, seg: { c: score.map((v, i) => [items[i][1] / items[i][0], 5 - i, v, 5 - i]) } }));
  }
  const order = range(items.length);
  sortBy(order, (i) => -score[i]);
  $(`点数の順に並べると ${order.map((i) => "ABCDEF"[i]).join(" > ")}。1 件だけで満点の A は、1 位にならない。`, Table("評価", $r, { d: [[order[0], 2]] }, [..."ABCDEF"].map((v) => `品 ${v}`), ["件数", "ただの平均", "ベイズ平均"]));
  return order;
}

export const card: Card = {
  id: "bayesian-average-rating",
  name: "ベイズ平均(少ない評価を割り引く)",
  category: "情報検索・ランキング",
  sub: "スコアリング",
  cost: "1 件が O(1)",
  summary: "「平均的な評価が C 件すでにある」とみなして足し、評価 1 件で満点の品が、いきなり 1 位になるのを防ぐ。",
  about: [
    "星 5 が 1 件だけの店と、星 4.7 が 300 件の店では、後の方が信用できる。だが、ただの平均では前者が上に来てしまう。前もっての見込みを少し混ぜておけば、評価が少ない間は全体の平均に近く、増えるにつれて本当の平均へ移っていく。映画の順位表などで使われる。",
  ],
  steps: [
    "全体の平均 m を出す",
    "(C × m + 評価の合計) ÷ (C + 件数) を点数にする",
    "点数の順に並べる",
  ],
  traits: [
    "C の決め方: 「何件あれば信用するか」の件数",
    "仲間: 良い・悪いの 2 択なら、ウィルソンの信頼区間も使われる",
  ],
  legend: { i: "ただの平均", c: "いま計算した品", d: "ベイズ平均" },
  input: () => [[[1, 5], [300, 1410], [12, 57], [3, 14], [80, 336], [2, 4]], 10],
  main: bayesian,
  check: (out: int[]) => eq(out.slice(0, 3), [1, 2, 0]),
};
