import { $, Plane, f, near, range, type Card, type float, type Pt } from "../kit.ts";

function arcball(drag: float[][]): float[][] {
  const out: float[][] = [];
  const x0 = drag[0][0], y0 = drag[0][1], z0 = Math.sqrt(Math.max(0, 1 - x0 * x0 - y0 * y0));
  for (const [x, y] of drag) {
    const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
    const w = x0 * x + y0 * y + z0 * z, a = y0 * z - z0 * y, b = z0 * x - x0 * z, c = x0 * y - y0 * x;
    out.push([w, a, b, c]);
    const $turn = (v: number[]): Pt => { const t = [2 * (b * v[2] - c * v[1]), 2 * (c * v[0] - a * v[2]), 2 * (a * v[1] - b * v[0])]; return [v[0] + w * t[0] + b * t[2] - c * t[1], v[1] + w * t[1] + c * t[0] - a * t[2]]; }, $c = range(8).map((k) => $turn([k & 1 ? 0.45 : -0.45, k & 2 ? 0.45 : -0.45, k & 4 ? 0.45 : -0.45])), $e = range(8).flatMap((k) => [1, 2, 4].filter((q) => !(k & q)).map((q) => [...$c[k], ...$c[k | q]]));
    $(`(${x}, ${y}) を球に持ち上げると、高さは ${f(z)}。始めの点から ${f((2 * Math.acos(Math.min(1, w)) * 180) / Math.PI, 0)}° 回す。`, Plane("見えない球と、つかんだ点", { box: [-1.1, -1.1, 1.1, 1.1], circ: { i: [[0, 0, 1]] }, line: { p: [drag.slice(0, out.length) as Pt[]] }, pt: { i: [[x0, y0]], c: [[x, y]] } }), Plane("回した立体", { box: [-1.1, -1.1, 1.1, 1.1], seg: { d: $e } }));
  }
  return out;
}

export const card: Card = {
  id: "arcball-rotation",
  name: "アークボール(球をつかんで回す)",
  category: "CG・3Dレンダリング",
  sub: "アニメーション",
  cost: "O(1)",
  summary: "画面の上のドラッグを、見えない球の表面を転がす動きとみなし、始めの点と終わりの点から回す軸と角度を決める。",
  about: [
    "立体の向きをマウスで変えるのは、2 つの動きで 3 つの回転を決める難しい問題だった。縦と横を別々の回転にすると、思った向きに回らない。1992 年、シューメイクは、画面に透明な球が浮いていると考え、その表面をつかんで回す方法を示した。いまの 3D の道具の多くが、これに近い操作になっている。",
  ],
  steps: [
    "画面の点を、球の表面に持ち上げる: z = √(1 − x² − y²)",
    "始めの点 a と、いまの点 b を求める",
    "軸 = a × b、角度の 2 倍だけ回す",
    "四元数にすると (a · b, a × b) で済む",
  ],
  traits: [
    "球の外をつかんだとき: 画面に垂直な軸で回る",
  ],
  legend: { c: "いまの点", p: "球の上の道", d: "回した立体" },
  input: () => [[[-0.5, -0.2], [-0.3, -0.1], [-0.1, 0], [0.1, 0.1], [0.3, 0.2], [0.5, 0.3]]],
  main: arcball,
  check: (out: float[][]) => out.every((q) => near(Math.hypot(...q), 1, 1e-6)),
};
