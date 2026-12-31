import { $, Plot, curve, fill, near, sum, type Card, type int, type float } from "../kit.ts";

function density(data: float[], h: float, cells: int): float[] {
  const out: float[] = fill(cells, 0.0), n = data.length;
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < cells; k++) {
      const u = (k * 0.6 - data[i]) / h;
      out[k] += Math.exp((-u * u) / 2) / (h * Math.sqrt(2 * Math.PI) * n);
    }
    $(`データ ${data[i]} の場所に、幅 ${h} の山を足した。`, Plot("分布", { line: { c: [curve((t) => Math.exp(-(((t - data[i]) / h) ** 2) / 2) / (h * Math.sqrt(2 * Math.PI) * n), 0, 12, 60)], d: [out.map((v, k) => [k * 0.6, v])] }, pt: { p: data.slice(0, i + 1).map((v) => [v, 0]) } }));
  }
  return out;
}

export const card: Card = {
  id: "kernel-density-estimation",
  name: "カーネル密度推定",
  category: "機械学習",
  sub: "教師なし学習",
  cost: "O(n × 調べる点の数)",
  summary: "データの 1 つ 1 つに小さな山を置いて足し合わせ、なめらかな分布を描く。",
  about: [
    "ヒストグラムは、区切りの位置を少しずらすだけで形が変わってしまう。データの場所に同じ形の小さな山を置いて全部足せば、区切りがいらない。山の幅を広げるとなめらかに、狭めると細かくなる。1950 年代の終わりに生まれた。",
  ],
  steps: [
    "データ 1 つにつき、幅 h の山を置く",
    "全部の山を足して、個数で割る",
    "幅を変えて、分布の形を見る",
  ],
  traits: [
    "幅の選び方: 広すぎるとつぶれ、狭すぎると、とげとげになる",
    "計算量: 点の数 × データの数。近くだけ足せば速い",
  ],
  legend: { c: "いま足した山", d: "足し合わせた分布", p: "データ" },
  input: () => [[2, 2.5, 3, 6, 6.5, 7, 7.5, 9], 0.7, 21],
  main: density,
  check: (out: float[]) => near(sum(out) * 0.6, 1, 0.03) && out[4] > out[7] && out[11] > out[7],
};
