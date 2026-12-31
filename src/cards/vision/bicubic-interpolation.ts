import { $, Plot, f, near, series, type Card, type int, type float } from "../kit.ts";

function cubic(a: int[], times: int): float[] {
  const n = a.length, out: float[] = [];
  for (let k = 0; k <= (n - 1) * times; k++) {
    const i = Math.min(n - 2, Math.floor(k / times)), t = k / times - i;
    const p = a[Math.max(0, i - 1)], q = a[i], r = a[i + 1], s = a[Math.min(n - 1, i + 2)];
    const v = q + 0.5 * t * (r - p + t * (2 * p - 5 * q + 4 * r - s + t * (3 * (q - r) + s - p)));
    out.push(v);
    if (k % 3 === 1) $(`${f(k / times, 2)} の場所。前後 4 つを混ぜて ${f(v)}。まっすぐ結んだ値は ${f(q + (r - q) * t)}。`, Plot("画像の 1 行を拡大する", { line: { p: [series(a)], d: [series(out, 0, 1 / times)] }, pt: { i: a.map((y, x) => [x, y]), c: [[Math.max(0, i - 1), p], [i, q], [i + 1, r], [Math.min(n - 1, i + 2), s]] } }));
  }
  $("点をなめらかに通る曲線になった。山のそばでは、もとの値を少し超える。", Plot("画像の 1 行を拡大する", { line: { p: [series(a)], d: [series(out, 0, 1 / times)] }, pt: { i: a.map((y, x) => [x, y]) } }));
  return out;
}

export const card: Card = {
  id: "bicubic-interpolation",
  name: "双三次補間",
  category: "コンピュータビジョン",
  sub: "画像変換",
  cost: "O(出力の画素数)",
  summary: "近い 16 画素を 3 次の曲線で混ぜ、ぼやけの少ない拡大をする。",
  about: [
    "双線形補間は折れ線でつなぐので、輪郭がぼやけ、折れ目も見える。前後 2 つずつの点を使った曲線なら、折れ目がなくなり、輪郭も少し引き立つ。写真を拡大するときの「高品質」設定の多くは、この方法かその仲間。",
  ],
  steps: [
    "新しい場所の前後 2 つずつ、4 つの値を取る",
    "距離から、3 次式で 4 つの重みを決める",
    "画像では、横に 4 回、縦に 1 回行う",
  ],
  traits: [
    "重み: 離れた 2 つはマイナスになり、輪郭を引き立てる",
    "弱点: 急な輪郭のそばで、もとの値を少し超える",
  ],
  legend: { c: "使った 4 つの値", p: "双線形補間(比べるため)", d: "双三次補間" },
  input: () => [[2, 3, 2, 8, 9, 5, 6], 6],
  main: cubic,
  check: (out: float[]) => near(out[0], 2) && near(out[3 * 6], 8) && near(out[6 * 6], 6) && Math.max(...out) > 9,
};
