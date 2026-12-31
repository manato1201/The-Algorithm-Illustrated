import { $, Plane, eq, nextRand, range, sortAsc, type Card, type int, type float, type Pt } from "../kit.ts";

function latin(n: int, seed: int): float[][] {
  const cols = range(n), out: float[][] = [], $lot: Pt[] = [];
  let s = seed;
  for (let i = n - 1; i > 0; i--) {
    s = nextRand(s);
    const j = Math.floor(s / 64) % (i + 1), t = cols[i];
    cols[i] = cols[j];
    cols[j] = t;
  }
  for (let i = 0; i < n; i++) {
    s = nextRand(s);
    const x = (i + s / 2147483647) / n;
    s = nextRand(s);
    const y = (cols[i] + s / 2147483647) / n;
    out.push([x, y]);
    const $a = $lot.push([(nextRand(s) % 1000) / 1000, (nextRand(nextRand(s)) % 1000) / 1000]);
    const $grid = range(n + 1).flatMap((k) => [[[k / n, 0], [k / n, 1]], [[0, k / n], [1, k / n]]]) as Pt[][], $sq = (a: number, b: number, c: number, d: number) => [[a, b], [c, b], [c, d], [a, d]] as Pt[];
    $(`${i + 1} 点目は、${i + 1} 列目と ${cols[i] + 1} 行目。どちらも、もう使わない。`, Plane("行と列に 1 点ずつ", { box: [0, 0, 1, 1], line: { i: $grid }, poly: { p: [$sq(i / n, 0, (i + 1) / n, 1), $sq(0, cols[i] / n, 1, (cols[i] + 1) / n)] }, pt: { d: out.slice(0, i) as Pt[], c: [[x, y]] } }), Plane("比べる: ただのくじ", { box: [0, 0, 1, 1], line: { i: $grid }, pt: { s: $lot.slice() } }));
  }
  return out;
}

export const card: Card = {
  id: "latin-hypercube-sampling",
  name: "ラテン超方格サンプリング",
  category: "最適化・確率的手法",
  sub: "進化的・確率的手法",
  cost: "O(点の数 × 次元)",
  summary: "どの行にも、どの列にも点がちょうど 1 つずつ入るように選び、少ない点でかたよりなく試す。",
  about: [
    "くじで点を選ぶと、少ない数ではどうしてもかたまりとすき間ができる。1979 年、マッケイたちは、原子炉の計算で、入力の範囲を同じ幅に切り、それぞれをちょうど 1 回ずつ使う方法を発表した。1 回の計算に何時間もかかる実験で、試す所を選ぶのに広く使われる。",
  ],
  steps: [
    "それぞれの軸を、点の数だけの区間に切る",
    "軸ごとに、区間の順番をでたらめに並べ替える",
    "組にすると、どの行と列にも 1 点ずつになる",
    "区間の中の位置は、くじで決める",
  ],
  traits: [
    "比べると: 平均を見積もるときのずれが、ただのくじより小さい",
    "仲間: 数独のように、行と列に同じ物がない四角(ラテン方格)",
  ],
  legend: { c: "いま選んだ点", d: "選び終わった点", p: "使った行と列", s: "ただのくじの点" },
  big: true,
  input: () => [9, 5],
  main: latin,
  check: (out: float[][]) => eq(sortAsc(out.map((p) => Math.floor(p[0] * 9))), range(9)) && eq(sortAsc(out.map((p) => Math.floor(p[1] * 9))), range(9)),
};
