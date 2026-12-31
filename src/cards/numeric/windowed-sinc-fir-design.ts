import { $, Plot, curve, f, near, series, sum, type Card, type int, type float } from "../kit.ts";

function firDesign(n: int, cut: float): float[] {
  const h: float[] = [], raw: float[] = [];
  const mid = (n - 1) / 2;
  let total = 0.0;
  const $gain = (c: number[]) => curve((q) => { let re = 0, im = 0; c.forEach((v, k) => { re += v * Math.cos(Math.PI * q * k); im += v * Math.sin(Math.PI * q * k); }); return Math.hypot(re, im); }, 0, 1, 80);
  for (let k = 0; k < n; k++) {
    const x = k - mid;
    const v = x === 0 ? cut : Math.sin(Math.PI * cut * x) / (Math.PI * x);
    const w = 0.54 - 0.46 * Math.cos((2 * Math.PI * k) / (n - 1));
    raw.push(v);
    h.push(v * w);
    total += v * w;
    if (k % 2 === 0) $(`係数 ${k}。理想の値 ${f(v, 3)} に窓の ${f(w)} を掛けて ${f(v * w, 3)}。`, Plot("係数(横は番号)", { line: { i: [series(raw)], d: [series(h)] }, pt: { c: [[k, v * w]] } }), Plot("周波数ごとの効き方", { line: { s: [$gain(raw)], d: [$gain(h)], p: [[[cut, 0], [cut, 1.1]]] } }));
  }
  for (let k = 0; k < n; k++) h[k] /= total;
  $("合計が 1 になるようにそろえた。窓を掛けると、右側のもれがほとんど消える。", Plot("係数(横は番号)", { line: { i: [series(raw)], d: [series(h)] } }), Plot("周波数ごとの効き方", { line: { s: [$gain(raw)], d: [$gain(h)], p: [[[cut, 0], [cut, 1.1]]] } }));
  return h;
}

export const card: Card = {
  id: "windowed-sinc-fir-design",
  name: "窓関数法による FIR フィルタ設計",
  category: "数値計算",
  sub: "信号処理",
  cost: "O(係数の数)",
  summary: "理想のフィルタの波を途中で切り、端をなだらかに 0 へ落とす窓を掛けて、作れるフィルタの係数にする。",
  about: [
    "「ここより高い音だけ消す」理想のフィルタは、波が無限に続くので作れない。途中でばっさり切ると、消したい所に波打つもれが残る。1950 年代からハミングたちは、端をなめらかにする窓を掛ける工夫を広めた。計算が短く、いまもまず初めに試される作り方。",
  ],
  steps: [
    "理想の低音だけを通す波 sin(ωk) ÷ (πk) を並べる",
    "窓の値を掛けて、端を小さくする",
    "合計が 1 になるように割る",
  ],
  traits: [
    "窓の選び方: もれを小さくするほど、境目はなだらかになる",
    "長所: 位相がずれず、必ず安定する",
  ],
  legend: { i: "理想の波", c: "いま決めた係数", d: "窓を掛けた係数", s: "切っただけの効き方", p: "境目" },
  input: () => [21, 0.25],
  main: firDesign,
  check: (out: float[]) => near(sum(out), 1) && near(out[0], out[20]),
};
