import { $, Plane, f, nextRand, range, type Card, type int, type float } from "../kit.ts";

function cost(x: float, y: float): float {
  return (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8);
}
function jaya(n: int, rounds: int, seed: int): float {
  const p: float[][] = [];
  let s = seed, best = 0;
  for (let i = 0; i < n; i++) {
    s = nextRand(s);
    const x = (s / 2147483647) * 8 - 4;
    s = nextRand(s);
    p.push([x, (s / 2147483647) * 8 - 4]);
  }
  const $ring = [0.7, 1.6, 2.8].map((r) => range(37).map((i) => [1.2 + r * Math.cos((i * Math.PI) / 18), -0.8 + r * Math.sin((i * Math.PI) / 18)]));
  for (let t = 1; t <= rounds; t++) {
    let bad = 0;
    best = 0;
    for (let i = 1; i < n; i++) {
      if (cost(p[i][0], p[i][1]) < cost(p[best][0], p[best][1])) best = i;
      if (cost(p[i][0], p[i][1]) > cost(p[bad][0], p[bad][1])) bad = i;
    }
    const g = [...p[best]], b = [...p[bad]];
    const $old = p.map((q) => [...q]);
    let $n = 0;
    for (let i = 0; i < n; i++) {
      const q: float[] = [];
      for (let k = 0; k < 2; k++) {
        s = nextRand(s);
        const r1 = s / 2147483647;
        s = nextRand(s);
        const r2 = s / 2147483647, a = Math.abs(p[i][k]);
        q.push(p[i][k] + r1 * (g[k] - a) - r2 * (b[k] - a));
      }
      if (cost(q[0], q[1]) < cost(p[i][0], p[i][1])) {
        p[i] = q;
        $n++;
      }
    }
    if (t < 6 || t % 3 === 0) $(`${t} 回目。${$n} 個の点が、良い方へ動いた。`, Plane("2 つの値の組", { box: [-4.2, -4.2, 4.2, 4.2], line: { i: $ring }, seg: { c: $old.map((q, i) => [...q, ...p[i]]) }, pt: { c: p, d: [g], s: [b] } }), { "いちばん良い値": f(Math.min(...p.map((q) => cost(q[0], q[1]))), 4) });
  }
  return cost(p[best][0], p[best][1]);
}

export const card: Card = {
  id: "jaya-algorithm",
  name: "ジャヤ法",
  category: "シミュレーション・群知能",
  sub: "群知能最適化",
  cost: "1 回が O(数)",
  summary: "「いちばん良い点へ近づき、いちばん悪い点から離れる」という 1 つの式だけで探す、最も短い群れの探索。",
  about: [
    "サンスクリット語で「勝利」。2016 年、ラオが、前に作った方法をさらに削って、式を 1 つにした。近づくだけだと全員が同じ所に集まるが、悪い点から離れる動きも足すので、早く固まりにくい。決める値は人数と回数だけで、数行で書ける。",
  ],
  steps: [
    "いちばん良い点と、いちばん悪い点を探す",
    "x + r1(良い − |x|) − r2(悪い − |x|) へ動いてみる",
    "良くなったときだけ採る",
  ],
  traits: [
    "長所: 調整の値がなく、短く書ける",
    "弱点: 谷が多い問題では、別の方法と組み合わせる",
  ],
  legend: { c: "点", d: "いちばん良い", s: "いちばん悪い", i: "低い所の線" },
  big: true,
  input: () => [9, 28, 3],
  main: jaya,
  check: (out: float) => out < 0.1,
};
