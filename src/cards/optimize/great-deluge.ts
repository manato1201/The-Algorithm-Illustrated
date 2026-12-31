import { $, Plot, curve, f, nextRand, type Card, type int, type float } from "../kit.ts";

function deluge(start: float, steps: int, rain: float, seed: int): float {
  let x = start, s = seed, water = -2.2, best = -9.0;
  const $g = (v: number) => Math.sin(v * 2.1) * 1.3 + 2.4 * Math.exp(-((v - 7) ** 2) / 5);
  let $b = start;
  for (let t = 1; t <= steps; t++) {
    s = nextRand(s);
    const y = Math.max(0, Math.min(10, x + (s / 2147483647 - 0.5) * 2.2));
    const h = Math.sin(y * 2.1) * 1.3 + 2.4 * Math.exp((-(y - 7) * (y - 7)) / 5);
    if (h > water) {
      x = y;
      water += rain;
      if (h > best) $b = y;
      best = Math.max(best, h);
    }
    if (t % 18 === 0 || t === steps) $(`${t} 回目。水位は ${f(water)}。水の上なら、低い方へも歩ける。`, Plot("地形と水位", { box: [0, -2.4, 10, 4], line: { i: [curve($g, 0, 10, 120)], p: [[[0, water], [10, water]]] }, pt: { c: [[x, $g(x)]], d: [[$b, best]] } }), { いちばん高かった所: f(best) });
  }
  return best;
}

export const card: Card = {
  id: "great-deluge",
  name: "大洪水法",
  category: "最適化・確率的手法",
  sub: "局所探索",
  cost: "O(回数)",
  summary: "水位を少しずつ上げながら、水につからない場所なら上りでも下りでも歩いてよいことにして、高い所を探す。",
  about: [
    "焼きなましでは、温度と確率の決め方に悩む。1993 年、ドゥエックは、確率を使わずに「水位」1 つだけで同じ働きをする方法を考えた。雨が降り続ける地形を、靴をぬらさないように歩く人を思いうかべるとよい。最後は、どこかの山の頂上に追い上げられる。",
  ],
  steps: [
    "でたらめな所から始め、水位を低くしておく",
    "近くの場所へ、水の上なら必ず動く",
    "動くたびに、水位を少し上げる",
    "動けなくなったら終わり",
  ],
  traits: [
    "決めること: 水位を上げる速さだけ。遅いほど良い答えになりやすい",
    "焼きなましとの違い: 下りてよいかどうかを、くじで決めない",
  ],
  legend: { c: "いまいる所", p: "水位", d: "いちばん高かった所", i: "地形" },
  big: true,
  input: () => [1.2, 260, 0.021, 13],
  main: deluge,
  check: (out: float) => out > 3.3,
};
