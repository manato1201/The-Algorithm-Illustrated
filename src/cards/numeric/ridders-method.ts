import { $, Plot, curve, f, near, type Card, type float } from "../kit.ts";

function ridders(lo: float, hi: float): float {
  let a = lo, b = hi, x = lo;
  const $g = (u: number) => Math.exp(u) - 6 * u - 3;
  for (let t = 0; t < 20; t++) {
    const m = (a + b) / 2;
    const fa = Math.exp(a) - 6 * a - 3, fb = Math.exp(b) - 6 * b - 3, fm = Math.exp(m) - 6 * m - 3;
    const s = Math.sqrt(fm * fm - fa * fb);
    x = m + ((m - a) * (fa > fb ? 1 : -1) * fm) / s;
    const v = Math.exp(x) - 6 * x - 3;
    $(`真ん中 ${f(m, 4)} の値を使って曲がりを直すと、交点は ${f(x, 5)}。`, Plot("y = eˣ − 6x − 3", { line: { i: [curve($g, 0, 4, 50)], p: [[[a, 0], [b, 0]]] }, pt: { p: [[a, fa], [b, fb]], c: [[m, fm]], s: [[x, v]] } }), { 範囲の幅: f(b - a, 4), 値: v.toExponential(1) });
    if (Math.abs(v) < 1e-9) break;
    if (fm * v < 0) {
      a = Math.min(m, x);
      b = Math.max(m, x);
    } else if (fa * v < 0) {
      b = x;
    } else {
      a = x;
    }
  }
  $(`根は ${f(x, 7)}。`, Plot("y = eˣ − 6x − 3", { line: { i: [curve($g, 0, 4, 50)] }, pt: { d: [[x, 0]] } }));
  return x;
}

export const card: Card = {
  id: "ridders-method",
  name: "リダーズ法",
  category: "数値計算",
  sub: "求根アルゴリズム",
  cost: "1 回が O(1)",
  summary: "指数関数を掛けて曲がりをまっすぐに直してから、直線の交点を求める。",
  about: [
    "はさみうち法は、曲がった関数で遅くなる。両端と真ん中の 3 点が一直線に並ぶように、ちょうどよい指数関数を掛けてから直線を引けば、曲がりの影響が消える。しかも答えはいつも範囲の中に残る。1979 年の、短くて丈夫な方法。",
  ],
  steps: [
    "両端と真ん中の値を求める",
    "3 点が一直線になる指数関数を掛け、直線の交点を求める",
    "符号を見て、範囲を狭める",
  ],
  traits: [
    "速さ: 1 回に 2 度の計算で、正しい桁が約 2 倍",
    "確実さ: 二分法と同じく、外れることがない",
  ],
  legend: { p: "いまの範囲", c: "真ん中", s: "直した交点", d: "求めた根" },
  input: () => [0, 4],
  main: ridders,
  check: (out: float) => near(Math.exp(out) - 6 * out - 3, 0, 1e-7),
};
