import { $, Plane, Plot, f, type Card, type int, type float } from "../kit.ts";

function fresnel(index: float, steps: int): float {
  const f0 = ((index - 1) / (index + 1)) * ((index - 1) / (index + 1));
  let worst = 0.0;
  const $a: number[][] = [], $b: number[][] = [];
  for (let i = 0; i <= steps; i++) {
    const deg = (90 / steps) * i, a = (deg * Math.PI) / 180;
    const c = Math.cos(a), g = Math.sqrt(index * index - Math.sin(a) * Math.sin(a));
    const s = (c - g) / (c + g), p = (index * index * c - g) / (index * index * c + g);
    const real = (s * s + p * p) / 2;
    const near = f0 + (1 - f0) * Math.pow(1 - c, 5);
    worst = Math.max(worst, Math.abs(real - near));
    $a.push([deg, real]);
    $b.push([deg, near]);
    $(`${f(deg, 0)} 度。反射する割合は ${f(near * 100, 1)}%(正確には ${f(real * 100, 1)}%)。`, Plot("反射の割合(横は角度)", { line: { i: [$a], d: [$b] }, pt: { c: [[deg, near]] } }), Plane("水面に当たる光", { box: [-2, -0.6, 2, 2.1], seg: { i: [[-2, 0, 2, 0], [0, 0, 0, 2]], p: [[-1.8 * Math.sin(a), 1.8 * c, 0, 0]], c: [[0, 0, 1.8 * Math.sin(a) * near, 1.8 * c * near]] } }), { いちばん大きなずれ: f(worst, 3) });
  }
  return worst;
}

export const card: Card = {
  id: "fresnel-schlick-approximation",
  name: "フレネル反射(シュリックの近似)",
  category: "CG・3Dレンダリング",
  sub: "ライティング・シェーディング",
  cost: "1 点が O(1)",
  summary: "浅い角度で見るほど鏡のように反射する性質を、1 つの 5 乗の式でおおよそ表す。",
  about: [
    "水面を真上から見ると底が見えるが、遠くの水面は空を映す。1820 年代にフレネルが光の波から導いた式は、平方根や割り算が多く重かった。1994 年、シュリックが、5 乗だけで形のよく似た曲線になる近似を示し、いまの画面の質感の計算では、ほぼ必ず使われている。",
  ],
  steps: [
    "真正面の反射の割合 F0 を決める(水なら 0.02)",
    "見る角度の cos を求める",
    "F0 + (1 − F0)(1 − cos)⁵ とする",
  ],
  traits: [
    "ずれ: 水の例では、浅い角度でいちばん大きく 6 ポイントほど",
    "質感: 金属は F0 が大きく、色も付く",
  ],
  legend: { i: "正確な式", d: "シュリックの近似", c: "いまの角度" },
  input: () => [1.33, 18],
  main: fresnel,
  check: (out: float) => out < 0.07,
};
