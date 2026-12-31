import { $, Plane, f, nextRand, range, type Card, type int, type float } from "../kit.ts";

function cost(x: float, y: float): float {
  return (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8);
}
function harmony(size: int, steps: int, seed: int): float {
  const mem: float[][] = [];
  let s = seed;
  for (let i = 0; i < size; i++) {
    const p: float[] = [];
    for (let k = 0; k < 2; k++) {
      s = nextRand(s);
      p.push((s / 2147483647) * 8 - 4);
    }
    mem.push(p);
  }
  let best = 0;
  const $ring = [0.7, 1.6, 2.8].map((r) => range(37).map((i) => [1.2 + r * Math.cos((i * Math.PI) / 18), -0.8 + r * Math.sin((i * Math.PI) / 18)]));
  for (let t = 1; t <= steps; t++) {
    const p: float[] = [];
    for (let k = 0; k < 2; k++) {
      s = nextRand(s);
      const pick = s % 100;
      s = nextRand(s);
      let v = (s / 2147483647) * 8 - 4;
      if (pick < 90) {
        v = mem[Math.floor(s / 64) % size][k];
        s = nextRand(s);
        if (Math.floor(s / 64) % 100 < 35) {
          s = nextRand(s);
          v += (s / 2147483647) * 0.8 - 0.4;
        }
      }
      p.push(v);
    }
    let bad = 0;
    best = 0;
    for (let i = 1; i < size; i++) {
      if (cost(mem[i][0], mem[i][1]) > cost(mem[bad][0], mem[bad][1])) bad = i;
      if (cost(mem[i][0], mem[i][1]) < cost(mem[best][0], mem[best][1])) best = i;
    }
    const good = cost(p[0], p[1]) < cost(mem[bad][0], mem[bad][1]);
    if (t < 5 || t % 9 === 0) $(good ? `${t} 回目。新しい組の値は ${f(cost(p[0], p[1]))}。いちばん悪い組と入れ替える。` : `${t} 回目。新しい組は、どの組よりも悪い。捨てる。`, Plane("2 つの値の組", { box: [-4.2, -4.2, 4.2, 4.2], line: { i: $ring }, pt: { p: mem.filter((_, i) => i !== best), d: [mem[best]], c: [p] } }), { "いちばん良い値": f(cost(mem[best][0], mem[best][1]), 3) });
    if (good) mem[bad] = p;
  }
  return cost(mem[best][0], mem[best][1]);
}

export const card: Card = {
  id: "harmony-search",
  name: "ハーモニーサーチ",
  category: "シミュレーション・群知能",
  sub: "群知能最適化",
  cost: "1 回が O(値の数)",
  summary: "音楽家が即興で音を合わせるように、覚えている良い組から音を借り、少しずらして、悪い組と入れ替える。",
  about: [
    "2001 年、ギームたちは、即興の演奏で「よく知っている音を出す・少しずらす・でたらめに出す」の 3 つで良い響きを探すことを、そのまま探索の手順にした。値ごとに別々の組から借りられるので、良い部分どうしが混ざりやすい。",
  ],
  steps: [
    "良い組をいくつか覚えておく",
    "値ごとに、覚えた中から借りるか、でたらめに作る。借りたら少しずらすこともある",
    "いちばん悪い組より良ければ入れ替える",
  ],
  traits: [
    "調整: 借りる割合は 9 割、ずらす割合は 3 割ほど",
    "注意: たとえは音楽だが、中身は進化的な探索に近い",
  ],
  legend: { p: "覚えている組", c: "新しい組", d: "いちばん良い組", i: "低い所の線" },
  big: true,
  input: () => [6, 90, 4],
  main: harmony,
  check: (out: float) => out < 0.5,
};
