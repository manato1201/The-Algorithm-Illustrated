import { $, Bars, f, near, range, type Card, type int, type float } from "../kit.ts";

function comb(x: float[], d: int, g: float): float[] {
  const out: float[] = [];
  for (let i = 0; i < x.length; i++) {
    let v = x[i];
    if (i >= d) v += g * out[i - d];
    out.push(v);
    if (i < 6 || v > 0) $(i < d ? `${i} 番。${d} 個前はまだないので、入ってきた ${f(x[i])} をそのまま出す。` : `${i} 番。入ってきた ${f(x[i])} に、${d} 個前の ${f(out[i - d])} × ${g} を足して ${f(v)}。`, Bars("入ってきた音(× 100)", x.map((q) => Math.round(q * 100)), { c: i }), Bars("出した音(× 100)", x.map((_, k) => Math.round((out[k] ?? 0) * 100)), { c: i, p: i - d, d: range(i).filter((k) => k !== i - d && out[k] > 0) }));
  }
  return out;
}

export const card: Card = {
  id: "feedback-comb-filter",
  name: "くし形フィルタ(こだまを重ねる)",
  category: "音響・信号処理",
  sub: "音響効果・DSP",
  cost: "O(サンプル数)",
  summary: "少し前の自分の出した音を弱めて足し戻す。同じ間隔のこだまが続き、周波数で見ると、くしの歯のような山が並ぶ。",
  about: [
    "1961 年、ベル研究所のシュレーダーは、響きのない録音に、計算だけで部屋の響きを足す方法を考えた。その部品がこのフィルタで、何本かを並べて、人工の残響を作った。弦をはじいた音を作るカープラス・ストロング法も、同じ輪の中にふるいを 1 つ入れた物。",
  ],
  steps: [
    "出す音 = 入ってきた音 + g × (D 個前に出した音)",
    "出した音を覚えておく",
    "くり返す。g が 1 より小さければ、だんだん消える",
  ],
  traits: [
    "周波数で見ると: 1/D ごとに山が立ち、くしの形になる",
    "間隔が短いと: こだまではなく、金属のような音色に聞こえる",
  ],
  legend: { c: "いま出した音", p: "D 個前の音", d: "出した音" },
  input: () => [[1, 0, 0, 0.5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 5, 0.7],
  main: comb,
  check: (out: float[]) => near(out[5], 0.7) && near(out[10], 0.49) && near(out[8], 0.35),
};
