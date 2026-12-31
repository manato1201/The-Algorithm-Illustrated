import { $, Plane, type Card, type int, type float } from "../kit.ts";

function cloth(n: int, steps: int, times: int): float[][] {
  const p: float[][] = [], v: float[][] = [], link: int[][] = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      p.push([x + 0.0, -y * 0.2 - 0.0]);
      v.push([0.0, 0.0]);
      const i = y * n + x;
      if (x + 1 < n) link.push([i, i + 1]);
      if (y + 1 < n) link.push([i, i + n]);
    }
  }
  for (let t = 0; t < steps; t++) {
    const q: float[][] = [];
    for (let i = 0; i < n * n; i++) {
      const fix = i === 0 || i === n - 1;
      if (!fix) {
        v[i][0] = v[i][0] * 0.98 + 0.004 * (t % 12);
        v[i][1] = v[i][1] * 0.98 - 0.03;
      }
      q.push([p[i][0] + (fix ? 0.0 : v[i][0]), p[i][1] + (fix ? 0.0 : v[i][1])]);
    }
    for (let k = 0; k < times; k++) {
      for (const [a, b] of link) {
        const dx = q[b][0] - q[a][0], dy = q[b][1] - q[a][1];
        const d = Math.max(0.0001, Math.hypot(dx, dy));
        const wa = a === 0 || a === n - 1 ? 0.0 : 1.0, wb = b === n - 1 ? 0.0 : 1.0;
        if (wa + wb === 0) continue;
        const s = (d - 1) / d / (wa + wb);
        q[a][0] += dx * s * wa;
        q[a][1] += dy * s * wa;
        q[b][0] -= dx * s * wb;
        q[b][1] -= dy * s * wb;
      }
    }
    for (let i = 0; i < n * n; i++) {
      v[i] = [q[i][0] - p[i][0], q[i][1] - p[i][1]];
      p[i] = [q[i][0], q[i][1]];
    }
    if (t % 3 === 2) $(`${t + 1} コマ目。糸の長さを ${times} 回ずつ直す。上の 2 つの角だけが止まっている。`, Plane("布", { box: [-1.5, -5.5, 6, 0.8], seg: { i: link.map(([a, b]) => [...p[a], ...p[b]]) }, pt: { c: p.filter((_, i) => i !== 0 && i !== n - 1), p: [p[0], p[n - 1]] } }));
  }
  return p;
}

export const card: Card = {
  id: "position-based-cloth",
  name: "位置ベース法の布",
  category: "CG・3Dレンダリング",
  sub: "アニメーション",
  cost: "1 コマが O(ばねの数 × くり返し)",
  summary: "布の格子の「たて・よこ・ななめ」の長さを順番に直していき、引っぱっても形の保たれる布を作る。",
  about: [
    "2007 年、ミュラーたちは、力ではなく「守ってほしい条件」を位置で直す方法を、位置ベース法としてまとめた。長さだけでなく、体積や曲がりの角度も同じ形で書ける。正確さより、決して飛び散らないことが大切なゲームや撮影の現場で、布・髪・やわらかい体に広く使われている。",
  ],
  steps: [
    "点を、速さと重力で動かしてみる",
    "条件ごとに、ずれの分だけ位置を直す",
    "直した位置と前の位置の差を、新しい速さにする",
  ],
  traits: [
    "重さ: 重い点ほど、直す量を小さくする",
    "弱点: 固さが、くり返しの回数で変わる(改良版で直せる)",
  ],
  legend: { c: "布の点", p: "止めた点", i: "布の糸" },
  input: () => [5, 30, 6],
  main: cloth,
  check: (out: float[][]) => out.every((p) => Number.isFinite(p[1])),
};
