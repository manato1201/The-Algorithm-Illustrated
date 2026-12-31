import { $, Plane, f, fill, nextRand, range, sortBy, type Card, type int, type float } from "../kit.ts";

function cost(x: float, y: float): float {
  return (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8);
}
function bacteria(n: int, rounds: int, seed: int): float {
  const p: float[][] = [];
  let s = seed, best: float = 1e9;
  for (let i = 0; i < n; i++) {
    s = nextRand(s);
    const x = (s / 2147483647) * 8 - 4;
    s = nextRand(s);
    p.push([x, (s / 2147483647) * 8 - 4]);
  }
  const $ring = [0.7, 1.6, 2.8].map((r) => range(37).map((i) => [1.2 + r * Math.cos((i * Math.PI) / 18), -0.8 + r * Math.sin((i * Math.PI) / 18)]));
  const food = fill(n, 0.0);
  for (let t = 1; t <= rounds; t++) {
    const $w: number[][] = [];
    for (let i = 0; i < n; i++) {
      s = nextRand(s);
      const a = (s / 2147483647) * 2 * Math.PI;
      const dx = 0.35 * Math.cos(a), dy = 0.35 * Math.sin(a), $o = [...p[i]];
      for (let k = 0; k < 5; k++) {
        const x = p[i][0] + dx, y = p[i][1] + dy;
        if (cost(x, y) >= cost(p[i][0], p[i][1])) break;
        p[i] = [x, y];
      }
      food[i] += cost(p[i][0], p[i][1]);
      best = Math.min(best, cost(p[i][0], p[i][1]));
      $w.push([...$o, ...p[i]]);
    }
    if (t < 5 || t % 2 === 0) $(`${t} 回目。くじの向きへ、良くなる間だけ泳ぐ。`, Plane("2 つの値の組", { box: [-4.2, -4.2, 4.2, 4.2], line: { i: $ring }, seg: { p: $w }, pt: { c: p } }), { "いちばん良い値": f(best, 3) });
    if (t % 6 === 0) {
      const order = range(n);
      sortBy(order, (i) => food[i]);
      const half = Math.floor(n / 2);
      for (let k = 0; k < half; k++) p[order[k + half]] = [p[order[k]][0], p[order[k]][1]];
      for (let i = 0; i < n; i++) food[i] = 0;
      $("よく食べた半分が 2 つに分かれ、残りの半分は消える。", Plane("2 つの値の組", { box: [-4.2, -4.2, 4.2, 4.2], line: { i: $ring }, pt: { d: p } }), { "いちばん良い値": f(best, 3) });
    }
  }
  return best;
}

export const card: Card = {
  id: "bacterial-foraging-optimization",
  name: "細菌の採餌最適化",
  category: "シミュレーション・群知能",
  sub: "群知能最適化",
  cost: "1 回が O(数 × 泳ぐ歩数)",
  summary: "「向きを変えて、良くなる間だけ泳ぐ」動きをくり返し、よく食べた半分だけが 2 つに分かれて増える。",
  about: [
    "大腸菌は目も地図も持たないが、濃い方へ進む間は泳ぎ続け、薄くなると向きを変えるだけで、えさにたどり着く。2002 年、パッシーノは、この動きと増え方を探索の手順にした。傾きを計算せず、「前より良いか」だけで進むのが特徴。",
  ],
  steps: [
    "でたらめな向きに 1 歩動く",
    "良くなる間は、同じ向きに泳ぎ続ける(数歩まで)",
    "何回かごとに、成績の悪い半分を、良い半分の写しに替える",
  ],
  traits: [
    "長所: 値がざわついていても、大きく崩れない",
    "弱点: 泳ぐ歩幅の選び方で、速さが大きく変わる",
  ],
  legend: { c: "細菌", p: "泳いだ道", d: "増えた細菌", i: "低い所の線" },
  big: true,
  input: () => [8, 20, 5],
  main: bacteria,
  check: (out: float) => out < 0.3,
};
