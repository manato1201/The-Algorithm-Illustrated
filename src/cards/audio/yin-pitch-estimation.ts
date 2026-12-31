import { $, Plot, f, series, type Card, type int, type float } from "../kit.ts";

function yin(shape: int[], n: int, most: int): int {
  const x: int[] = [];
  for (let i = 0; i < n + most; i++) x.push(shape[i % shape.length]);
  let total = 0.0;
  const d: float[] = [1.0];
  for (let lag = 1; lag <= most; lag++) {
    let s = 0.0;
    for (let i = 0; i < n; i++) s += (x[i] - x[i + lag]) * (x[i] - x[i + lag]);
    total += s;
    d.push((s * lag) / total);
    $(`${lag} 標本ずらす。差を、それまでの平均で割ると ${f(d[lag])}。`, Plot("もとの波と、ずらした波", { line: { i: [series(x.slice(0, n))], c: [series(x.slice(lag, n + lag))] } }), Plot("割った後の差(横はずらし量)", { line: { p: [series(d)], i: [[[0, 0.15], [most, 0.15]]] }, pt: { [d[lag] < 0.15 ? "d" : "c"]: [[lag, d[lag]]] } }));
    if (d[lag] < 0.15) return lag;
  }
  return 0;
}

export const card: Card = {
  id: "yin-pitch-estimation",
  name: "YIN 法",
  category: "音響・信号処理",
  sub: "音声合成・分析",
  cost: "O(窓 × ずらし)",
  summary: "ずらした自分との差を平均で割って見やすくし、最初に十分小さくなるずらしを周期とみなす。",
  about: [
    "自分とのかけ算で周期を探す方法は、2 倍の周期を間違えて選びやすい。2002 年、ド・シュヴェニエと河原は、かけ算でなく差の 2 乗を使い、それまでの平均で割るという直し方を示した。間違いが 3 分の 1 ほどに減り、歌の音程を直すソフトなどで使われる。",
  ],
  steps: [
    "ずらし量ごとに、もとの波との差の 2 乗を合計する",
    "それまでの合計の平均で割る",
    "しきい値を初めて下回った谷を、周期とする",
  ],
  traits: [
    "計算量: FFT を使えば O(n log n)",
    "こつ: 谷のまわりを放物線で補うと、標本の間の周期まで分かる",
  ],
  legend: { c: "ずらした波", p: "割った後の値", d: "見つけた周期" },
  input: () => [[0, 81, 95, 59, 31, 31, 24, -24, -31, -31, -59, -95, -81], 40, 15],
  main: yin,
  check: (out: int) => out === 13 || out === 12,
};
