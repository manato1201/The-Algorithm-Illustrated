import { $, Plot, f, type Card, type int, type float } from "../kit.ts";

function quantile(x: int[], y: int[], percent: int, rounds: int): float[] {
  let a = 0.0, b = 5.0;
  const q = percent / 100;
  for (let t = 0; t < rounds; t++) {
    let ga = 0.0, gb = 0.0, above = 0;
    for (let i = 0; i < x.length; i++) {
      const up = y[i] > a * x[i] + b;
      if (up) above++;
      ga += (up ? q : q - 1) * x[i];
      gb += up ? q : q - 1;
    }
    if (t % 5 === 0 || t === rounds - 1) $(`線より上に ${above} 個。${percent}% の線なら、上に残るのは ${x.length - (x.length * percent) / 100} 個くらい。`, Plot("データと線", { line: { c: [[[0, b], [11, 11 * a + b]]] }, pt: { s: x.map((v, i) => [v, y[i]] as [number, number]).filter(([u, v]) => v > a * u + b), p: x.map((v, i) => [v, y[i]] as [number, number]).filter(([u, v]) => v <= a * u + b) } }), { 回: t + 1, 傾き: f(a), 切片: f(b) });
    const step = 1 / (t + 10);
    a += (step * ga) / x.length;
    b += (step * gb) / 2;
  }
  return [a, b];
}

export const card: Card = {
  id: "quantile-regression",
  name: "分位点回帰",
  category: "機械学習",
  sub: "教師あり学習",
  cost: "回数 × n",
  summary: "平均ではなく「90% の値はこの線より下」という線を引く。",
  about: [
    "到着までの時間を平均で答えると、半分の日は遅刻する。知りたいのは「9 割の日は間に合う時間」の方だ。線より上のずれと下のずれに違う重さを付けて合計を最小にすると、その割合で分ける線になる。1978 年にケンカーとバセットが示した。",
  ],
  steps: [
    "上に外れた分に q、下に外れた分に 1 − q の重さを付ける",
    "重さを付けたずれの合計が減る向きへ、線を動かす",
    "歩幅を小さくしながらくり返す",
  ],
  traits: [
    "q = 0.5: 中央値の線。外れた値に強い",
    "使いどころ: 需要の予測、到着時刻の幅",
  ],
  legend: { c: "いまの線", s: "線より上の点", p: "線より下の点" },
  input: () => [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [3, 2, 6, 4, 9, 5, 11, 7, 8, 13], 80, 40],
  main: quantile,
  check: (out: float[], x: int[], y: int[]) => x.filter((v, i) => y[i] <= out[0] * v + out[1] + 1e-9).length >= 7 && x.filter((v, i) => y[i] <= out[0] * v + out[1] + 1e-9).length <= 9,
};
