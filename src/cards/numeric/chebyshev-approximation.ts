import { $, Plot, curve, f, range, sum, type Card, type int, type float } from "../kit.ts";

function chebyshev(n: int, terms: int): float {
  const y: float[] = [], c: float[] = [];
  const $x = range(n).map((k) => Math.cos((Math.PI * (k + 0.5)) / n)), $f = (x: number) => 1 / (1 + 8 * x * x);
  for (let k = 0; k < n; k++) {
    const x = Math.cos((Math.PI * (k + 0.5)) / n);
    y.push(1 / (1 + 8 * x * x));
  }
  let worst = 0.0;
  for (let j = 0; j < terms; j++) {
    let a = 0.0;
    for (let k = 0; k < n; k++) a += y[k] * Math.cos((Math.PI * j * (k + 0.5)) / n);
    c.push((a * (j === 0 ? 1.0 : 2.0)) / n);
    worst = 0;
    for (let i = 0; i <= 60; i++) {
      const x = -1 + i / 30, q = Math.acos(Math.max(-1.0, Math.min(1.0, x)));
      let v = 0.0;
      for (let m = 0; m <= j; m++) v += c[m] * Math.cos(m * q);
      worst = Math.max(worst, Math.abs(v - 1 / (1 + 8 * x * x)));
    }
    const $g = (x: number) => sum(c.map((v, m) => v * Math.cos(m * Math.acos(Math.max(-1, Math.min(1, x))))));
    $(`${j} 次の項を足す。係数は ${f(c[j], 3)}。${j % 2 ? "左右対称な関数なので、奇数次は 0。" : ""}`, Plot("関数と近似", { line: { i: [curve($f, -1, 1, 60)], d: [curve($g, -1, 1, 60)] }, pt: { c: $x.map((x) => [x, $f(x)]) } }), Plot("誤差", { line: { s: [curve((x) => $g(x) - $f(x), -1, 1, 60)], i: [[[-1, 0], [1, 0]]] } }), { いちばん大きい誤差: f(worst, 3) });
  }
  return worst;
}

export const card: Card = {
  id: "chebyshev-approximation",
  name: "チェビシェフ近似",
  category: "数値計算",
  sub: "数値積分・微分方程式",
  cost: "O(次数²)",
  summary: "端に近いほど詰めた点で測り、波のような多項式を足し合わせて、どの場所でもまんべんなく小さな誤差で関数をまねる。",
  about: [
    "1850 年代、蒸気機関のリンク装置に興味を持ったチェビシェフは、「いちばん大きい誤差を最も小さくする多項式」を考えた。等しい間隔の点では端で誤差が爆発するが、半円の上に等しく並べた点を下へ落とした場所を使えば、それが防げる。電卓や数学ライブラリの関数にも使われる考え。",
  ],
  steps: [
    "半円の上の等しい間隔の点を、横軸に落とす",
    "そこで関数を測り、cos を掛けて足して係数を出す",
    "係数と T0, T1, T2 … を掛けて足し合わせる",
  ],
  traits: [
    "長所: 項を増やすたび、誤差がすばやく小さくなる",
    "計算: 係数は、離散コサイン変換と同じ",
  ],
  legend: { i: "本当の関数", d: "近似", c: "測る点", s: "誤差(10 倍)" },
  input: () => [12, 11],
  main: chebyshev,
  check: (out: float) => out < 0.12,
};
