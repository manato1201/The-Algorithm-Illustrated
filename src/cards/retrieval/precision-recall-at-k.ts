import { $, Cells, Plot, f, near, range, series, type Card, type int, type float } from "../kit.ts";

function precisionRecall(hit: int[], total: int): float[][] {
  const out: float[][] = [];
  let good = 0;
  for (let k = 0; k < hit.length; k++) {
    good += hit[k];
    out.push([good / (k + 1), good / total]);
    $(`上から ${k + 1} 件目は${hit[k] ? "当たり" : "外れ"}。${k + 1} 件中 ${good} 件が当たり、正しい ${total} 件のうち ${good} 件を見つけた。`, Cells("検索結果(○ が当たり)", hit.map((v) => (v ? "○" : "×")), { c: k, d: range(k).filter((i) => hit[i]), s: range(k).filter((i) => !hit[i]) }), Plot("適合率(青)と再現率(黄)", { line: { p: [series(out.map((v) => v[0]), 1)], c: [series(out.map((v) => v[1]), 1)] } }), { 適合率: f(good / (k + 1), 2), 再現率: f(good / total, 2) });
  }
  return out;
}

export const card: Card = {
  id: "precision-recall-at-k",
  name: "上位 k 件の適合率と再現率",
  category: "情報検索・ランキング",
  sub: "スコアリング",
  cost: "O(k)",
  summary: "検索結果の上から k 件で、「当たりの割合」と「見つけた割合」を測る。",
  about: [
    "検索の良し悪しを言葉で言い合っても決まらない。1950 年代の実験で、出したものがどれだけ正しいか(適合率)と、正しいものをどれだけ出せたか(再現率)の 2 つに分けて測るようになった。片方を上げると、もう片方が下がりやすい。",
  ],
  steps: [
    "検索結果を上から 1 件ずつ見る",
    "当たりを数え、出した件数で割ると適合率",
    "正しい文書の全体数で割ると再現率",
  ],
  traits: [
    "読む人は上しか見ない: だから上位 k 件で測る",
    "まとめる: 2 つの調和平均が F1",
  ],
  legend: { d: "当たり", s: "外れ", c: "いま見ている結果" },
  input: () => [[1, 0, 1, 1, 0, 0, 1, 0], 5],
  main: precisionRecall,
  check: (out: float[][]) => near(out[2][0], 2 / 3) && near(out[7][1], 4 / 5),
};
