import { $, Table, f, grid, near, range, type Card, type int, type float } from "../kit.ts";

function richardson(x: float, first: float, n: int): float {
  // sin の傾きを、中心差分から求める
  const t = grid(n, n, 0.0);
  let h = first;
  const $see = (say: string, i: number, j: number) => $(say, Table("答えの表(右へ行くほど混ぜた回数が多い)", t.map((r, a) => r.map((v, b) => (b <= a && (a < i || (a === i && b <= j)) ? f(v, 6) : ""))), { c: [[i, j]], p: j ? [[i, j - 1], [i - 1, j - 1]] : [] }, range(n).map((a) => `h = ${f(first / 2 ** a, 3)}`)), Table("誤差", t.map((r, a) => r.map((v, b) => (b <= a && (a < i || (a === i && b <= j)) ? Math.abs(v - Math.cos(x)).toExponential(1) : ""))), { c: [[i, j]] }, range(n).map((a) => `h = ${f(first / 2 ** a, 3)}`)));
  for (let i = 0; i < n; i++) {
    t[i][0] = (Math.sin(x + h) - Math.sin(x - h)) / (2 * h);
    $see(`刻み ${f(h, 3)} で、左右の差から傾きを出す。`, i, 0);
    let w = 4.0;
    for (let j = 1; j <= i; j++) {
      t[i][j] = (w * t[i][j - 1] - t[i - 1][j - 1]) / (w - 1);
      $see(`(${w} × 細かい答え − 粗い答え) ÷ ${w - 1} で、残っていた誤差を消す。`, i, j);
      w *= 4;
    }
    h /= 2;
  }
  return t[n - 1][n - 1];
}

export const card: Card = {
  id: "richardson-extrapolation",
  name: "リチャードソン補外",
  category: "数値計算",
  sub: "数値積分・微分方程式",
  cost: "O(段の数²)",
  summary: "粗い答えと細かい答えの差から誤差の形を見抜いて打ち消し、少ない手間で桁違いに正確な答えを出す。",
  about: [
    "刻みを細かくすれば正確になるが、細かすぎると今度は丸めの誤差が増える。1911 年、天気を計算で予報しようとしたリチャードソンは、「誤差が刻みの 2 乗に比例するなら、2 つの答えを混ぜて消せる」と考えた。ロンバーグ積分など、多くの方法の土台になった。",
  ],
  steps: [
    "刻み h と h/2 で、粗い答えを 2 つ出す",
    "(4 × 細かい − 粗い) ÷ 3 で、h² の誤差を消す",
    "同じことを h⁴, h⁶ … の誤差にもくり返す",
  ],
  traits: [
    "長所: 元の計算を変えずに、答えだけを良くできる",
    "条件: 誤差の形が分かっていて、関数がなめらかなこと",
  ],
  legend: { c: "いま混ぜた値", p: "使った 2 つ", d: "いちばん良い答え" },
  input: () => [1, 0.8, 5],
  main: richardson,
  check: (out: float) => near(out, Math.cos(1), 1e-9),
};
