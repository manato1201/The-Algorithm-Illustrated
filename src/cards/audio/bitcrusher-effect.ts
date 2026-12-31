import { $, Plot, f, near, range, series, type Card, type int, type float, type Pt } from "../kit.ts";

function bitcrush(n: int, hold: int, levels: int): float[] {
  const out: float[] = [];
  let now = 0.0;
  const $x = range(n).map((i) => Math.sin((2 * Math.PI * i) / 16) * 0.95), $c: Pt[] = [], $s: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const x = Math.sin((2 * Math.PI * i) / 16) * 0.95;
    if (i % hold === 0) {
      now = Math.round(x * levels) / levels;
      const $a = $c.push([i, x]);
    }
    out.push(now);
    const $a = $s.push([i, now], [i + 1, now]);
    if (i % hold === 0) $(`${i} 番で ${f(x)} を読み、${levels * 2 + 1} 段のうち近い ${f(now)} に丸める。${hold} 個分、そのまま出す。`, Plot("音の波", { line: { i: [series($x, 0, 1)], d: [$s.slice()] }, pt: { c: [$c[$c.length - 1]] }, box: [0, -1.1, n, 1.1] }));
  }
  return out;
}

export const card: Card = {
  id: "bitcrusher-effect",
  name: "ビットクラッシャー(わざと荒くする)",
  category: "音響・信号処理",
  sub: "音響効果・DSP",
  cost: "O(サンプル数)",
  summary: "音の高さの段を減らし、同じ値をしばらく保って、昔のゲーム機のような荒い音をわざと作る。",
  about: [
    "1980 年代のゲーム機やサンプラーは、記憶の量が少なく、少ない段と粗い間隔で音を記録していた。その独特のざらついた響きが好まれ、いまでは高音質の音をわざわざ荒くする効果として、曲作りに使われている。デジタルの音の「段」と「間隔」が何をするかが、耳で分かる見本でもある。",
  ],
  steps: [
    "何個かに 1 回だけ、新しい値を読む",
    "その値を、決めた段のいちばん近い所に丸める",
    "次に読むまで、同じ値を出し続ける",
  ],
  traits: [
    "段を減らすと: ざらざらした雑音が増える",
    "間隔を広げると: もとになかった高さの音が混ざる",
  ],
  legend: { i: "もとの音", d: "荒くした音", c: "読んだ所" },
  input: () => [32, 3, 4],
  main: bitcrush,
  check: (out: float[]) => out.length === 32 && out.every((v) => near(v * 4, Math.round(v * 4))),
};
