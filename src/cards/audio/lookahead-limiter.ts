import { $, Bars, Plot, range, series, type Card, type int, type float } from "../kit.ts";

function limiter(x: int[], top: int, w: int): float[] {
  const n = x.length, need: float[] = [], low: float[] = [], out: float[] = [];
  for (const v of x) need.push(Math.min(1.0, top / v));
  $("大きすぎる所に、必要な音量を求める。", Bars("もとの音", x, { s: range(n).filter((i) => x[i] > top) }), Plot("音量", { line: { i: [series(need)] } }));
  for (let i = 0; i < n; i++) {
    let m = 1.0;
    for (let k = i; k < Math.min(n, i + w); k++) m = Math.min(m, need[k]);
    low.push(m);
  }
  $(`${w} 標本先までの、いちばん小さい音量を選ぶ。大きな音が来る前から下がる。`, Bars("もとの音", x, { s: range(n).filter((i) => x[i] > top) }), Plot("音量", { line: { i: [series(need)], p: [series(low)] } }));
  const $g: number[] = [];
  for (let i = 0; i < n; i++) {
    let g = 0.0;
    for (let k = 0; k < w; k++) g += (i - k >= 0 ? low[i - k] : low[0]) / w;
    out.push(x[i] * g);
    $g.push(g);
    if (i % 3 === 2 || i === n - 1) $("平均してなめらかにした音量を掛ける。", Plot("音量", { line: { i: [series(need)], p: [series(low)], c: [series($g)] } }), Bars("抑えた音", out.map((v) => Math.round(v * 10) / 10), { d: range(out.length) }));
  }
  return out;
}

export const card: Card = {
  id: "lookahead-limiter",
  name: "先読みリミッター",
  category: "音響・信号処理",
  sub: "音響効果・DSP",
  cost: "ならして O(1)",
  summary: "少し先の大きな音を前もって見つけ、そこに着くまでに音量をなめらかに下げて、音割れを防ぐ。",
  about: [
    "音の大きさには上限があり、超えると切れてひどい音になる。急に音量を下げても、それ自体が耳ざわりになる。そこで音を少しだけ遅らせておき、「これから来る大きな音」を先に知って、なめらかに下げておく。放送や音楽の仕上げに欠かせない道具。",
  ],
  steps: [
    "標本ごとに、上限に収まる音量を求める",
    "少し先までの中で、最も小さい音量を選ぶ",
    "さらに平均してなめらかにし、遅らせた音に掛ける",
  ],
  traits: [
    "保証: 先読みの幅と平均の幅を同じにすると、必ず上限に収まる",
    "計算量: 最小値を両端キューで求めれば、ならして O(1)",
  ],
  legend: { i: "もとの音", s: "上限", d: "抑えた音", c: "音量" },
  input: () => [[2, 3, 2, 4, 3, 9, 12, 5, 3, 2, 4, 3, 2, 7, 3, 2], 6, 3],
  main: limiter,
  check: (out: float[]) => out.every((v) => v <= 6 + 1e-9),
};
