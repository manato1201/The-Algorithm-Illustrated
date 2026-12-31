import { $, Bars, Plot, curve, f, type Card, type float } from "../kit.ts";

function adaptiveRk(first: float, eps: float): float[][] {
  // y' = 5 ÷ (1 + 25(t − 2)²)。t = 2 の近くだけ急に変わる
  const out: float[][] = [[0.0, Math.atan(-10)]];
  let h = first;
  const $g = (t: number) => Math.atan(5 * (t - 2)), $h: number[] = [];
  while (out[out.length - 1][0] < 4 - 1e-9) {
    const t = out[out.length - 1][0], y = out[out.length - 1][1];
    h = Math.min(h, 4 - t);
    const k1 = 5 / (1 + 25 * (t - 2) * (t - 2));
    const k2 = 5 / (1 + 25 * (t + h / 2 - 2) * (t + h / 2 - 2));
    const k3 = 5 / (1 + 25 * (t + 0.75 * h - 2) * (t + 0.75 * h - 2));
    const k4 = 5 / (1 + 25 * (t + h - 2) * (t + h - 2));
    const high = y + (h * (2 * k1 + 3 * k2 + 4 * k3)) / 9;
    const low = y + h * ((7 * k1) / 24 + k2 / 4 + k3 / 3 + k4 / 8);
    const err = Math.abs(high - low);
    const ok = err <= eps;
    if (ok) {
      out.push([t + h, high]);
      $h.push(h);
    }
    $(ok ? `歩幅 ${f(h, 3)} の誤差は ${f(err, 4)}。進む。` : `歩幅 ${f(h, 3)} では誤差が ${f(err, 4)}。大きすぎるので縮める。`, Plot("解の曲線", { line: { i: [curve($g, 0, 4, 100)], s: ok ? [] : [[[t, y], [t + h, high]]] }, pt: { c: out.map((p) => [p[0], p[1]]), s: ok ? [] : [[t + h, high]] } }), Bars("進んだ歩幅(×100)", $h.map((v) => Math.round(v * 100)), { c: ok ? $h.length - 1 : -1 }));
    h *= Math.min(2.5, Math.max(0.3, 0.9 * Math.cbrt(eps / (err + 1e-12))));
  }
  return out;
}

export const card: Card = {
  id: "adaptive-runge-kutta",
  name: "刻み幅を自動で変えるルンゲ・クッタ法",
  category: "数値計算",
  sub: "数値積分・微分方程式",
  cost: "変化の激しさによる",
  summary: "正確さの違う 2 つの答えの差から誤差を見積もり、歩幅を伸び縮みさせる。",
  about: [
    "変化がゆるやかな所では大きく、激しい所では小さく歩きたい。同じ傾きの計算を使い回して、低い次数と高い次数の答えを両方出せば、その差が誤差の目安になる。1969 年にフェールベルクが広め、いまの計算ソフトの標準になった考え方。",
  ],
  steps: [
    "2 次と 3 次の答えを、同じ傾きから作る",
    "2 つの差が許せるより大きければ、歩幅を縮めてやり直す",
    "小さければ進み、次の歩幅を誤差に合わせて広げる",
  ],
  traits: [
    "ここでの組: ボガツキー・シャンピンの 2 次と 3 次",
    "長所: 正確さを決めるだけで、歩幅は任せられる",
  ],
  legend: { c: "進んだ場所", s: "やり直した歩幅", i: "正しい曲線" },
  input: () => [1.2, 0.01],
  main: adaptiveRk,
  check: (out: float[][]) => Math.abs(out.at(-1)![1] - Math.atan(5 * (out.at(-1)![0] - 2))) < 0.05 && out.at(-1)![0] >= 4 - 1e-9,
};
