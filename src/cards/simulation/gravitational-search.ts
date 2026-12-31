import { $, Plane, f, nextRand, range, type Card, type int, type float } from "../kit.ts";

function gravity(n: int, steps: int, seed: int): float {
  const p: float[][] = [], v: float[][] = [];
  let s = seed, best: float = 1e9;
  for (let i = 0; i < n; i++) {
    s = nextRand(s);
    const x = (s / 2147483647) * 8 - 4;
    s = nextRand(s);
    p.push([x, (s / 2147483647) * 8 - 4]);
    v.push([0.0, 0.0]);
  }
  const $ring = [0.7, 1.6, 2.8].map((r) => range(37).map((i) => [1.2 + r * Math.cos((i * Math.PI) / 18), -0.8 + r * Math.sin((i * Math.PI) / 18)]));
  for (let t = 0; t < steps; t++) {
    const cost: float[] = [];
    let low: float = 1e9, high: float = -1.0;
    for (const [x, y] of p) {
      const c = (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8);
      cost.push(c);
      low = Math.min(low, c);
      high = Math.max(high, c);
    }
    best = Math.min(best, low);
    const mass: float[] = [], pull = 0.5 * Math.exp((-3.0 * t) / steps);
    let total = 0.0;
    for (const c of cost) {
      mass.push((high - c + 0.001) / (high - low + 0.001));
      total += mass[mass.length - 1];
    }
    if (t % 2 === 0) $(`${t + 1} 回目。良い点ほど重く、周りを引き寄せる。引く強さは ${f(pull)}。`, Plane("星の場所", { box: [-4.6, -4.6, 4.6, 4.6], line: { i: $ring }, circ: { c: p.map((q, i) => [q[0], q[1], 0.06 + 0.3 * mass[i]] as number[]).filter((_, i) => cost[i] !== low), d: [[...p[cost.indexOf(low)], 0.36]] } }), { "いちばん良い値": f(best, 3) });
    for (let i = 0; i < n; i++) {
      let ax = 0.0, ay = 0.0;
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const dx = p[j][0] - p[i][0], dy = p[j][1] - p[i][1];
        const d = Math.hypot(dx, dy) + 0.1;
        s = nextRand(s);
        const w = ((s / 2147483647) * pull * mass[j] * n) / total / d;
        ax += w * dx;
        ay += w * dy;
      }
      v[i][0] = v[i][0] * 0.5 + ax;
      v[i][1] = v[i][1] * 0.5 + ay;
    }
    for (let i = 0; i < n; i++) {
      p[i][0] += v[i][0];
      p[i][1] += v[i][1];
    }
  }
  return best;
}

export const card: Card = {
  id: "gravitational-search",
  name: "重力探索法",
  category: "シミュレーション・群知能",
  sub: "群知能最適化",
  cost: "1 回が O(数²)",
  summary: "良い点ほど重い星とみなし、重い星が周りを引き寄せる力で、全体を良い所へ集める。",
  about: [
    "2009 年、ラシェディたちは、万有引力の考えを探索に使った。だれが何番目に良かったかを覚えず、いまの「重さ」だけで動きが決まる。初めは引く力を強くして広く動き、だんだん弱めて落ち着かせる。物理のまねだが、力の式は探しやすいように少し変えてある。",
  ],
  steps: [
    "点の良さから、それぞれの重さを決める",
    "重い点ほど強く、ほかの点を引く",
    "引く力の強さを、時間とともに弱める",
  ],
  traits: [
    "計算量: 全部の組を見るので O(数²)",
    "弱点: 早く集まりすぎると、そこから動けない",
  ],
  legend: { c: "星(大きいほど重い)", d: "いちばん重い星", i: "低い所の線" },
  big: true,
  input: () => [9, 34, 6],
  main: gravity,
  check: (out: float) => out < 0.6,
};
