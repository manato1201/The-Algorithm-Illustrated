import { $, Plot, curve, f, nextRand, type Card, type int, type float } from "../kit.ts";

function threshold(start: float, wide: float, steps: int, seed: int): float {
  let x = start, s = seed, e = 0.09 * (x - 3) * (x - 3) - 1.1 * Math.cos(x * 2.6 - 7.8) - 1.2, best = e;
  const $g = (v: number) => 0.09 * (v - 3) ** 2 - 1.1 * Math.cos(v * 2.6 - 7.8) - 1.2;
  let $b = x;
  for (let t = 1; t <= steps; t++) {
    const room = wide * (1 - t / steps);
    s = nextRand(s);
    const y = Math.max(0, Math.min(10, x + (s / 2147483647 - 0.5) * 1.8));
    const h = 0.09 * (y - 3) * (y - 3) - 1.1 * Math.cos(y * 2.6 - 7.8) - 1.2;
    if (h - e < room) {
      x = y;
      e = h;
    }
    if (e < best) {
      best = e;
      $b = x;
    }
    if (t % 20 === 0) $(`${t} 回目。悪くなってよい幅は ${f(room)}。${room > 0.9 ? "まだ谷を越えられる。" : room > 0.3 ? "だんだん越えにくくなる。" : "ほとんど下るだけになる。"}`, Plot("地形と、いま許す高さ", { box: [0, -2.6, 10, 4.5], line: { i: [curve($g, 0, 10, 120)], p: [[[0, e + room], [10, e + room]]] }, pt: { c: [[x, e]], d: [[$b, best]] } }), { 見つけた最小: f(best) });
  }
  return best;
}

export const card: Card = {
  id: "threshold-accepting",
  name: "しきい値受理法",
  category: "最適化・確率的手法",
  sub: "局所探索",
  cost: "O(回数)",
  summary: "「少しくらい悪くなっても、この幅までなら動く」という決まりだけで、くじを使わずに浅い谷を抜ける。",
  about: [
    "1990 年、ドゥエックとショイアーは、焼きなましの確率の計算は本当に要るのかと考え、悪くなる幅の上限だけを決めて、だんだん 0 へ狭めていく方法を試した。ずっと単純なのに、巡回セールスマン問題で同じくらい良い答えが出た。確率の計算がない分、速い。",
  ],
  steps: [
    "許す幅を大きめに決める",
    "近くへ動いてみて、悪くなる分が幅より小さければ動く",
    "幅を少しずつ狭める",
    "0 になったら、良くなる動きだけになる",
  ],
  traits: [
    "焼きなましとの違い: 指数の計算も、くじも、受け入れの判断には使わない",
    "仲間: 大洪水法、遅延受理",
  ],
  legend: { c: "いまいる所", p: "許す高さ", d: "見つけた最小", i: "地形" },
  big: true,
  input: () => [8.6, 1.5, 300, 6],
  main: threshold,
  check: (out: float) => out < -2,
};
