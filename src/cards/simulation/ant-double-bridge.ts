import { $, Bars, Plane, Plot, f, nextRand, series, type Card, type int } from "../kit.ts";

function doubleBridge(ants: int, seed: int): int[] {
  const smell = [0.0, 0.0], out = [0, 0], length = [4, 10];
  // 橋を渡り終わる時刻と、どちらの橋か
  const back: int[][] = [];
  let s = seed;
  const $h: number[][] = [[], []];
  for (let t = 1; t <= ants; t++) {
    for (const [at, k] of back) {
      if (at === t) smell[k] += 4;
    }
    const a = (8 + smell[0]) * (8 + smell[0]), b = (8 + smell[1]) * (8 + smell[1]);
    s = nextRand(s);
    const k = s / 2147483647 < a / (a + b) ? 0 : 1;
    out[k]++;
    back.push([t + length[k], k]);
    $h[0].push((100 * a) / (a + b));
    $h[1].push((100 * b) / (a + b));
    if (t < 6 || t % 9 === 0) $(`${t} 匹目。匂いから、短い橋を選ぶ確率は ${f((100 * a) / (a + b), 0)}%。${k ? "長い" : "短い"}橋を渡った。`, Plane("巣(左)とえさ(右)", { box: [0, -2.5, 10, 3.5], line: { [k === 0 ? "c" : "d"]: [[[1, 0], [3, -0.8], [7, -0.8], [9, 0]]], [k === 1 ? "c" : "s"]: [[[1, 0], [2, 2.8], [8, 2.8], [9, 0]]] }, pt: { p: [[1, 0], [9, 0]] } }), Bars("渡った数(短い橋、長い橋)", out, { d: 0, s: 1 }), Plot("選ばれる確率(%)", { line: { d: [series($h[0])], s: [series($h[1])], i: [[[0, 50], [ants, 50]]] } }));
  }
  return out;
}

export const card: Card = {
  id: "ant-double-bridge",
  name: "アリの二股の橋",
  category: "シミュレーション・群知能",
  sub: "群れ行動シミュレーション",
  cost: "1 匹が O(1)",
  summary: "匂いの濃い方を選ぶ決まりだけで、だれも長さを測らないのに、群れ全体が短い橋を選ぶ。",
  about: [
    "1989 年、ゴスたちは、巣とえさの間に長さの違う 2 本の橋をかけた。初めは半々に分かれるが、短い橋のアリは早く戻るので、匂いが早く濃くなる。すると次のアリも短い方を選び、差がどんどん開く。蟻コロニー最適化は、この実験から生まれた。",
  ],
  steps: [
    "分かれ道で、匂いの濃さの割合に応じてくじで選ぶ",
    "着いたら、通った橋に匂いを付ける",
    "短い橋ほど、早く匂いが付く",
  ],
  traits: [
    "式: (20 + 濃さ)² の割合で選ぶ",
    "弱点: 一度長い方に決まると、後から短い橋ができても変わりにくい",
  ],
  legend: { d: "短い橋", s: "長い橋", c: "いま選んだ橋" },
  big: true,
  input: () => [120, 9],
  main: doubleBridge,
  check: (out: int[]) => out[0] > out[1] * 2,
};
