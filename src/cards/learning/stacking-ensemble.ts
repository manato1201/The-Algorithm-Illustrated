import { $, Bars, Plot, f, fill, grid, range, series, sum, type Card, type float } from "../kit.ts";

function stacking(rows: float[][], ys: float[]): float[] {
  const m = rows[0].length, a = grid(m, m + 1, 0.0);
  const $n = ["予想 A", "予想 B", "予想 C"], $err = (w: number[]) => sum(rows.map((r, i) => (sum(r.map((v, k) => v * w[k])) - ys[i]) ** 2)), $e: number[] = [], $see = (say: string, w: number[], c: number) => { const z = $e.push(+$err(w).toFixed(2)); $(say, Plot("予想(横はデータの番号)", { line: { i: [series(ys, 1, 1)], [c >= 0 ? "c" : "d"]: [series(rows.map((r) => sum(r.map((v, k) => v * w[k]))), 1, 1)] }, box: [1, 0, 6, 8] }), Bars("ずれの 2 乗の合計", $e, { [c >= 0 ? "c" : "d"]: z - 1 }), Bars("重み(× 100)", c >= 0 ? fill(m, 0) : w.map((v) => Math.round(v * 100)), c >= 0 ? {} : { p: range(m) })); };
  for (let $k = 0; $k < m; $k++) $see(`${$n[$k]}だけを使うと、ずれは ${f($err(range(m).map((q) => (q === $k ? 1 : 0))))}。${$k === 2 ? "いつも同じ答えしか出さない。" : ""}`, range(m).map((q) => (q === $k ? 1 : 0)), $k);
  $see(`3 つの平均では ${f($err(fill(m, 1 / m)))}。悪い予想に引っぱられる。`, fill(m, 1 / m), 3);
  for (let k = 0; k < rows.length; k++) {
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < m; j++) a[i][j] += rows[k][i] * rows[k][j];
      a[i][m] += rows[k][i] * ys[k];
    }
  }
  for (let i = 0; i < m; i++) a[i][i] += 0.01;
  for (let c = 0; c < m; c++) {
    for (let r = 0; r < m; r++) {
      if (r === c) continue;
      const q = a[r][c] / a[c][c];
      for (let k = c; k <= m; k++) a[r][k] -= q * a[c][k];
    }
  }
  const w: float[] = [];
  for (let i = 0; i < m; i++) w.push(a[i][m] / a[i][i]);
  $see(`重みを学ぶと、A に ${f(w[0])}、B に ${f(w[1])}、C に ${f(w[2])}。ずれは ${f($err(w))} に減る。`, w, -1);
  return w;
}

export const card: Card = {
  id: "stacking-ensemble",
  name: "スタッキング(まとめ方も学ぶ)",
  category: "機械学習",
  sub: "教師あり学習",
  cost: "予想の数 × 学習の手間",
  summary: "いくつかの予想の結果を、もう 1 つの予想の入力にして、「だれをどれだけ信じるか」もデータから学ぶ。",
  about: [
    "多数決や平均では、いつも外す予想も同じ重さで数えてしまう。1992 年、ウォルパートは、予想のくせまで学ぶ「積み重ねた一般化」を示した。データ分析の競技会では、上位の多くがこの方法を使ってきた。ずるを防ぐために、まとめ役の学習には、元の予想が見ていないデータを使う。",
  ],
  steps: [
    "それぞれの予想が、まだ見ていないデータに答える",
    "その答えを並べて、まとめ役の入力にする",
    "ずれの 2 乗が最小になる重みを求める",
    "重みを掛けて足した物が、最後の答え",
  ],
  traits: [
    "気をつける点: 学習に使ったデータで重みを決めると、覚えこんだ予想を信じすぎる",
  ],
  legend: { c: "いまの予想", d: "まとめた予想", p: "重み", i: "正しい答え" },
  input: () => [[[2.2, 1.4, 3], [3.1, 2.6, 3], [4.3, 3.3, 3], [4.9, 4.8, 3], [6.2, 5.1, 3], [6.8, 6.6, 3]], [2, 3, 4, 5, 6, 7]],
  main: stacking,
  check: (out: float[], rows: float[][], ys: float[]) => (() => { const e = (w: number[]) => sum(rows.map((r, i) => (sum(r.map((v, k) => v * w[k])) - ys[i]) ** 2)); return e(out) < e([1, 0, 0]) && e(out) < e([0, 1, 0]) && e(out) < e([1 / 3, 1 / 3, 1 / 3]); })(),
};
