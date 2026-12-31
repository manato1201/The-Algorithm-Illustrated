import { $, Plot, curve, f, near, type Card, type float } from "../kit.ts";

function muller(start: float[]): float {
  let a = start[0], b = start[1], c = start[2];
  const $g = (x: number) => x ** 3 - 4 * x * x + 2;
  for (let t = 0; t < 12; t++) {
    const fa = a * a * a - 4 * a * a + 2, fb = b * b * b - 4 * b * b + 2, fc = c * c * c - 4 * c * c + 2;
    const d1 = (fb - fa) / (b - a), d2 = (fc - fb) / (c - b);
    const p = (d2 - d1) / (c - a), q = d2 + (c - b) * p;
    const root = Math.sqrt(Math.max(0, q * q - 4 * p * fc));
    const base = Math.abs(q + root) > Math.abs(q - root) ? q + root : q - root;
    const next = c - (2 * fc) / base;
    $(`3 点を通る放物線は、x = ${f(next, 5)} で軸を横切る。`, Plot("y = x³ − 4x² + 2", { line: { i: [curve($g, -0.2, 4.2, 50)], p: [curve((x) => fc + (x - c) * q + (x - c) ** 2 * p, -0.2, 4.2, 50).filter(([, y]) => y > -9 && y < 7)] }, pt: { c: [[a, fa], [b, fb], [c, fc]], s: [[next, 0]] } }), { 値: $g(next).toExponential(1) });
    a = b;
    b = c;
    c = next;
    if (Math.abs(c - b) < 1e-10) break;
  }
  $(`根は ${f(c, 7)}。`, Plot("y = x³ − 4x² + 2", { line: { i: [curve($g, -0.2, 4.2, 50)] }, pt: { d: [[c, 0]] } }));
  return c;
}

export const card: Card = {
  id: "muller-method",
  name: "ミュラー法",
  category: "数値計算",
  sub: "求根アルゴリズム",
  cost: "1 回が O(1)",
  summary: "3 点を通る放物線を描き、それが軸を横切る場所へ進む。",
  about: [
    "割線法は 2 点を直線で結ぶが、曲線には曲がり具合がある。3 点を通る放物線を使えば、もっとよく寄り添える。放物線の根は 2 次方程式の公式で求まり、複素数の根へも自然に進めるので、多項式の根を求めるのによく使われた(1956 年)。",
  ],
  steps: [
    "いまの 3 点を通る放物線を求める",
    "放物線の根のうち、近い方へ進む",
    "いちばん古い点を捨てて、くり返す",
  ],
  traits: [
    "速さ: 正しい桁が 1 回で約 1.84 倍",
    "長所: 微分がいらず、複素数の根も見つかる",
  ],
  legend: { c: "いまの 3 点", p: "放物線", d: "求めた根" },
  input: () => [[0.5, 1.5, 3]],
  main: muller,
  check: (out: float) => near(out ** 3 - 4 * out ** 2 + 2, 0, 1e-8),
};
