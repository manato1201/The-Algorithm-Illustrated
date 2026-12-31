import { $, Plane, f, nextRand, range, sortBy, type Card, type int, type float } from "../kit.ts";

function cost(x: float, y: float): float {
  return (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8);
}
function mothFlame(n: int, rounds: int, seed: int): float {
  const p: float[][] = [];
  let flame: float[][] = [], s = seed;
  for (let i = 0; i < n; i++) {
    s = nextRand(s);
    const x = (s / 2147483647) * 8 - 4;
    s = nextRand(s);
    p.push([x, (s / 2147483647) * 8 - 4]);
  }
  const $ring = [0.7, 1.6, 2.8].map((r) => range(37).map((i) => [1.2 + r * Math.cos((i * Math.PI) / 18), -0.8 + r * Math.sin((i * Math.PI) / 18)]));
  for (let t = 0; t < rounds; t++) {
    const all: float[][] = [];
    for (const q of flame) all.push([q[0], q[1]]);
    for (const q of p) all.push([q[0], q[1]]);
    sortBy(all, (q) => (q[0] - 1.2) * (q[0] - 1.2) + (q[1] + 0.8) * (q[1] + 0.8));
    flame = all.slice(0, n);
    const many = Math.max(1, n - Math.floor((t * (n - 1)) / (rounds - 1)));
    if (t < 5 || t % 2 === 0) $(`${t + 1} 回目。炎は ${many} 個。ガはそれぞれの炎のまわりを、らせんで飛ぶ。`, Plane("2 つの値の組", { box: [-4.6, -4.6, 4.6, 4.6], line: { i: $ring }, pt: { c: p, d: flame.slice(0, many) } }), { "いちばん良い値": f(cost(flame[0][0], flame[0][1]), 4) });
    const low = -1 - t / rounds;
    for (let i = 0; i < n; i++) {
      const to = flame[Math.min(i, many - 1)];
      for (let k = 0; k < 2; k++) {
        s = nextRand(s);
        const u = low + (1 - low) * (s / 2147483647);
        const d = Math.abs(to[k] - p[i][k]);
        p[i][k] = Math.max(-4.0, Math.min(4.0, d * Math.exp(u) * Math.cos(2 * Math.PI * u) + to[k]));
      }
    }
  }
  return cost(flame[0][0], flame[0][1]);
}

export const card: Card = {
  id: "moth-flame-optimization",
  name: "ガと炎の最適化",
  category: "シミュレーション・群知能",
  sub: "群知能最適化",
  cost: "1 回が O(数 log 数)",
  summary: "それぞれが、これまでの良い点(炎)のまわりを、らせんを描いて飛び、炎の数を減らしながら集まる。",
  about: [
    "ガは月との角度を保ってまっすぐ飛ぶが、近い灯りに同じことをすると、らせんを描いて落ちていく。2015 年、ミルジャリリは、この動きを探索にした。らせんの式は、炎の向こう側にも回りこむので、近くを細かく、時には遠くも調べられる。",
  ],
  steps: [
    "これまでの良い点を、炎として並べる",
    "i 番目のガは、i 番目の炎のまわりを、らせんで動く",
    "炎の数を減らし、最後は 1 つに集まる",
  ],
  traits: [
    "式: 距離 × e^t × cos(2πt) + 炎",
    "調整: t の範囲を狭めると、だんだん炎の近くだけを調べる",
  ],
  legend: { c: "ガ", d: "炎", i: "低い所の線" },
  big: true,
  input: () => [10, 24, 7],
  main: mothFlame,
  check: (out: float) => out < 0.05,
};
