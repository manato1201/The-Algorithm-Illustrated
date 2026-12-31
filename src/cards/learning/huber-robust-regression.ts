import { $, Bars, Plot, f, fill, near, range, type Card, type int, type float } from "../kit.ts";

function huber(y: float[], delta: float, rounds: int): float[] {
  const n = y.length;
  let a = 0.0, b = 0.0;
  const w = fill(n, 1.0), $first: number[] = [];
  for (let t = 0; t < rounds; t++) {
    let sw = 0.0, sx = 0.0, sy = 0.0, sxx = 0.0, sxy = 0.0;
    for (let i = 0; i < n; i++) {
      sw += w[i];
      sx += w[i] * i;
      sy += w[i] * y[i];
      sxx += w[i] * i * i;
      sxy += w[i] * i * y[i];
    }
    a = (sw * sxy - sx * sy) / (sw * sxx - sx * sx);
    b = (sy - a * sx) / sw;
    if (t === 0) { const $q = $first.push(a, b); }
    for (let i = 0; i < n; i++) {
      const r = Math.abs(y[i] - a * i - b);
      w[i] = r <= delta ? 1.0 : delta / r;
    }
    $(t === 0 ? "まず、ふつうの最小二乗。点 8 に引っぱられて、傾きが寝てしまう。" : `${t + 1} 回目。遠い点の重みを下げて引き直す。傾きは ${f(a)}。`, Plot("点と線(横は x)", { line: { s: [[[0, $first[1]], [9, 9 * $first[0] + $first[1]]]], d: [[[0, b], [9, 9 * a + b]]] }, pt: { i: y.map((v, i) => [i, v]), c: y.map((v, i) => [i, v] as [number, number]).filter((_, i) => w[i] < 0.99) } }), Bars("点の重み(%)", w.map((v) => Math.round(v * 100)), { c: range(n).filter((i) => w[i] < 0.99) }));
  }
  return [a, b];
}

export const card: Card = {
  id: "huber-robust-regression",
  name: "フーバー損失(頑健な回帰)",
  category: "機械学習",
  sub: "教師あり学習",
  cost: "1 回が O(点の数)",
  summary: "小さなずれは 2 乗、大きなずれは絶対値で数え、外れ値に引っぱられない線を当てはめる。",
  about: [
    "最小二乗は、ずれを 2 乗するので、1 つの外れ値が線を大きく曲げてしまう。絶対値にすると強くなるが、ぶれが増える。1964 年、フーバーは、近い所は 2 乗、遠い所は絶対値とつなぎ合わせ、両方のよい所を取った。外れ値に強い統計の研究は、ここから本格的に始まった。",
  ],
  steps: [
    "いまの線とのずれを出す",
    "ずれが δ 以下なら重み 1、超えたら δ ÷ |ずれ| に下げる",
    "重み付きの最小二乗で、線を引き直す",
    "動かなくなるまでくり返す",
  ],
  traits: [
    "δ の目安: ふつうの揺れの 1.345 倍",
    "弱点: 横の値が外れている点には弱い",
  ],
  legend: { i: "点", s: "ふつうの最小二乗", d: "フーバー損失", c: "重みを下げた点" },
  input: () => [[1, 2.1, 2.9, 4.2, 5, 5.8, 7.1, 8, 1, 10.1], 0.5, 12],
  main: huber,
  check: (out: float[]) => near(out[0], 1, 0.05) && near(out[1], 1, 0.3),
};
