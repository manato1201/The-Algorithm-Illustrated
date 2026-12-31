import { $, Plane, fill, nextRand, range, type Card, type int, type float } from "../kit.ts";

function glowworm(n: int, steps: int, seed: int): int {
  const p: float[][] = [], light = fill(n, 5.0), eye = fill(n, 2.5);
  let s = seed;
  for (let i = 0; i < n; i++) {
    s = nextRand(s);
    const x = (s / 2147483647) * 8 - 4;
    s = nextRand(s);
    p.push([x, (s / 2147483647) * 8 - 4]);
  }
  const $ring = [[-2, -1], [2, 1.5]].flatMap(([a, b]) => [0.6, 1.2, 1.9].map((r) => range(33).map((i) => [a + r * Math.cos((i * Math.PI) / 16), b + r * Math.sin((i * Math.PI) / 16)])));
  for (let t = 0; t < steps; t++) {
    for (let i = 0; i < n; i++) {
      const [x, y] = p[i];
      const h = 3 * Math.exp((-(x + 2) * (x + 2) - (y + 1) * (y + 1)) / 3) + 3 * Math.exp((-(x - 2) * (x - 2) - (y - 1.5) * (y - 1.5)) / 3);
      light[i] = light[i] * 0.6 + h * 0.6;
    }
    if (t % 2 === 0) $(`${t + 1} 回目。見える範囲で、自分より明るい仲間へ近づく。`, Plane("2 つの山", { box: [-4.4, -4.4, 4.4, 4.4], line: { i: $ring }, circ: { p: [[p[0][0], p[0][1], eye[0]]] }, pt: { c: p, d: [[-2, -1], [2, 1.5]] } }));
    const next: float[][] = [];
    for (let i = 0; i < n; i++) {
      const seen: int[] = [];
      for (let j = 0; j < n; j++) {
        const d = Math.hypot(p[j][0] - p[i][0], p[j][1] - p[i][1]);
        if (j !== i && d < eye[i] && light[j] > light[i]) seen.push(j);
      }
      let x = p[i][0], y = p[i][1];
      if (seen.length > 0) {
        s = nextRand(s);
        const j = seen[Math.floor(s / 64) % seen.length];
        const d = Math.hypot(p[j][0] - x, p[j][1] - y) + 0.0001;
        x += (Math.min(0.2, d) * (p[j][0] - x)) / d;
        y += (Math.min(0.2, d) * (p[j][1] - y)) / d;
      }
      next.push([x, y]);
      eye[i] = Math.min(2.5, Math.max(0.3, eye[i] + 0.08 * (4 - seen.length)));
    }
    for (let i = 0; i < n; i++) p[i] = next[i];
  }
  let left = 0, right = 0;
  for (const [x, y] of p) {
    if (Math.hypot(x + 2, y + 1) < 1) left++;
    if (Math.hypot(x - 2, y - 1.5) < 1) right++;
  }
  $(`左の山に ${left} 匹、右の山に ${right} 匹。群れが分かれて、2 つとも見つけた。`, Plane("2 つの山", { box: [-4.4, -4.4, 4.4, 4.4], line: { i: $ring }, pt: { c: p, d: [[-2, -1], [2, 1.5]] } }));
  return (left > 0 ? 1 : 0) + (right > 0 ? 1 : 0);
}

export const card: Card = {
  id: "glowworm-swarm-optimization",
  name: "ツチボタル群最適化",
  category: "シミュレーション・群知能",
  sub: "群知能最適化",
  cost: "1 回が O(数²)",
  summary: "自分の見える範囲で明るい仲間へ寄るだけにして、群れを分かれさせ、いくつもある山を同時に見つける。",
  about: [
    "多くの群れの探索は、全員が 1 つの山に集まってしまう。音の出どころを何か所も探したいときなど、山を全部知りたいこともある。2005 年、クリシュナナンドとゴーズは、見える範囲を仲間の数で広げたり縮めたりすると、群れが自然に分かれることを示した。",
  ],
  steps: [
    "場所の高さに応じて、光の強さを変える",
    "見える範囲の、自分より明るい仲間からくじで 1 匹を選んで近づく",
    "仲間が多ければ範囲を縮め、少なければ広げる",
  ],
  traits: [
    "長所: 山が何個あるかを、前もって知らなくてよい",
    "弱点: 山と山が近いと、1 つにまとまってしまう",
  ],
  legend: { c: "ツチボタル", p: "見える範囲", i: "山の高さの線", d: "山の頂上" },
  big: true,
  input: () => [16, 36, 10],
  main: glowworm,
  check: (out: int) => out === 2,
};
