import { $, Plot, f, series, type Card, type int, type float } from "../kit.ts";

function aitken(n: int): float[] {
  const s: float[] = [], out: float[] = [];
  let total = 0.0;
  for (let k = 0; k < n; k++) {
    // 円周率に近づく級数 4(1 − 1/3 + 1/5 − …)
    total += (k % 2 === 0 ? 4 : -4) / (2 * k + 1);
    s.push(total);
    if (k >= 2) {
      const d1 = s[k - 1] - s[k - 2], d2 = s[k] - s[k - 1];
      out.push(s[k - 2] - (d1 * d1) / (d2 - d1));
    }
    $(k < 2 ? `${k + 1} 項までの和は ${f(total, 4)}。3 つたまるまで待つ。` : `和は ${f(total, 4)} とまだ揺れているが、加速すると ${f(out.at(-1)!, 5)}。`, Plot("円周率への近づき方", { line: { i: [[[0, Math.PI], [n - 1, Math.PI]]], c: [series(s)], d: [series(out, 2)] }, pt: { c: s.map((v, i) => [i, v]), d: out.map((v, i) => [i + 2, v]) } }), { もとの誤差: f(Math.abs(total - Math.PI), 5), 加速した誤差: out.length ? f(Math.abs(out.at(-1)! - Math.PI), 5) : "—" });
  }
  return out;
}

export const card: Card = {
  id: "aitken-delta-squared",
  name: "エイトケンの Δ² 加速",
  category: "数値計算",
  sub: "求根アルゴリズム",
  cost: "O(n)",
  summary: "ゆっくり近づく数列の続き方を読み取り、行き着く先を先回りして求める。",
  about: [
    "くり返し計算が、毎回同じ割合で答えに近づくなら、3 つ続けて見れば行き着く先が計算できる。1926 年にエイトケンが広めた。元の計算には手を加えず、出てきた数を足し引きするだけで、必要な回数が何分の 1 にもなる。",
  ],
  steps: [
    "続く 3 つの値を取る",
    "1 つ目 −(差の 2 乗)÷(差の差)を計算する",
    "できた数列は、もとより早く答えに近づく",
  ],
  traits: [
    "条件: 一定の割合で近づく数列でよく効く",
    "注意: 分母が 0 に近いと、誤差が大きくなる",
  ],
  legend: { c: "もとの数列", d: "加速した数列" },
  input: () => [12],
  main: aitken,
  check: (out: float[]) => Math.abs(out.at(-1)! - Math.PI) < 1e-3 && Math.abs(out[4] - Math.PI) < 0.01,
};
