import { $, Bars, Table, copy2, f, maxOf, minOf, range, sum, type Card, type int } from "../kit.ts";

function grayWorld(px: int[][]): int[][] {
  const out = copy2(px), n = px.length, mean = [0.0, 0.0, 0.0];
  for (const p of px) {
    for (let c = 0; c < 3; c++) mean[c] += p[c] / n;
  }
  const goal = (mean[0] + mean[1] + mean[2]) / 3;
  const $n = ["赤", "緑", "青"], $now = [...mean], $see = (say: string, c: number, done: number) => $(say, Table("画素の色", out, { c: c >= 0 ? range(n).map((r) => [r, c]) : [], d: range(done).filter((x) => x !== c).flatMap((x) => range(n).map((r) => [r, x])) }, range(n).map((r) => `画素 ${r}`), $n), Bars("色ごとの平均", $now.map((v) => Math.round(v)), { p: range(3).filter((x) => x >= done), d: range(done) }), { 目標: f(goal, 1) });
  $see(`平均は 赤 ${f(mean[0], 0)}・緑 ${f(mean[1], 0)}・青 ${f(mean[2], 0)}。電球の光で、赤にかたよっている。`, -1, 0);
  for (let c = 0; c < 3; c++) {
    const gain = goal / mean[c];
    $see(`${$n[c]}に ${f(goal, 0)} ÷ ${f(mean[c], 0)} = ${f(gain)} を掛ける。`, c, c);
    for (let i = 0; i < n; i++) out[i][c] = Math.min(255, Math.round(out[i][c] * gain));
    const $a = $now.splice(c, 1, sum(out.map((p) => p[c])) / n);
    $see(`${$n[c]}の平均が、目標にそろった。`, c, c + 1);
  }
  return out;
}

export const card: Card = {
  id: "gray-world-white-balance",
  name: "灰色仮説(ホワイトバランス)",
  category: "コンピュータビジョン",
  sub: "画像変換",
  cost: "O(画素数)",
  summary: "写真の色を全部平均すれば灰色になるはず、と考えて、赤・緑・青の強さを直し、照明の色かぶりを取る。",
  about: [
    "人の目は、夕日や電球の下でも白い紙を白く感じるが、カメラは照明の色をそのまま写す。1980 年、ブックスバウムは「世の中の色の平均は灰色」という大胆な仮定だけで、照明の色を見積もれることを示した。とても簡単なのに、よく当たる。",
  ],
  steps: [
    "赤・緑・青の平均を、それぞれ求める",
    "3 つの平均の平均を、灰色の目標にする",
    "色ごとに 目標 ÷ 平均 を掛ける",
    "255 を超えたら、255 にする",
  ],
  traits: [
    "苦手: 一面の芝生や海のように、本当に色がかたよった写真",
  ],
  legend: { c: "いま直す色", p: "直す前の平均", d: "直した後" },
  input: () => [[[200, 120, 60], [240, 170, 90], [150, 90, 50], [220, 140, 85], [90, 60, 30], [180, 110, 75]]],
  main: grayWorld,
  check: (out: int[][]) => (() => { const m = range(3).map((c) => sum(out.map((r) => r[c]))); return maxOf(m) - minOf(m) < 12; })(),
};
