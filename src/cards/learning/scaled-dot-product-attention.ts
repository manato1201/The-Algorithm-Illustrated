import { $, Table, f, grid, maxOf, range, type Card, type float } from "../kit.ts";

function attention(q: float[][], k: float[][], v: float[][]): float[][] {
  const n = q.length, d = q[0].length, m = v[0].length, w = grid(n, n, 0.0), out = grid(n, m, 0.0);
  const $w = ["ねこ", "魚", "を", "食べる"], $see = (say: string, i: number, how: string, r: number[][]) => $(say, Table(how === "点数" ? "内積 ÷ √次元(行 = 質問する語)" : "見る割合(行 = 質問する語)", r.map((a) => a.map((x) => f(x))), { c: range(n).map((j) => [i, j]) }, $w, $w), Table("混ぜた答え", out.map((a) => a.map((x) => f(x))), how === "答え" ? { d: range(m).map((j) => [i, j]) } : {}, $w));
  const $p = grid(n, n, 0);
  for (let i = 0; i < n; i++) {
    let total = 0.0;
    for (let j = 0; j < n; j++) {
      let s = 0.0;
      for (let c = 0; c < d; c++) s += q[i][c] * k[j][c];
      s /= Math.sqrt(d);
      const $z = ($p[i][j] = s);
      w[i][j] = Math.exp(s);
      total += w[i][j];
    }
    $see(`「${$w[i]}」の質問と、全部の語の見出しの内積を取る。`, i, "点数", $p);
    for (let j = 0; j < n; j++) {
      w[i][j] /= total;
      for (let c = 0; c < m; c++) out[i][c] += w[i][j] * v[j][c];
    }
    $see(`割合に直す。「${$w[i]}」がいちばんよく見るのは「${$w[w[i].indexOf(maxOf(w[i]))]}」で ${f(maxOf(w[i]) * 100, 0)}%。中身をこの割合で混ぜる。`, i, "答え", w.map((r, y) => (y <= i ? r : r.map(() => 0))));
  }
  return out;
}

export const card: Card = {
  id: "scaled-dot-product-attention",
  name: "注意機構(スケール付き内積注意)",
  category: "機械学習",
  sub: "最適化基礎",
  cost: "O(語の数² × 次元)",
  summary: "語ごとに「ほかのどの語を見るべきか」を内積で点数にし、割合に直して、見る語の中身を混ぜ合わせる。",
  about: [
    "文を前から順に読む仕組みでは、離れた語のつながりが薄れ、手分けもできない。2017 年、ヴァスワニたちは、順に読むのをやめて「全部の語が全部の語を直接見る」注意だけで組み立てたトランスフォーマーを発表した。いまの大きな言語モデルは、どれもこの計算をくり返している。",
  ],
  steps: [
    "語ごとに、質問 Q・見出し K・中身 V を作る",
    "Q と K の内積を、√次元 で割って点数にする",
    "行ごとにソフトマックスで割合に直す",
    "割合で V を混ぜる",
  ],
  traits: [
    "√次元で割る理由: 次元が大きいと内積も大きくなり、1 語だけに片寄るため",
    "弱点: 語の数の 2 乗の手間がかかる",
  ],
  legend: { c: "いま見ている語", p: "割合の大きい語", d: "混ぜた答え" },
  input: () => [[[2, 0], [0, 2], [1, 1], [2, 0.5]], [[2, 0], [0, 2], [1, 1], [1.5, 0]], [[1, 0], [0, 1], [0.5, 0.5], [0.8, 0.1]]],
  main: attention,
  check: (out: float[][]) => out.length === 4 && out[0][0] > out[0][1] && out[1][1] > out[1][0],
};
