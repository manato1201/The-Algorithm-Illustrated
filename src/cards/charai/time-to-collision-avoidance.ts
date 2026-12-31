import { $, Plane, f, type Card, type int, type float } from "../kit.ts";

function ttcAvoid(steps: int, dt: float): float {
  const p = [[0.0, 0.0], [8.0, 0.3]], v = [[1.3, 0.0], [-1.3, 0.0]], goal = [1.3, -1.3];
  let closest: float = 1e9;
  const $w: number[][][] = [[[0, 0]], [[8, 0.3]]];
  for (let k = 0; k < steps; k++) {
    const x = p[1][0] - p[0][0], y = p[1][1] - p[0][1], vx = v[1][0] - v[0][0], vy = v[1][1] - v[0][1];
    const a = vx * vx + vy * vy, b = x * vx + y * vy, c = x * x + y * y - 1.0;
    const d = b * b - a * c;
    let t: float = 1e9;
    if (d > 0 && a > 0.001) {
      const hit = (-b - Math.sqrt(d)) / a;
      if (hit > 0) t = hit;
    }
    for (let i = 0; i < 2; i++) {
      let fx = (goal[i] - v[i][0]) * 1.0, fy = -v[i][1] * 1.0;
      if (t < 6) {
        const s = i === 0 ? -1.0 : 1.0;
        const nx = (x + vx * t) * s, ny = (y + vy * t) * s;
        const power = Math.min(3.0, 2.0 / (t * t + 0.1));
        fx += nx * power;
        fy += ny * power;
      }
      v[i][0] += fx * dt;
      v[i][1] += fy * dt;
    }
    for (let i = 0; i < 2; i++) {
      p[i][0] += v[i][0] * dt;
      p[i][1] += v[i][1] * dt;
      $w[i].push([...p[i]]);
    }
    closest = Math.min(closest, Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]));
    if (k % 2 === 1) $(t < 100 ? `このままだと ${f(t, 1)} 秒後にぶつかる。横へ少しよける。` : "もうぶつからない。目的地へまっすぐ進む。", Plane("2 人の動き(丸は体の大きさ)", { box: [-0.5, -2.6, 8.5, 2.9], circ: { c: [[...p[0], 0.5]], p: [[...p[1], 0.5]] }, line: { d: $w.map((q) => [...q]) }, seg: { s: t < 100 ? [[...p[0], ...p[1]]] : [] } }), { いちばん近づいた距離: f(closest) });
  }
  return closest;
}

export const card: Card = {
  id: "time-to-collision-avoidance",
  name: "円どうしの衝突予測とよけ方(TTC)",
  category: "キャラクターAI・空間AI",
  sub: "群衆・マルチエージェント",
  cost: "O(人数²)",
  summary: "「このまま進むと何秒後にぶつかるか」を 2 次方程式で求め、早くぶつかる相手ほど強くよける。",
  about: [
    "近づいてから押し合う方法だと、人混みで押し合いへし合いになる。人は、ぶつかりそうな相手を遠くから見つけて、少しだけ向きを変える。2014 年、カラムーザスたちは、本物の歩行の記録から「避ける強さは、距離ではなく衝突までの時間で決まる」ことを見つけた。",
  ],
  steps: [
    "2 人の位置と速さの差から、ぶつかるまでの時間 t を求める",
    "t が短いほど強い力を、ぶつかる点の反対向きに加える",
    "目的地への力と足して、少し進む",
  ],
  traits: [
    "計算量: 近くの人だけを格子で探すと速い",
    "長所: 遠くから、わずかによける自然な動きになる",
  ],
  legend: { c: "1 人目", p: "2 人目", d: "通った道", s: "ぶつかる見こみ" },
  input: () => [24, 0.25],
  main: ttcAvoid,
  check: (out: float) => out > 0.8,
};
