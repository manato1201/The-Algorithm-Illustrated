import { $, Bars, fill, near, range, type Card, type int, type float } from "../kit.ts";

function ista(b: float[], lam: float, rounds: int): float[] {
  const x: float[] = fill(b.length, 0.0), step = 0.5;
  const $c = (v: number[]) => v.map((t) => Math.round(t * 100) / 100);
  for (let k = 0; k < rounds; k++) {
    for (let i = 0; i < x.length; i++) x[i] -= step * (x[i] - b[i]);
    if (k < 3) $(`${k + 1} 回目。なめらかな部分の勾配で、データの方へ進む。`, Bars("もとのデータ", b), Bars("変数の値", $c(x), { c: range(x.length) }));
    for (let i = 0; i < x.length; i++) {
      const cut = lam * step;
      x[i] = x[i] > cut ? x[i] - cut : x[i] < -cut ? x[i] + cut : 0;
    }
    $(`どれも ${lam * step} だけ 0 に近づける。小さいものは 0 になる。`, Bars("もとのデータ", b), Bars("変数の値", $c(x), { s: range(x.length).filter((i) => x[i] === 0), d: range(x.length).filter((i) => x[i] !== 0) }), { 回: k + 1, "0 の数": x.filter((v) => v === 0).length });
  }
  return x;
}

export const card: Card = {
  id: "proximal-gradient-ista",
  name: "近接勾配法(ISTA)",
  category: "最適化・確率的手法",
  sub: "厳密最適化",
  cost: "O(1/ε)",
  summary: "なめらかな部分は勾配で進み、絶対値の部分は「0 へ縮める」操作でまとめて処理する。",
  about: [
    "いらない変数をちょうど 0 にしたいとき、絶対値の罰を足す。ところが絶対値は 0 で角ができ、ふつうの勾配では 0 の周りを行き来するだけで止まれない。罰の部分だけは「λ だけ 0 に近づけ、通りすぎるなら 0 にする」という正確な答えを使えばよい。",
  ],
  steps: [
    "なめらかな部分の勾配で、1 歩進む",
    "各変数を λ × 歩幅だけ 0 に近づける。符号が変わるなら 0",
    "変わらなくなるまでくり返す",
  ],
  traits: [
    "結果: いらない変数が、きっちり 0 になる",
    "速い版: 勢いをつける FISTA は O(1/√ε)",
    "使いどころ: Lasso、画像の復元",
  ],
  legend: { c: "勾配で進んだ所", s: "0 に縮んだ変数", d: "いまの値" },
  input: () => [[3, 0.4, -2, 0.2, 1.5, -0.3], 0.5, 8],
  main: ista,
  check: (out: float[], b: float[], lam: float) => out.every((v, i) => near(v, Math.sign(b[i]) * Math.max(0, Math.abs(b[i]) - lam), 0.02)),
};
