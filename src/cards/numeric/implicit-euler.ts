import { $, Cells, Plot, curve, f, series, type Card, type int, type float } from "../kit.ts";

function implicitEuler(h: float, steps: int, speed: int): float[] {
  // y' = −speed · y
  const y: float[] = [1.0];
  const $e = [1], $h = [1];
  for (let i = 0; i < steps; i++) {
    y.push(y[i] / (1 + h * speed));
    $e.push($e[i] * (1 - h * speed));
    $h.push(Math.exp(-speed * h * (i + 1)));
    $(`${i + 1} 歩目。先の傾きで解いた値は ${f(y[i + 1], 4)}。ふつうの方法では ${f($e[i + 1], 2)} と暴れる。`, Plot("値の変化", { line: { i: [curve((t) => Math.exp(-speed * t), 0, h * 8, 80)], s: [series($e.slice(0, 8), 0, h)], c: [series(y.slice(0, 9), 0, h)] }, pt: { c: y.slice(0, 9).map((v, k) => [k * h, v]) } }), Cells("後退オイラー法", y.slice(0, 12).map((v) => f(v, 3)), { c: i + 1 < 12 ? i + 1 : -1 }));
  }
  return y;
}

export const card: Card = {
  id: "implicit-euler",
  name: "後退オイラー法",
  category: "数値計算",
  sub: "数値積分・微分方程式",
  cost: "1 歩に方程式 1 つ",
  summary: "着いた先の傾きで進むので、急に落ち着く変化でも大きな歩幅で暴れない。",
  about: [
    "熱い金属が水で一気に冷えるような、とても速い変化を含む式を「硬い」という。ふつうのオイラー法は、歩幅を極端に小さくしないと値が振動して発散する。次の場所の傾きを使えば方程式を解く手間はかかるが、どんな歩幅でも落ち着く。",
  ],
  steps: [
    "「次の値 = いまの値 + 歩幅 × 次の値での傾き」という式を立てる",
    "次の値について解く",
    "その値へ移り、くり返す",
  ],
  traits: [
    "長所: 歩幅が大きくても発散しない",
    "短所: 1 歩ごとに方程式を解く。正確さは 1 次",
  ],
  legend: { c: "後退オイラー法", s: "ふつうのオイラー法", i: "正しい曲線" },
  input: () => [0.25, 12, 10],
  main: implicitEuler,
  check: (out: float[]) => out.every((v, i) => i === 0 || Math.abs(v) <= Math.abs(out[i - 1])) && Math.abs(out.at(-1)!) < 0.01,
};
