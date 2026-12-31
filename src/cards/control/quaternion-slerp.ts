import { $, Plane, Plot, f, near, type Card, type int, type float } from "../kit.ts";

function slerp(from: int, to: int, parts: int): float[] {
  // z 軸のまわりの回転。四元数は (cos, sin) の 2 つだけが 0 でない
  const a: float[] = [Math.cos((from * Math.PI) / 360), Math.sin((from * Math.PI) / 360)];
  let b: float[] = [Math.cos((to * Math.PI) / 360), Math.sin((to * Math.PI) / 360)];
  let dot = a[0] * b[0] + a[1] * b[1];
  if (dot < 0) {
    b = [-b[0], -b[1]];
    dot = -dot;
  }
  const w = Math.acos(dot), out: float[] = [];
  for (let k = 0; k <= parts; k++) {
    const t = k / parts;
    const p = Math.sin((1 - t) * w) / Math.sin(w), q = Math.sin(t * w) / Math.sin(w);
    const c = p * a[0] + q * b[0], s = p * a[1] + q * b[1];
    out.push((2 * Math.atan2(s, c) * 180) / Math.PI);
    const $n = [(1 - t) * a[0] + t * b[0], (1 - t) * a[1] + t * b[1]], $lin = (2 * Math.atan2($n[1], $n[0]) * 180) / Math.PI, $dir = (d: number, r: number) => [0, 0, r * Math.cos((d * Math.PI) / 180), r * Math.sin((d * Math.PI) / 180)];
    $(`${f(t * 100, 0)}% の所。向きは ${f(out[k], 1)} 度。ただ混ぜると ${f($lin, 1)} 度で、進み方にむらが出る。`, Plane("向き", { box: [-1.3, -0.4, 1.3, 1.3], circ: { i: [[0, 0, 1]] }, seg: { p: [$dir(from, 1), $dir(to, 1)], c: [$dir(out[k], 1.1)], i: [$dir($lin, 0.8)] } }), Plot("向きの角度(横は進み具合)", { line: { d: [out.map((v, i) => [i / parts, v])] }, pt: { c: [[t, out[k]]], i: [[t, $lin]] } }));
  }
  return out;
}

export const card: Card = {
  id: "quaternion-slerp",
  name: "四元数の球面線形補間",
  category: "制御・ロボティクス",
  sub: "姿勢・軌道生成",
  cost: "O(1)",
  summary: "向きを 4 つの数で表し、球の上の最短の道に沿って、一定の速さで向きを変える。",
  about: [
    "向きを 3 つの角度で表すと、途中で変な回り方をしたり、動けない角度ができたりする。1843 年にハミルトンが見つけた四元数を使えば、向きは球の上の点になる。1985 年、シューメイクは球の上の最短の道を等速で進む式を示し、アニメーションの標準になった。",
  ],
  steps: [
    "2 つの向きの内積から、間の角度を求める",
    "内積が負なら、片方の符号を変えて近い方を通る",
    "sin の割合で 2 つを混ぜる",
  ],
  traits: [
    "ただの平均との違い: まっすぐ混ぜると、途中で速くなってしまう",
    "近いとき: 角度がほぼ 0 なら、ふつうに混ぜて長さを直す",
  ],
  legend: { c: "いまの向き", i: "ただ混ぜたとき", d: "通った道", p: "始めと終わり" },
  input: () => [0, 150, 8],
  main: slerp,
  check: (out: float[]) => out.length === 9 && out.every((v, i) => near(v, (150 * i) / 8)),
};
