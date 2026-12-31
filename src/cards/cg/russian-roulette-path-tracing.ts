import { $, Bars, Plot, f, nextRand, series, type Card, type int, type float } from "../kit.ts";

function roulette(keep: float, p: float, rays: int, seed: int): float[] {
  let s = seed, total = 0.0, bounces = 0;
  const $h: number[] = [], $l: number[] = [];
  for (let r = 0; r < rays; r++) {
    let weight = 1.0, got = 0.0, k = 0;
    while (true) {
      got += weight;
      k++;
      s = nextRand(s);
      if (s / 2147483647 > p) break;
      weight = (weight * keep) / p;
    }
    total += got;
    bounces += k;
    $h.push(total / (r + 1));
    $l.push(k);
    if (r < 6 || r % 9 === 8) $(`${r + 1} 本目の光線は ${k} 回で打ち切り。集めた光は ${f(got)}。平均は ${f(total / (r + 1))}。`, Bars("光線ごとの跳ね返りの数(新しい 12 本)", $l.slice(-12), { c: Math.min(11, $l.length - 1) }), Plot("明るさの平均", { line: { d: [series($h)], i: [[[0, 2.5], [rays, 2.5]], [[0, 0], [rays, 0]]] } }), { "1 本の平均の計算": f(bounces / (r + 1), 1) });
  }
  return [total / rays, bounces / rays];
}

export const card: Card = {
  id: "russian-roulette-path-tracing",
  name: "ロシアンルーレット(光線の打ち切り)",
  category: "CG・3Dレンダリング",
  sub: "ライティング・シェーディング",
  cost: "平均 O(1 ÷ 吸われる割合)",
  summary: "暗くなった光線をくじで打ち切り、残ったものを明るく直すことで、答えをずらさずに計算を減らす。",
  about: [
    "光は壁で何度も跳ね返るので、どこかで止めないと計算が終わらない。決まった回数で切ると、その先の光の分だけ必ず暗くなる。1990 年、アーヴォとカークは、原子の計算の技を借りて、くじで止め、残った光線を 1 ÷ 確率 倍にすれば、平均が正しいままだと示した。",
  ],
  steps: [
    "跳ね返るたびに、続ける確率 p を決める",
    "くじに外れたら終わり",
    "続くなら、光線の重みを p で割る",
  ],
  traits: [
    "保証: 平均は、無限に続けた値と同じ",
    "代わりに: 結果の揺れは少し大きくなる",
  ],
  legend: { c: "続いた光線", s: "打ち切った", d: "平均", i: "正しい値" },
  model: "跳ね返るたびに光が 0.6 倍になり、毎回 1 の光を足す問題です。正しい合計は 2.5 です。",
  big: true,
  input: () => [0.6, 0.6, 60, 5],
  main: roulette,
  check: (out: float[]) => Math.abs(out[0] - 2.5) < 0.35 && out[1] < 3.2,
};
