import { $, Plot, curve, f, fill, range, series, type Card, type int, type float } from "../kit.ts";

function wave(t: float): float {
  return Math.sin(0.9 * t) + 0.5 * Math.cos(1.7 * t);
}
function sincSum(n: int, points: int): float[] {
  const total = fill(points, 0.0), err: float[] = [];
  const step = (n - 1) / (points - 1);
  for (let k = 0; k < n; k++) {
    const v = wave(k), $one: number[] = [];
    for (let i = 0; i < points; i++) {
      const x = Math.PI * (i * step - k);
      const w = Math.abs(x) < 1e-9 ? 1.0 : Math.sin(x) / x;
      total[i] += v * w;
      $one.push(v * w);
    }
    $(`標本 ${k}(値 ${f(v)})の波を足す。ほかの標本の場所では 0 になる。`, Plot("波(横は時間)", { line: { i: [curve((x) => Math.sin(0.9 * x) + 0.5 * Math.cos(1.7 * x), 0, n - 1, 90)], p: [series($one, 0, step)], d: [series(total, 0, step)] }, pt: { c: range(n).map((j) => [j, Math.sin(0.9 * j) + 0.5 * Math.cos(1.7 * j)]) } }));
  }
  for (let i = 0; i < points; i++) err.push(total[i] - wave(i * step));
  return err;
}

export const card: Card = {
  id: "sinc-interpolation",
  name: "シンク補間(標本から元の波へ)",
  category: "数値計算",
  sub: "信号処理",
  cost: "1 点が O(標本の数)",
  summary: "とびとびに測った値の 1 つずつに波の形を掛けて足し合わせ、測っていない所の値まで正しく元に戻す。",
  about: [
    "とびとびに測っただけで、間が分かるはずはなさそうに見える。1949 年に広く知られるようにしたシャノンの標本化定理は、「いちばん速い揺れの 2 倍より細かく測れば、元の波は完全に決まる」と述べる。日本の染谷も同じころに同じ結果を示した。音を数字で録音できる理由である。",
  ],
  steps: [
    "標本ごとに、sin(πx) ÷ (πx) の形の波を置く",
    "標本の値を掛けて、全部足す",
    "ほかの標本の場所ではどれも 0 なので、測った点は必ず通る",
  ],
  traits: [
    "条件: 測る速さの半分より速い揺れが入っていないこと",
    "実際には: 波は無限に続くので、窓を掛けて途中で切る",
  ],
  legend: { i: "元の波", c: "標本", p: "1 つ分の波", d: "足し合わせた波" },
  input: () => [16, 41],
  main: sincSum,
  check: (out: float[]) => out.slice(15, 26).every((v) => Math.abs(v) < 0.2),
};
