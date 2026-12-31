import { $, Table, f, fill, grid, range, type Card, type int, type float } from "../kit.ts";

function pmi(both: int[][]): float[][] {
  const h = both.length, w = both[0].length, row = fill(h, 0), col = fill(w, 0), out = grid(h, w, 0.0);
  let total = 0;
  for (let i = 0; i < h; i++) {
    for (let j = 0; j < w; j++) {
      row[i] += both[i][j];
      col[j] += both[i][j];
      total += both[i][j];
    }
  }
  const $r = ["赤い", "飲む", "その"], $c = ["お茶", "花", "人"];
  $("一緒に出た回数。「お茶」は、「飲む」とよく一緒に出ている。", Table("一緒に出た回数", both, {}, $r, $c), { 合計: total });
  for (let i = 0; i < h; i++) {
    for (let j = 0; j < w; j++) {
      const by = (row[i] * col[j]) / total;
      out[i][j] = Math.log2(both[i][j] / by);
      $(`「${$r[i]}」と「${$c[j]}」: 偶然なら ${f(by, 1)} 回のはずが、実際は ${both[i][j]} 回。`, Table("一緒に出た回数", both, { c: [[i, j]] }, $r, $c), Table("PMI", out.map((q) => q.map((v) => f(v))), { c: [[i, j]] }, $r, $c));
    }
  }
  $("+ が大きいほど、偶然では説明できない結びつき。", Table("PMI", out.map((q) => q.map((v) => f(v))), { d: range(h).flatMap((i) => range(w).filter((j) => out[i][j] > 0.5).map((j) => [i, j])) }, $r, $c));
  return out;
}

export const card: Card = {
  id: "pointwise-mutual-information",
  name: "自己相互情報量(PMI)",
  category: "自然言語処理",
  sub: "言語モデル・分散表現",
  cost: "O(語の組の数)",
  summary: "2 つの言葉が、偶然より何倍も一緒に出るかを測り、結びつきの強い組を見つける。",
  about: [
    "「の」はどんな言葉とも一緒に出るが、それは「の」が多いだけ。偶然に一緒になるはずの回数で割れば、本当の結びつきが見える。1990 年、チャーチとハンクスが言葉の組に使って広まり、のちに Word2Vec もほぼ同じ量を学んでいることが示された。",
  ],
  steps: [
    "言葉ごとの回数と、一緒に出た回数を数える",
    "偶然なら何回一緒に出るはずかを計算する",
    "実際との比の対数を取る(+ なら結びつきが強い)",
  ],
  traits: [
    "弱点: 回数の少ない組の値が大きくなりすぎる",
    "対策: 負の値を 0 にした PPMI や、回数の下限を使う",
  ],
  legend: { c: "計算している組", d: "結びつきの強い組" },
  input: () => [[[2, 30, 2], [40, 25, 5], [1, 45, 50]]],
  main: pmi,
  check: (out: float[][]) => out[1][0] > 1 && out[2][0] < 0 && out[0][1] > 0,
};
