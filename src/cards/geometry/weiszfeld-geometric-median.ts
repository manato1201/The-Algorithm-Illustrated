import { $, Bars, Plane, f, near, range, sum, type Card, type float, type Pt } from "../kit.ts";

function median(pts: float[][]): float[] {
  let x = 0.0, y = 0.0;
  for (const p of pts) {
    x += p[0] / pts.length;
    y += p[1] / pts.length;
  }
  const $m: Pt = [x, y], $path: Pt[] = [[x, y]];
  for (let t = 1; t <= 40; t++) {
    let wx = 0.0, wy = 0.0, w = 0.0, all = 0.0;
    for (const p of pts) {
      const d = Math.max(1e-9, Math.hypot(p[0] - x, p[1] - y));
      wx += p[0] / d;
      wy += p[1] / d;
      w += 1 / d;
      all += d;
    }
    if (t <= 8 || t % 10 === 0) $(`${t} 回目。道のりの合計は ${f(all, 3)}。近い家ほど強く引いて、(${f(wx / w)}, ${f(wy / w)}) へ動く。`, Plane("家と場所", { box: [0, 0, 10, 8], seg: { p: pts.map((p) => [x, y, p[0], p[1]]) }, line: { c: [$path.slice()] }, pt: { i: pts as Pt[], d: [$m], c: [[x, y]] } }), Bars("引く強さ(%)", pts.map((p) => Math.round((100 / Math.max(1e-9, Math.hypot(p[0] - x, p[1] - y))) / w)), { p: range(pts.length) }), { 合計: f(all, 3) });
    x = wx / w;
    y = wy / w;
    const $q = $path.push([x, y]);
  }
  return [x, y];
}

export const card: Card = {
  id: "weiszfeld-geometric-median",
  name: "幾何中央値(ワイズフェルド法)",
  category: "計算幾何",
  sub: "凸包・多角形",
  cost: "1 回が O(点の数)",
  summary: "全部の家からの道のりの合計がいちばん短い場所を、「近い家ほど強く引く」重み付きの平均をくり返して求める。",
  about: [
    "3 つの点なら、17 世紀にフェルマーが出した問いにトリチェリが作図で答えた。点が増えると、式や作図では求まらないことが分かっている。1937 年、16 歳のヴァイスフェルドが、距離で割った重みの平均を取り続けるだけで着くことを示した。倉庫の場所決めや、外れた値に強い平均として使われる。",
  ],
  steps: [
    "ただの平均の場所から始める",
    "家ごとに、重み 1 ÷ 距離 を付ける",
    "重み付きの平均へ動く",
    "動かなくなったら終わり",
  ],
  traits: [
    "ただの平均との違い: 遠くに 1 軒だけあっても、ほとんど引っぱられない",
    "注意: ちょうど家の上に乗ると、割り算ができなくなる",
  ],
  legend: { c: "いまの場所", p: "引く線", d: "ただの平均", i: "家" },
  input: () => [[[1, 1], [2, 3], [1.5, 4.5], [3, 2], [9, 7], [2.6, 3.6]]],
  main: median,
  check: (out: float[], pts: float[][]) => near(sum(pts.map((p) => (p[0] - out[0]) / Math.hypot(p[0] - out[0], p[1] - out[1]))), 0, 0.02),
};
