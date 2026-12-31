import { $, Plot, curve, f, near, type Card, type float } from "../kit.ts";

function illinois(lo: float, hi: float): float {
  let a = lo, b = hi, fa = a * a * a - 2 * a - 5, fb = b * b * b - 2 * b - 5;
  let c = a, side = 0;
  for (let t = 0; t < 40; t++) {
    c = (a * fb - b * fa) / (fb - fa);
    const v = c * c * c - 2 * c - 5;
    $(`2 点を結ぶ直線は x = ${f(c, 4)} で軸を横切る。その値は ${f(v, 4)}。`, Plot("y = x³ − 2x − 5", { line: { i: [curve((x) => x ** 3 - 2 * x - 5, 0, 3, 40)], p: [[[a, fa], [b, fb]]] }, pt: { p: [[a, fa], [b, fb]], c: [[c, 0]], s: [[c, v]] } }), { 範囲: `${f(a, 3)}〜${f(b, 3)}` });
    if (Math.abs(v) < 1e-9) break;
    if (v * fb > 0) {
      b = c;
      fb = v;
      if (side === 1) fa /= 2;
      side = 1;
    } else {
      a = c;
      fa = v;
      if (side === -1) fb /= 2;
      side = -1;
    }
  }
  $(`根は ${f(c, 6)}。`, Plot("y = x³ − 2x − 5", { line: { i: [curve((x) => x ** 3 - 2 * x - 5, 0, 3, 40)] }, pt: { d: [[c, 0]] } }));
  return c;
}

export const card: Card = {
  id: "regula-falsi-illinois",
  name: "はさみうち法(イリノイ法)",
  category: "数値計算",
  sub: "求根アルゴリズム",
  cost: "1 回が O(1)",
  summary: "符号の違う 2 点を直線で結び、軸を横切る所へ範囲を狭める。片側が動かないときは、その重みを半分にする。",
  about: [
    "二分法は値の大きさを見ないので、答えが端に近くても真ん中を調べてしまう。2 点を結ぶ直線の交点を使えば速いが、曲がり方によっては片方の端がずっと動かない。動かない側の値を半分とみなす工夫で、確実さと速さの両方が手に入る。",
  ],
  steps: [
    "符号の違う両端を直線で結び、軸との交点を求める",
    "交点の符号を見て、範囲を狭める",
    "同じ側が 2 回続けて残ったら、その値を半分にする",
  ],
  traits: [
    "計算量: 二分法よりずっと少ない回数で着く",
    "確実さ: 答えはいつも範囲の中にある",
  ],
  legend: { p: "いまの範囲", c: "直線の交点", d: "求めた根" },
  input: () => [0, 3],
  main: illinois,
  check: (out: float) => near(out ** 3 - 2 * out - 5, 0, 1e-6),
};
