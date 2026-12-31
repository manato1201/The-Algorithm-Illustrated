import { $, Plot, curve, f, near, type Card, type float } from "../kit.ts";

function simpson(a: float, b: float): float {
  const m = (a + b) / 2;
  const fa = 1 / (1 + 16 * (a - 1) * (a - 1)), fm = 1 / (1 + 16 * (m - 1) * (m - 1)), fb = 1 / (1 + 16 * (b - 1) * (b - 1));
  return ((b - a) * (fa + 4 * fm + fb)) / 6;
}
function adaptive(lo: float, hi: float, eps: float): float {
  const todo: float[][] = [[lo, hi, eps]];
  let total = 0.0;
  const $g = (x: number) => 1 / (1 + 16 * (x - 1) ** 2), $done: number[][] = [], $bar = (a: number, b: number) => [[a, 0], [a, $g(a)]].concat([[b, $g(b)], [b, 0]]) as [number, number][];
  while (todo.length > 0) {
    const [a, b, e] = todo.pop()!;
    const m = (a + b) / 2;
    const one = simpson(a, b), two = simpson(a, m) + simpson(m, b);
    const ok = Math.abs(one - two) < 15 * e;
    if (ok) {
      total += two;
      $done.push([a, b]);
    } else {
      todo.push([m, b, e / 2]);
      todo.push([a, m, e / 2]);
    }
    $(ok ? `${f(a, 3)}〜${f(b, 3)}: 分けても ${f(Math.abs(one - two), 5)} しか変わらない。採用。` : `${f(a, 3)}〜${f(b, 3)}: 分けると ${f(Math.abs(one - two), 4)} も変わる。半分に分ける。`, Plot("とがった関数", { line: { i: [curve($g, 0, 4, 100)], d: $done.map(([u, v]) => $bar(u, v)), c: ok ? [] : [$bar(a, b)] } }), { 面積の合計: f(total, 5), 待っている区間: todo.length });
  }
  return total;
}

export const card: Card = {
  id: "adaptive-simpson",
  name: "適応型シンプソン法",
  category: "数値計算",
  sub: "数値積分・微分方程式",
  cost: "曲がりの激しさによる",
  summary: "誤差の大きい所だけを細かく分けて、必要な所に計算を集める。",
  about: [
    "関数が 1 か所だけ急に変わるとき、全体を同じ細かさで分けるのは無駄が多い。区間をそのまま計算した値と、半分に分けて計算した値の差は、誤差の大きさの目安になる。差が大きい所だけを、さらに分ければよい。",
  ],
  steps: [
    "区間全体と、半分ずつの和を、シンプソンの公式で比べる",
    "差が許せる範囲なら、その値を採用する",
    "大きければ半分に分け、許せる誤差も半分にしてくり返す",
  ],
  traits: [
    "長所: 平らな所は少ない計算で済む",
    "弱点: 細いとがりは、初めの点の間に落ちると見逃す",
  ],
  legend: { c: "いまの区間", p: "分けた区間", d: "採用した区間" },
  input: () => [0, 4, 0.001],
  main: adaptive,
  check: (out: float) => near(out, (Math.atan(12) + Math.atan(4)) / 4, 0.002),
};
