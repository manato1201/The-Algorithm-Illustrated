import { $, Plot, fill, nextRand, series, type Card, type int, type float } from "../kit.ts";

function valueNoise(n: int, layers: int, seed: int): float[] {
  const out = fill(n, 0.0);
  let size = 16, high = 1.0;
  for (let k = 0; k < layers; k++) {
    const dots: float[] = [];
    let s = seed + k * 77;
    for (let i = 0; i <= Math.floor(n / size) + 1; i++) {
      s = nextRand(s);
      s = nextRand(s);
      dots.push((s / 2147483647) * high);
    }
    const $w: number[] = [];
    for (let i = 0; i < n; i++) {
      const c = Math.floor(i / size), t = (i % size) / size;
      const u = t * t * (3 - 2 * t);
      const v = dots[c] * (1 - u) + dots[c + 1] * u;
      out[i] += v;
      $w.push(v);
    }
    const $p = dots.map((v, i) => [i * size, v]).filter(([x]) => x <= n);
    $(`${size} おきの点に、でたらめな高さを置く。`, Plot("この枚の波", { pt: { p: $p }, line: { i: [[[0, 0], [n, 0]], [[0, 1], [n, 1]]] } }));
    $(`間をなめらかにつなぎ、地形に重ねる。${k ? "細かい凹凸が加わった。" : ""}`, Plot("この枚の波", { pt: { p: $p }, line: { c: [series($w)], i: [[[0, 0], [n, 0]], [[0, 1], [n, 1]]] } }), Plot("重ねた地形", { line: { d: [series(out)], i: [[[0, 0], [n, 0]], [[0, 2], [n, 2]]] } }));
    size = Math.floor(size / 2);
    high /= 2;
  }
  return out;
}

export const card: Card = {
  id: "value-noise",
  name: "バリューノイズ",
  category: "ゲーム",
  sub: "手続き型コンテンツ生成",
  cost: "1 点が O(1)",
  summary: "格子の点にでたらめな値を置き、間をなめらかにつなぐ。最も単純な、自然に見える模様の作り方。",
  about: [
    "点ごとに別々の乱数を使うと、テレビの砂嵐のようになり、山にも雲にも見えない。離れた点にだけ乱数を置き、間を曲線で埋めれば、なだらかな起伏になる。細かさを 2 倍、高さを半分にしたものを重ねていくと、本物の地形のような細かい凹凸が現れる。",
  ],
  steps: [
    "整数の場所だけに、決まった乱数を置く",
    "間は、始まりと終わりで傾きが 0 になる曲線で混ぜる",
    "細かさ 2 倍・高さ半分のものを、何枚か重ねる",
  ],
  traits: [
    "パーリンノイズとの違い: 値ではなく傾きを置くと、格子の跡が見えにくい",
    "大切な点: 同じ場所は、いつでも同じ値になる",
  ],
  legend: { p: "格子の値", c: "いま足した波", d: "重ねた地形" },
  big: true,
  input: () => [64, 4, 5],
  main: valueNoise,
  check: (out: float[]) => out.length === 64 && out.every((v) => v >= 0 && v <= 2),
};
