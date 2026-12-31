import { $, Heat, f, grid, near, sum, type Card, type int, type float } from "../kit.ts";

function wuLine(x2: int, y2: int): float[][] {
  const img = grid(y2 + 2, x2 + 1, 0.0), slope = y2 / x2;
  let y = 0.0;
  for (let x = 0; x <= x2; x++) {
    const low = Math.min(y2, Math.floor(y + 1e-9)), part = Math.max(0.0, y - low);
    img[low][x] += 1 - part;
    img[low + 1][x] += part;
    $(`x = ${x} での高さは ${f(y)}。下の画素に ${f(1 - part)}、上の画素に ${f(part)} の明るさを塗る。`, Heat("画素の明るさ", [...img].reverse(), { c: [[y2 + 1 - low, x], [y2 - low, x]] }, 0, 1), { 傾き: f(slope) });
    y += slope;
  }
  return img;
}

export const card: Card = {
  id: "xiaolin-wu-antialiased-line",
  name: "ウーの滑らかな線",
  category: "CG・3Dレンダリング",
  sub: "ジオメトリ処理",
  cost: "O(線の長さ)",
  summary: "線の通る高さの小数部分を上下 2 つの画素の明るさに分け、ぎざぎざの目立たない線を描く。",
  about: [
    "斜めの線を画素で描くと、階段のような段が見える。1991 年、ウーは、線が 2 つの画素の間を通るとき、近い方を明るく、遠い方を暗く塗るだけで、目には滑らかに見えることを示した。明るさの合計はいつも同じで、計算は小数の足し算だけなので、とても速い。",
  ],
  steps: [
    "x を 1 ずつ進め、線の高さ y を求める",
    "y の小数部分が 0.3 なら、下に 0.7、上に 0.3 の明るさを塗る",
    "y に傾きを足して次へ",
  ],
  traits: [
    "計算量: 1 列に 2 画素だけ",
    "弱点: 線の幅は 1 画素に限られる",
  ],
  legend: { c: "いまの列", d: "描いた線" },
  input: () => [12, 5],
  main: wuLine,
  check: (out: float[][]) => near(sum(out.flat()), 13, 1e-9),
};
