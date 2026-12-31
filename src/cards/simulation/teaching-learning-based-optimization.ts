import { $, Plane, f, nextRand, range, type Card, type int, type float } from "../kit.ts";

function cost(x: float, y: float): float {
  return (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8);
}
function teaching(n: int, rounds: int, seed: int): float {
  const p: float[][] = [];
  let s = seed, best = 0;
  for (let i = 0; i < n; i++) {
    s = nextRand(s);
    const x = (s / 2147483647) * 8 - 4;
    s = nextRand(s);
    p.push([x, (s / 2147483647) * 8 - 4]);
  }
  const $ring = [0.7, 1.6, 2.8].map((r) => range(37).map((i) => [1.2 + r * Math.cos((i * Math.PI) / 18), -0.8 + r * Math.sin((i * Math.PI) / 18)]));
  for (let t = 0; t < rounds; t++) {
    let mx = 0.0, my = 0.0;
    best = 0;
    for (let i = 0; i < n; i++) {
      mx += p[i][0] / n;
      my += p[i][1] / n;
      if (cost(p[i][0], p[i][1]) < cost(p[best][0], p[best][1])) best = i;
    }
    const tx = p[best][0], ty = p[best][1];
    $(`${t + 1} 回目の授業。平均を、先生のいる方へ動かす。`, Plane("2 つの値の組", { box: [-4.2, -4.2, 4.2, 4.2], line: { i: $ring }, pt: { c: p.filter((_, i) => i !== best), d: [p[best]], p: [[mx, my]] }, seg: { p: [[mx, my, tx, ty]] } }), { "いちばん良い値": f(cost(tx, ty), 4) });
    for (let i = 0; i < n; i++) {
      s = nextRand(s);
      const r = s / 2147483647, k = 1 + (Math.floor(s / 64) % 2);
      const x = p[i][0] + r * (tx - k * mx), y = p[i][1] + r * (ty - k * my);
      if (cost(x, y) < cost(p[i][0], p[i][1])) p[i] = [x, y];
    }
    const $pair: number[][] = [];
    for (let i = 0; i < n; i++) {
      s = nextRand(s);
      const j = (i + 1 + (Math.floor(s / 64) % (n - 1))) % n, r = s / 2147483647;
      const w = cost(p[j][0], p[j][1]) < cost(p[i][0], p[i][1]) ? r : -r;
      const x = p[i][0] + w * (p[j][0] - p[i][0]), y = p[i][1] + w * (p[j][1] - p[i][1]);
      if (cost(x, y) < cost(p[i][0], p[i][1])) {
        $pair.push([...p[i], x, y]);
        p[i] = [x, y];
      }
    }
    if (t < 5) $(`学び合い。${$pair.length} 人が、相手とくらべて良い方へ動いた。`, Plane("2 つの値の組", { box: [-4.2, -4.2, 4.2, 4.2], line: { i: $ring }, pt: { c: p }, seg: { c: $pair } }), { "いちばん良い値": f(Math.min(...p.map((q) => cost(q[0], q[1]))), 4) });
  }
  return cost(p[best][0], p[best][1]);
}

export const card: Card = {
  id: "teaching-learning-based-optimization",
  name: "教える・学び合う最適化(TLBO)",
  category: "シミュレーション・群知能",
  sub: "群知能最適化",
  cost: "1 回が O(数)",
  summary: "いちばんの先生へ平均を近づける「授業」と、2 人で良い方をまねる「学び合い」だけで探す。調整の値が要らない。",
  about: [
    "群れをまねた探索は、強さや割合の調整が多く、それ自体が難しい問題になる。2011 年、ラオたちは、教室の様子から「人数と回数」だけで動く方法を作った。授業で全体の平均が上がり、学び合いで細かく直る。設計の問題で広く試されている。",
  ],
  steps: [
    "授業: 先生と平均の差だけ、全員を動かす",
    "良くなった人だけ、新しい場所を採る",
    "学び合い: 2 人を比べ、良い人の方へ動く",
  ],
  traits: [
    "長所: 決める値が、人数と回数だけ",
    "計算量: 1 回に、1 人あたり 2 度の計算",
  ],
  legend: { c: "生徒", d: "先生(いちばん良い)", p: "平均", i: "低い所の線" },
  big: true,
  input: () => [9, 16, 12],
  main: teaching,
  check: (out: float) => out < 0.02,
};
