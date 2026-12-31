import { $, Plane, copy2, f, type Card, type int, type float } from "../kit.ts";

function pull(p: float[][]): float[][] {
  const out: float[][] = [];
  for (let i = 0; i < p.length; i++) {
    let ax = 0.0, ay = 0.0;
    for (let j = 0; j < p.length; j++) {
      if (i === j) continue;
      const dx = p[j][0] - p[i][0], dy = p[j][1] - p[i][1];
      const r = Math.sqrt(dx * dx + dy * dy + 0.001);
      ax += (p[j][4] * dx) / (r * r * r);
      ay += (p[j][4] * dy) / (r * r * r);
    }
    out.push([ax, ay]);
  }
  return out;
}
function energy(p: float[][]): float {
  let e = 0.0;
  for (let i = 0; i < p.length; i++) {
    e += 0.5 * p[i][4] * (p[i][2] * p[i][2] + p[i][3] * p[i][3]);
    for (let j = 0; j < i; j++) e -= (p[i][4] * p[j][4]) / Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]);
  }
  return e;
}
function nBody(star: float[][], steps: int, dt: float): float[] {
  const p = copy2(star), e0 = energy(star);
  let a = pull(p);
  const $way: number[][][] = star.map((q) => [[q[0], q[1]]]);
  for (let t = 1; t <= steps; t++) {
    for (let i = 0; i < p.length; i++) {
      for (let k = 0; k < 2; k++) {
        p[i][k + 2] += (a[i][k] * dt) / 2;
        p[i][k] += p[i][k + 2] * dt;
      }
    }
    a = pull(p);
    for (let i = 0; i < p.length; i++) {
      for (let k = 0; k < 2; k++) p[i][k + 2] += (a[i][k] * dt) / 2;
    }
    const $w = $way.forEach((q, i) => q.push([p[i][0], p[i][1]]));
    if (t % 12 === 0) $(`時刻 ${f(t * dt, 1)}。3 つの組の力を足して動かす。`, Plane("星の動き", { box: [-7, -6, 7, 6], line: { i: $way.map((q) => q.slice(-90)) }, circ: { d: [[p[0][0], p[0][1], 0.35]], c: [[p[1][0], p[1][1], 0.16]], p: [[p[2][0], p[2][1], 0.16]] } }), { "エネルギーのずれ(%)": f(((energy(p) - e0) / Math.abs(e0)) * 100, 3) });
  }
  return [(energy(p) - e0) / Math.abs(e0)];
}

export const card: Card = {
  id: "n-body-gravity",
  name: "N 体問題(総当たりの重力)",
  category: "数値計算",
  sub: "数値積分・微分方程式",
  cost: "1 歩が O(数²)",
  summary: "すべての星の組の引き合う力を足し合わせ、少しずつ動かして、互いに回り合う星の動きを追う。",
  about: [
    "2 つの星の動きは式で解けるが、3 つ以上になると、きれいな式では書けない。1960 年代にアーセスたちが計算機で星の群れを追い始め、いまの銀河の計算へつながった。総当たりは数の 2 乗の手間がかかるので、大きな計算では、遠くの星をまとめる木の方法と組み合わせる。",
  ],
  steps: [
    "星の組ごとに、質量 ÷ 距離² の力を足す",
    "速さを半歩進め、場所を 1 歩進める",
    "新しい場所の力で、残りの半歩を進める",
  ],
  traits: [
    "確かめ方: 動く勢いとエネルギーの合計が、変わらないこと",
    "注意: 近づきすぎると力が爆発するので、距離を少しだけ水増しする",
  ],
  legend: { d: "重い星", c: "軽い星", p: "もう 1 つの星", i: "通った道" },
  input: () => [[[0, 0, 0, -0.09, 10], [3, 0, 0, 1.8, 0.4], [-5, 0, 0, -1.4, 0.3]], 240, 0.05],
  main: nBody,
  check: (out: float[]) => Math.abs(out[0]) < 0.02,
};
