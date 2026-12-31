import { $, Plot, f, series, type Card, type int, type float } from "../kit.ts";

function rate(x: float, y: float): float[] {
  return [x - 0.5 * x * y, 0.3 * x * y - 0.6 * y];
}
function lotkaVolterra(start: int[], h: float, steps: int): float[] {
  let x = start[0] + 0.0, y = start[1] + 0.0;
  const $x = [x], $y = [y];
  for (let t = 1; t <= steps; t++) {
    const a = rate(x, y);
    const b = rate(x + (h * a[0]) / 2, y + (h * a[1]) / 2);
    const c = rate(x + (h * b[0]) / 2, y + (h * b[1]) / 2);
    const d = rate(x + h * c[0], y + h * c[1]);
    x += (h * (a[0] + 2 * b[0] + 2 * c[0] + d[0])) / 6;
    y += (h * (a[1] + 2 * b[1] + 2 * c[1] + d[1])) / 6;
    $x.push(x);
    $y.push(y);
    if (t % 5 === 0) $(x > $x[t - 1] ? (y > $y[t - 1] ? "ウサギもキツネも増えている。" : "キツネが減り、ウサギが増え始めた。") : y > $y[t - 1] ? "キツネが増えすぎて、ウサギが減り始めた。" : "ウサギが減ったので、キツネも減っている。", Plot("数の移り変わり(黄: ウサギ、赤: キツネ)", { line: { c: [series($x, 0, h)], s: [series($y, 0, h)] } }), Plot("ウサギ(横)とキツネ(縦)", { line: { i: [$x.map((v, i) => [v, $y[i]] as [number, number])] }, pt: { p: [[x, y]] } }), { ウサギ: f(x), キツネ: f(y) });
  }
  return [x, y];
}

export const card: Card = {
  id: "lotka-volterra-model",
  name: "ロトカ・ヴォルテラの方程式",
  category: "数値計算",
  sub: "数値積分・微分方程式",
  cost: "O(歩数)",
  summary: "ウサギとキツネの数が、追いかけ合うように増えたり減ったりする様子を計算する。",
  about: [
    "第一次大戦で漁が減った間に、アドリア海では食べる側の魚の割合が増えた。ヴォルテラは 1926 年、食べる・食べられるの関係だけの簡単な式から、数が波のようにくり返すことを示した。ロトカも、ほぼ同じころに同じ式を見つけている。",
  ],
  steps: [
    "ウサギは増えようとし、キツネに出会うと減る",
    "キツネはウサギを食べると増え、放っておくと減る",
    "4 次のルンゲ・クッタ法で、少しずつ進める",
  ],
  traits: [
    "形: ひと回りすると、もとの数に戻る",
    "意外な結果: 両方を同じ割合で捕ると、食べられる側の平均が増える",
  ],
  legend: { c: "ウサギ", s: "キツネ", p: "いまの場所" },
  input: () => [[3, 1], 0.12, 70],
  main: lotkaVolterra,
  check: (out: float[]) => (() => { const keep = (x: number, y: number) => 0.3 * x - 0.6 * Math.log(x) + 0.5 * y - Math.log(y); return Math.abs(keep(out[0], out[1]) - keep(3, 1)) < 0.01; })(),
};
