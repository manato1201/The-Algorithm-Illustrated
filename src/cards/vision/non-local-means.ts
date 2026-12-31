import { $, Bars, Plot, f, fill, range, series, sum, type Card, type float } from "../kit.ts";

function nonLocalMeans(x: float[], h: float): float[] {
  const n = x.length, out: float[] = [];
  for (let i = 0; i < n; i++) {
    const w = fill(n, 0.0);
    let all = 0.0, s = 0.0;
    for (let j = 0; j < n; j++) {
      let d = 0.0;
      for (let k = -1; k <= 1; k++) d += Math.pow(x[(i + k + n) % n] - x[(j + k + n) % n], 2);
      w[j] = Math.exp(-d / (3 * h * h));
      all += w[j];
      s += w[j] * x[j];
    }
    out.push(s / all);
    if (i < 6 || i % 3 === 0) $(`${i} 番。前後 3 つの模様が似ている ${w.filter((v) => v > 0.3).length} か所を重く平均して、${f(x[i])} を ${f(out[i])} に直す。`, Plot("信号", { line: { i: [series(x, 0, 1)], d: out.length > 1 ? [series(out, 0, 1)] : [] }, pt: { c: [[i, x[i]]] }, box: [0, 0, n - 1, 6] }), Bars("似ている度合い(× 100)", w.map((v) => Math.round(v * 100)), { c: i, p: range(n).filter((j) => j !== i && w[j] > 0.3) }));
  }
  return out;
}

export const card: Card = {
  id: "non-local-means",
  name: "非局所平均法(似た模様どうしで平均)",
  category: "コンピュータビジョン",
  sub: "画像変換",
  cost: "O(画素数 × 探す範囲 × 模様の大きさ)",
  summary: "近い画素ではなく、まわりの模様が似ている画素を写真じゅうから集め、似ているほど重くして平均する。",
  about: [
    "近くを平均するとざらつきは消えるが、細かな模様もぼけてしまう。2005 年、ブアデスたちは、写真の中には似た模様が何度も現れることに目を付けた。離れていても同じ模様なら、本当の値も同じはず。それらを平均すれば、模様を残したままざらつきだけが消える。",
  ],
  steps: [
    "直したい画素の、まわりの小さな模様を取り出す",
    "ほかの画素の模様と、差の 2 乗を比べる",
    "差が小さいほど大きな重みを付ける",
    "重み付きの平均を、その画素の値にする",
  ],
  traits: [
    "代わりの手間: 比べる回数がとても多い。探す範囲を限って速くする",
  ],
  legend: { i: "ざらついた信号", c: "いま直す所", p: "重みの大きい所", d: "直した信号" },
  model: "横 1 列の信号で見せている。",
  input: () => [[1.3, 5.2, 0.8, 1.1, 4.7, 1.2, 0.7, 5.4, 1.1, 0.9, 4.8, 0.8, 1.2, 5.1, 1], 1],
  main: nonLocalMeans,
  check: (out: float[], x: float[]) => Math.sqrt(sum(out.slice(1, 14).map((v, k) => (v - (k % 3 === 0 ? 5 : 1)) ** 2))) < Math.sqrt(sum(x.slice(1, 14).map((v, k) => (v - (k % 3 === 0 ? 5 : 1)) ** 2))),
};
