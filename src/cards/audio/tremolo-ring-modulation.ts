import { $, Plot, curve, eq, series, type Card, type int, type float } from "../kit.ts";

function ringMod(f0: int, mod: int[], n: int): int[][] {
  const out: int[][] = [];
  for (const g of mod) {
    const y: float[] = [], top: int[] = [];
    for (let i = 0; i < n; i++) y.push(Math.sin((2 * Math.PI * f0 * i) / n) * Math.sin((2 * Math.PI * g * i) / n));
    const $p: number[] = [];
    // 高さごとの大きさを、直接計算して調べる
    for (let k = 0; k < 40; k++) {
      let s = 0.0, c = 0.0;
      for (let i = 0; i < n; i++) {
        s += y[i] * Math.sin((2 * Math.PI * k * i) / n);
        c += y[i] * Math.cos((2 * Math.PI * k * i) / n);
      }
      const p = (2 * Math.hypot(s, c)) / n;
      $p.push(p);
      if (p > 0.3) top.push(k);
    }
    out.push(top);
    $(`${g} の速さの波を掛ける。${g < 3 ? "大きさが揺れて聞こえる。" : "もとの音とは違う音色に聞こえる。"}`, Plot("できた波", { line: { d: [series(y)], i: [curve((x) => Math.sin((2 * Math.PI * g * x) / n), 0, n, 90)] } }));
    $(`高さを調べると、${f0} は消えて ${top.join(" と ")} の 2 つになっている。`, Plot("できた波", { line: { d: [series(y)] } }), Plot("高さごとの大きさ", { line: { c: [series($p)] }, pt: { c: top.map((k) => [k, $p[k]]), p: [[f0, 0]] } }));
  }
  return out;
}

export const card: Card = {
  id: "tremolo-ring-modulation",
  name: "トレモロとリングモジュレーション",
  category: "音響・信号処理",
  sub: "音響効果・DSP",
  cost: "1 標本が O(1)",
  summary: "音にゆっくりした波を掛けると大きさが揺れ、速い波を掛けると、もとにない高さの音が生まれる。",
  about: [
    "同じ「波を掛ける」計算なのに、掛ける波がゆっくりなら音の大きさが揺れるトレモロに、速くなると金属のような別の音色になる。掛け算すると、2 つの高さの和と差の音に変わるからだ。1960 年代のイギリスのドラマで、ロボットの声を作るのにも使われた。",
  ],
  steps: [
    "もとの音に、低い波(1 秒に数回)を掛ける → 大きさが揺れる",
    "掛ける波を速くしていく",
    "もとの高さ f と掛ける g が、f + g と f − g の 2 つに変わる",
  ],
  traits: [
    "式: sin(a) × sin(b) = (cos(a−b) − cos(a+b)) ÷ 2",
    "使いどころ: ギターの効果、ロボットの声",
  ],
  legend: { i: "掛ける波", d: "できた波", c: "できた高さ", p: "もとの高さ" },
  input: () => [20, [1, 2, 5, 9], 96],
  main: ringMod,
  check: (out: int[][]) => eq(out, [[19, 21], [18, 22], [15, 25], [11, 29]]),
};
