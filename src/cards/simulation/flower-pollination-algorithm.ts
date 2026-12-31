import { $, Plane, f, nextRand, range, type Card, type int, type float } from "../kit.ts";

function cost(x: float, y: float): float {
  return (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8);
}
function pollination(n: int, rounds: int, seed: int): float {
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
    const $far: number[][] = [], $near: number[][] = [];
    for (let i = 0; i < n; i++) {
      if (cost(p[i][0], p[i][1]) < cost(p[best][0], p[best][1])) best = i;
    }
    for (let i = 0; i < n; i++) {
      s = nextRand(s);
      const far = Math.floor(s / 64) % 10 < 8;
      s = nextRand(s);
      const u = s / 2147483647;
      let x = 0.0, y = 0.0;
      if (far) {
        // たまに大きな値になる歩幅
        const step = 0.25 * Math.pow(u + 0.01, -0.6);
        x = p[i][0] + step * (p[best][0] - p[i][0]);
        y = p[i][1] + step * (p[best][1] - p[i][1]);
      } else {
        s = nextRand(s);
        const a = Math.floor(s / 64) % n, b = Math.floor(s / 4096) % n;
        x = p[i][0] + u * (p[a][0] - p[b][0]);
        y = p[i][1] + u * (p[a][1] - p[b][1]);
      }
      if (cost(x, y) < cost(p[i][0], p[i][1])) {
        const $q = (far ? $far : $near).push([...p[i], x, y]);
        p[i] = [x, y];
      }
    }
    if (t < 6 || t % 4 === 0) $(`${t} 回目。遠くへの移動 ${$far.length} 回、近くの移動 ${$near.length} 回が採られた。`, Plane("2 つの値の組", { box: [-4.2, -4.2, 4.2, 4.2], line: { i: $ring }, seg: { p: $far, c: $near }, pt: { c: p, d: [p[best]] } }), { "いちばん良い値": f(Math.min(...p.map((q) => cost(q[0], q[1]))), 4) });
  }
  return cost(p[best][0], p[best][1]);
}

export const card: Card = {
  id: "flower-pollination-algorithm",
  name: "花の受粉アルゴリズム",
  category: "シミュレーション・群知能",
  sub: "群知能最適化",
  cost: "1 回が O(数)",
  summary: "虫が遠くへ運ぶ「大きな移動」と、となりの花どうしの「小さな移動」を、くじで切り替えて探す。",
  about: [
    "2012 年、ヤンは、花粉の運ばれ方に、遠くへの大きな移動と近くの小さな移動の 2 つがあることを、探索の広さと細かさに当てはめた。遠くへの移動には、たまに大きく飛ぶレヴィ飛行を使う。虫は同じ種類の花を選ぶので、良い花へ向かって運ばれる。",
  ],
  steps: [
    "くじで、遠くへ運ぶか近くで済ませるかを決める",
    "遠く: いちばん良い花の方へ、たまに大きく飛ぶ歩幅で動く",
    "近く: 別の 2 つの花の差だけ動く。良くなれば採る",
  ],
  traits: [
    "割合: 遠くへ運ぶのを 8 割にすることが多い",
    "仲間: カッコウ探索も、同じレヴィ飛行を使う",
  ],
  legend: { c: "花", d: "いちばん良い花", p: "遠くへの移動", i: "低い所の線" },
  big: true,
  input: () => [9, 36, 2],
  main: pollination,
  check: (out: float) => out < 0.1,
};
