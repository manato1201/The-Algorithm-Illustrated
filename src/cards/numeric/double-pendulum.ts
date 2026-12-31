import { $, Plane, f, type Card, type int, type float } from "../kit.ts";

function change(q: float[]): float[] {
  const d = q[0] - q[1], g = 9.8, base = 3 - Math.cos(2 * d);
  const a = (-3 * g * Math.sin(q[0]) - g * Math.sin(q[0] - 2 * q[1]) - 2 * Math.sin(d) * (q[3] * q[3] + q[2] * q[2] * Math.cos(d))) / base;
  const b = (2 * Math.sin(d) * (2 * q[2] * q[2] + 2 * g * Math.cos(q[0]) + q[3] * q[3] * Math.cos(d))) / base;
  return [q[2], q[3], a, b];
}
function shift(q: float[], k: float[], h: float): float[] {
  const out: float[] = [];
  for (let i = 0; i < 4; i++) out.push(q[i] + h * k[i]);
  return out;
}
function rk4(q: float[], h: float): float[] {
  const a = change(q), b = change(shift(q, a, h / 2)), c = change(shift(q, b, h / 2)), d = change(shift(q, c, h));
  const out: float[] = [];
  for (let i = 0; i < 4; i++) out.push(q[i] + (h * (a[i] + 2 * b[i] + 2 * c[i] + d[i])) / 6);
  return out;
}
function doublePendulum(start: float[], h: float, steps: int): float[] {
  let q: float[] = [start[0], start[1], 0.0, 0.0];
  let $q = [start[0] + 0.001, start[1], 0, 0];
  const $xy = (p: number[]) => [[0, 0], [Math.sin(p[0]), -Math.cos(p[0])], [Math.sin(p[0]) + Math.sin(p[1]), -Math.cos(p[0]) - Math.cos(p[1])]], $path: number[][] = [];
  for (let t = 1; t <= steps; t++) {
    q = rk4(q, h);
    $q = rk4($q, h);
    $path.push($xy(q)[2]);
    if (t % 12 === 0) $(Math.hypot($xy(q)[2][0] - $xy($q)[2][0], $xy(q)[2][1] - $xy($q)[2][1]) < 0.1 ? `${f(t * h)} 秒。2 つの振り子は、まだ重なって見える。` : `${f(t * h)} 秒。0.001 の違いが広がり、別々の動きになってきた。`, Plane("振り子", { box: [-2.2, -2.2, 2.2, 2.2], line: { p: [$path.slice(-100)], s: [$xy($q)], c: [$xy(q)] }, pt: { s: $xy($q).slice(1), c: $xy(q).slice(1), i: [[0, 0]] } }), { 先の離れ: f(Math.hypot($xy(q)[2][0] - $xy($q)[2][0], $xy(q)[2][1] - $xy($q)[2][1]), 3) });
  }
  return q;
}

export const card: Card = {
  id: "double-pendulum",
  name: "二重振り子",
  category: "数値計算",
  sub: "数値積分・微分方程式",
  cost: "O(歩数)",
  summary: "振り子の先に振り子をつなぐと、わずかな違いで動きがまったく変わる。",
  about: [
    "1 本の振り子は、時計に使えるほど規則正しい。2 本つなぐだけで、先を読めない動きになる。同じ式で決まっているのに、初めの角度が 0.001 違うだけで、しばらくするとまるで別の動きをする。カオスを目で見られる、いちばん身近な例。",
  ],
  steps: [
    "2 つの角度と、その速さから、それぞれの加速度を求める",
    "4 次のルンゲ・クッタ法で少しずつ進める",
    "初めの角度をほんの少し変えたものと、並べて比べる",
  ],
  traits: [
    "カオス: 初めの差が、時間とともに何倍にも広がる",
    "確かめ: 抵抗がなければ、エネルギーは変わらない",
  ],
  legend: { c: "振り子", s: "ほんの少しだけずらした振り子", p: "先の通った道" },
  input: () => [[2, 2.2], 0.02, 300],
  main: doublePendulum,
  check: (out: float[]) => out.length === 4 && (() => { const e = (q: number[]) => 0.5 * (2 * q[2] ** 2 + q[3] ** 2 + 2 * q[2] * q[3] * Math.cos(q[0] - q[1])) - 9.8 * (2 * Math.cos(q[0]) + Math.cos(q[1])); return Math.abs(e(out) - e([2, 2.2, 0, 0])) < 0.5; })(),
};
