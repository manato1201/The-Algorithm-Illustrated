import { $, Plane, f, sum, type Card, type int, type float } from "../kit.ts";

function sph(n: int, steps: int): float[][] {
  const p: float[][] = [], v: float[][] = [];
  for (let i = 0; i < n; i++) {
    p.push([0.3 + (i % 4) * 0.4 + (Math.floor(i / 4) % 2) * 0.15, 0.3 + Math.floor(i / 4) * 0.5]);
    v.push([0, 0]);
  }
  const h = 0.9, dt = 0.03;
  for (let t = 0; t <= steps; t++) {
    const press: float[] = [];
    for (let i = 0; i < n; i++) {
      let d = 0.0;
      for (let j = 0; j < n; j++) {
        const r = Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]);
        if (r < h) d += (1 - r / h) * (1 - r / h);
      }
      press.push(Math.max(0, d - 1.6));
    }
    if (t % 6 === 0) {
      const $top = press.indexOf(Math.max(...press));
      $(`${t} 歩目。水の柱がくずれて広がる。いちばん詰まった粒の押し返す強さは ${f(press[$top])}。`, Plane("水そう", { box: [-0.1, -0.1, 4.1, 3.6], line: { i: [[[0, 3.6], [0, 0], [4, 0], [4, 3.6]]] }, circ: { d: p.filter((_, i) => i !== $top).map((q) => [q[0], q[1], 0.16] as [number, number, number]), c: [[p[$top][0], p[$top][1], 0.16]] } }), { 平均の高さ: f(sum(p.map((q) => q[1])) / n) });
    }
    const acc: float[][] = [];
    for (let i = 0; i < n; i++) {
      let ax = 0.0, ay = -9.8;
      for (let j = 0; j < n; j++) {
        if (j === i) continue;
        const dx = p[i][0] - p[j][0], dy = p[i][1] - p[j][1], r = Math.hypot(dx, dy);
        if (r >= h || r < 1e-6) continue;
        const w = 1 - r / h, push = 60 * (press[i] + press[j]) * 0.5 * w + 30 * w * w * w;
        ax += (push * dx) / r + 2.5 * w * (v[j][0] - v[i][0]);
        ay += (push * dy) / r + 2.5 * w * (v[j][1] - v[i][1]);
      }
      acc.push([ax, ay]);
    }
    for (let i = 0; i < n; i++) {
      v[i][0] += acc[i][0] * dt;
      v[i][1] += acc[i][1] * dt;
      let x = p[i][0] + v[i][0] * dt, y = p[i][1] + v[i][1] * dt;
      if (x < 0.2 || x > 3.8) v[i][0] *= -0.3;
      if (y < 0.2) v[i][1] *= -0.3;
      x = Math.max(0.2, Math.min(3.8, x));
      y = Math.max(0.2, Math.min(4.8, y));
      p[i][0] = x;
      p[i][1] = y;
    }
  }
  return p;
}

export const card: Card = {
  id: "smoothed-particle-hydrodynamics",
  name: "粒で流れを計算する(SPH)",
  category: "CG・3Dレンダリング",
  sub: "アニメーション",
  cost: "1 歩が O(粒 × 近所)",
  summary: "水を粒の集まりとして持ち、近所の粒の重なり具合から濃さと押し返す力を求めて、水の動きを作る。",
  about: [
    "もとは 1977 年に、星がぶつかる様子を調べるために天文学者たちが作った。マス目を使わず、流れる物の方に計算の点を乗せるので、しぶきや、形が大きく変わる流れに向いている。2003 年にミュラーたちが、毎秒何コマも計算できる形にして、ゲームや映像の水に使われ始めた。",
  ],
  steps: [
    "粒ごとに、近所の粒を重み付きで数えて濃さを出す",
    "濃いほど強い、押し返す力(圧力)を求める",
    "となりとの速さの差をならす力(粘り)を足す",
    "重力も足して、少し動かす",
  ],
  traits: [
    "近所の探し方: 影響の届く幅のマス目に分ける",
  ],
  legend: { c: "いちばん押されている粒", d: "水の粒", i: "水そう" },
  model: "粒は 24 個、平らな水そうで計算している。",
  input: () => [24, 90],
  main: sph,
  check: (out: float[][]) => out.every(([x, y]) => x >= 0 && x <= 4 && y >= 0 && y <= 5) && sum(out.map((p) => p[1])) / 24 < 1.3,
};
