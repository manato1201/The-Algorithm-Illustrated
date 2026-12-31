import { $, Plot, curve, f, near, nextRand, type Card, type int, type float } from "../kit.ts";

function lombScargle(n: int, truth: float, tries: int, seed: int): float {
  const t: float[] = [], y: float[] = [];
  let s = seed, now = 0.0;
  for (let i = 0; i < n; i++) {
    s = nextRand(s);
    now += 0.2 + (s / 2147483647) * 1.1;
    t.push(now);
    s = nextRand(s);
    y.push(Math.sin(truth * now + 0.6) + (s / 2147483647 - 0.5) * 0.6);
  }
  let best = 0.0, top = -1.0;
  const $h: number[][] = [];
  for (let k = 1; k <= tries; k++) {
    const w = k * 0.08;
    let a = 0.0, b = 0.0;
    for (const v of t) {
      a += Math.sin(2 * w * v);
      b += Math.cos(2 * w * v);
    }
    const tau = Math.atan2(a, b) / (2 * w);
    let yc = 0.0, ys = 0.0, cc = 0.0, ss = 0.0;
    for (let i = 0; i < n; i++) {
      const c = Math.cos(w * (t[i] - tau)), d = Math.sin(w * (t[i] - tau));
      yc += y[i] * c;
      ys += y[i] * d;
      cc += c * c;
      ss += d * d;
    }
    const p = (yc * yc / cc + ys * ys / ss) / 2;
    $h.push([w, p]);
    if (p > top) {
      top = p;
      best = w;
    }
    if (k % 2 === 0 || Math.abs(w - truth) < 0.1) $(`速さ ${f(w)} の波を当てはめる。強さは ${f(p, 1)}。`, Plot("測った値(時刻はばらばら)と、試す波", { line: { c: [curve((x) => (yc / cc) * Math.cos(w * (x - tau)) + (ys / ss) * Math.sin(w * (x - tau)), 0, t[n - 1], 120)] }, pt: { i: t.map((v, i) => [v, y[i]]) } }), Plot("速さごとの強さ", { line: { i: [[[0, 0], [3.2, 0]], [[0, 13], [0, 13]]], c: [$h] }, pt: { d: [[best, top]] } }));
  }
  return best;
}

export const card: Card = {
  id: "lomb-scargle-periodogram",
  name: "ロム・スカーグル法",
  category: "数値計算",
  sub: "信号処理",
  cost: "O(標本の数 × 試す周期の数)",
  summary: "測った時刻がばらばらでも、いろいろな速さの波を最小二乗で当てはめ、かくれた周期を見つける。",
  about: [
    "星の明るさは、晴れた夜にしか測れない。ふつうのフーリエ変換は、同じ間隔で測った値が前提なので使えない。1976 年にロム、1982 年にスカーグルが、時刻がばらばらでも正しく比べられる式にまとめた。太陽の外の惑星や、明るさの変わる星を探すのに使われている。",
  ],
  steps: [
    "試す速さ ω ごとに、sin と cos がちょうど直角になるずらし τ を決める",
    "それぞれの波と値を掛けて足し、強さを出す",
    "いちばん強い ω が、かくれた周期",
  ],
  traits: [
    "長所: 測り忘れや、穴のある記録でもそのまま使える",
    "注意: 観測の間隔そのものの周期(1 日など)が、にせの山になる",
  ],
  legend: { i: "測った値", c: "いま試す波", d: "いちばん強い所" },
  big: true,
  input: () => [26, 1.7, 40, 4],
  main: lombScargle,
  check: (out: float) => near(out, 1.7, 0.11),
};
