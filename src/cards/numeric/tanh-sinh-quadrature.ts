import { $, Cells, Plot, curve, f, near, type Card, type float } from "../kit.ts";

function tanhSinh(steps: float[]): float[] {
  const out: float[] = [];
  for (const h of steps) {
    const n = Math.floor(3 / h);
    let total = 0.0;
    const $p: [number, number][] = [], $x: number[] = [];
    for (let k = -n; k <= n; k++) {
      const t = k * h;
      const s = (Math.PI / 2) * Math.sinh(t);
      // 1 − tanh を直接計算し、0 の近くの桁落ちを防ぐ
      const x = 1 / (1 + Math.exp(-2 * s));
      const slope = ((Math.PI / 2) * Math.cosh(t)) / (2 * Math.cosh(s) * Math.cosh(s));
      const v = slope / Math.sqrt(x);
      total += v * h;
      $p.push([t, v]);
      $x.push(x);
      if (h === 1 || (h === 0.5 && k % 3 === 0)) $(`t = ${f(t, 2)} のとき x = ${f(x, 5)}。掛け合わせた値は ${f(v, 4)}。`, Plot("変換した後の関数(端で 0 になる)", { line: { i: [curve((u) => { const w = (Math.PI / 2) * Math.sinh(u); return ((Math.PI / 2) * Math.cosh(u)) / (2 * Math.cosh(w) ** 2) / Math.sqrt(1 / (1 + Math.exp(-2 * w))); }, -3, 3, 60)] }, pt: { c: [...$p] } }), Plot("もとの関数 1/√x と調べる場所", { line: { i: [curve((u) => Math.min(8, 1 / Math.sqrt(u)), 0.001, 1, 80)] }, pt: { p: $x.map((u) => [u, Math.min(8, 1 / Math.sqrt(u))]) } }), { ここまでの和: f(total, 5) });
    }
    out.push(total);
    $(`刻み ${h} での面積は ${f(total, 6)}。本当の値は 2。`, Plot("変換した後の関数(端で 0 になる)", { line: { i: [$p] }, pt: { d: $p } }), Cells("面積", out.map((v) => f(v, 6)), { d: out.length - 1 }));
  }
  return out;
}

export const card: Card = {
  id: "tanh-sinh-quadrature",
  name: "二重指数関数型積分公式",
  category: "数値計算",
  sub: "数値積分・微分方程式",
  cost: "O(n)",
  summary: "変数を置きかえて端の値を急速に小さくし、端で無限大になる関数も積分する。",
  about: [
    "1/√x のように端で無限大になる関数は、ふつうの方法ではなかなか合わない。1974 年に高橋秀俊と森正武が、端の影響が二重指数関数の速さで消える変数変換を見つけた。あとは等間隔に足すだけで、点を 2 倍にすると正しい桁も 2 倍ほどになる。",
  ],
  steps: [
    "x = (1 + tanh(π/2 · sinh t)) ÷ 2 と置きかえる",
    "t を等間隔に取り、関数の値に変換の傾きを掛けて足す",
    "刻みを半分にして、変化を見る",
  ],
  traits: [
    "長所: 端で無限大になっても、そのまま使える",
    "注意: 端のすぐ近くで、桁が足りなくなることがある",
  ],
  legend: { c: "変換した後の値", p: "実際に調べる x", d: "面積" },
  input: () => [[1, 0.5, 0.25]],
  main: tanhSinh,
  check: (out: float[]) => near(out[2], 2, 1e-3) && Math.abs(out[1] - 2) < Math.abs(out[0] - 2) + 1e-3,
};
