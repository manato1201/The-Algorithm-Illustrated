import { $, Bars, Plot, curve, f, fill, nextRand, type Card, type int, type float } from "../kit.ts";

function temper(temp: float[], steps: int, seed: int): float {
  const n = temp.length, x = fill(n, -3.0), e: float[] = [];
  for (const v of x) e.push(0.12 * (v - 2) * (v - 2) - 1.6 * Math.exp(-(v - 2) * (v - 2) * 4) - 0.9 * Math.exp(-(v + 3) * (v + 3) * 2));
  let s = seed, best = e[0], swaps = 0;
  const $g = (v: number) => 0.12 * (v - 2) * (v - 2) - 1.6 * Math.exp(-(v - 2) * (v - 2) * 4) - 0.9 * Math.exp(-(v + 3) * (v + 3) * 2), $see = (say: string) => $(say, Plot("地形と、3 つの探索の場所", { box: [-5, -2, 5, 5], line: { i: [curve($g, -5, 5, 100)] }, pt: { s: [[x[2], e[2]]], p: [[x[1], e[1]]], c: [[x[0], e[0]]] } }), Bars("高さ(冷たい・中くらい・熱い)", e.map((v) => +v.toFixed(2)), { c: 0, p: 1, s: 2 }), { 見つけた最小: f(best), 取りかえた回数: swaps });
  $see("3 つとも、左の浅い谷から始める。");
  for (let t = 1; t <= steps; t++) {
    for (let i = 0; i < n; i++) {
      s = nextRand(s);
      const y = Math.max(-5, Math.min(5, x[i] + (s / 2147483647 - 0.5) * 1.2));
      const h = 0.12 * (y - 2) * (y - 2) - 1.6 * Math.exp(-(y - 2) * (y - 2) * 4) - 0.9 * Math.exp(-(y + 3) * (y + 3) * 2);
      s = nextRand(s);
      if (h <= e[i] || s / 2147483647 < Math.exp((e[i] - h) / temp[i])) {
        x[i] = y;
        e[i] = h;
      }
      best = Math.min(best, e[i]);
    }
    if (t % 4 === 0) {
      const i = Math.floor(t / 4) % (n - 1);
      const gain = (1 / temp[i] - 1 / temp[i + 1]) * (e[i] - e[i + 1]);
      s = nextRand(s);
      if (gain >= 0 || s / 2147483647 < Math.exp(gain)) {
        const a = x[i], b = e[i];
        x[i] = x[i + 1];
        e[i] = e[i + 1];
        x[i + 1] = a;
        e[i + 1] = b;
        swaps++;
        if (swaps % 3 === 1) $see(`${t} 歩目。温度 ${temp[i]} と ${temp[i + 1]} の探索が、場所を取りかえた。`);
      }
    }
  }
  $see(`冷たい探索が、右の深い谷に着いている。最小は ${f(best)}。`);
  return best;
}

export const card: Card = {
  id: "parallel-tempering",
  name: "レプリカ交換法",
  category: "最適化・確率的手法",
  sub: "進化的・確率的手法",
  cost: "O(段の数 × 歩数)",
  summary: "熱い探索と冷たい探索を同時に走らせ、ときどき居場所を取りかえて、冷たい方が浅い谷に閉じこめられるのを防ぐ。",
  about: [
    "焼きなましは、冷やす速さを決めるのが難しく、冷えたら戻れない。1986 年にスウェンドセンとワンが考え、1990 年代に福島孝治さんたちが磨いた方法は、冷やさずに、いろいろな温度を並べて走らせる。熱い方が見つけた谷を、冷たい方が受け取って深く調べる。",
  ],
  steps: [
    "温度の違う探索を、同時に少しずつ進める",
    "となりの温度どうしで、場所を取りかえるか決める",
    "冷たい方が高い所にいれば必ず、そうでなくても確率で取りかえる",
    "いちばん冷たい探索の答えを使う",
  ],
  traits: [
    "正しさ: 取りかえの確率を決まり通りにすれば、つりあいが崩れない",
    "並列: 温度ごとに別の計算機で走らせられる",
  ],
  legend: { c: "冷たい探索", p: "中くらい", s: "熱い探索", d: "いちばん良い所" },
  big: true,
  input: () => [[0.08, 0.5, 2.5], 160, 4],
  main: temper,
  check: (out: float) => out < -1.5,
};
