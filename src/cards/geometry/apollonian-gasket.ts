import { $, Plane, fill, near, type Card, type int, type float } from "../kit.ts";

function gasket(deep: int): float[][] {
  // 円 = [k × 中心 x, k × 中心 y, 曲がり具合 k]
  const out = [[0.0, 0.0, -1.0], [-1.0, 0.0, 2.0], [1.0, 0.0, 2.0], [0.0, 2.0, 3.0], [0.0, -2.0, 3.0]];
  const jobs = [[0, 1, 2, 3], [0, 1, 2, 4], [0, 1, 3, 2], [0, 2, 3, 1], [1, 2, 3, 0], [0, 1, 4, 2], [0, 2, 4, 1], [1, 2, 4, 0]], level = fill(8, 0);
  const $c = (v: number[]) => [v[0] / v[2], v[1] / v[2], Math.abs(1 / v[2])] as [number, number, number], $see = (say: string, k: number, p: number[]) => $(say, Plane("詰めた円", { box: [-1.05, -1.05, 1.05, 1.05], circ: { i: [[0, 0, 1]], d: out.slice(1).filter((_, i) => i + 1 !== k && !p.includes(i + 1)).map($c), p: p.filter((i) => i > 0).map((i) => $c(out[i])), c: k > 0 ? [$c(out[k])] : [] } }), { 円の数: out.length - 1 });
  $see("外側の円(曲がり具合 −1)の中に、2・2・3・3 の円が接している。", -1, []);
  for (let j = 2; j < jobs.length; j++) {
    const a = jobs[j][0], b = jobs[j][1], c = jobs[j][2], old = jobs[j][3];
    const v: float[] = [];
    for (let m = 0; m < 3; m++) v.push(2 * (out[a][m] + out[b][m] + out[c][m]) - out[old][m]);
    const k = out.length;
    out.push(v);
    if (k < 17 || k % 6 === 0) $see(`曲がり具合 ${out[a][2]}・${out[b][2]}・${out[c][2]} のすき間に入る円は、2 × ${out[a][2] + out[b][2] + out[c][2]} − ${out[old][2]} = ${v[2]}。`, k, [a, b, c]);
    if (level[j] + 1 < deep) {
      jobs.push([a, b, k, c]);
      jobs.push([b, c, k, a]);
      jobs.push([a, c, k, b]);
      for (let q = 0; q < 3; q++) level.push(level[j] + 1);
    }
    if (out.length > 60) break;
  }
  return out;
}

export const card: Card = {
  id: "apollonian-gasket",
  name: "アポロニウスの詰め物",
  category: "計算幾何",
  sub: "分割統治・走査",
  cost: "O(円の数)",
  summary: "3 つの円のすき間に、ちょうど接する円を詰め続ける。デカルトの式を使うと、次の円の大きさが足し算と平方根で出る。",
  about: [
    "1643 年、デカルトは、王女エリーザベトとの手紙の中で、互いに接する 4 つの円の「曲がり具合」の間の美しい関係を示した。1936 年にはノーベル賞の化学者ソディが、これを詩にして雑誌に載せた。初めの 4 つの曲がり具合が整数なら、詰めた円も全部整数になる。",
  ],
  steps: [
    "曲がり具合 k = 1 ÷ 半径(外側の円は負)",
    "4 つ目は k = a + b + c ± 2√(ab + bc + ca)",
    "もう分かっている 1 つがあれば、2(a + b + c) − k で済む",
    "中心も、曲がり具合を掛けた形で同じ式が使える",
  ],
  traits: [
    "大きさ: 円の列の細かさは、約 1.31 次元のフラクタルになる",
    "関係: ファレイ数列の円も、この仲間",
  ],
  legend: { c: "いま入れた円", p: "接する 3 つの円", d: "詰め終わった円", i: "外側の円" },
  input: () => [4],
  main: gasket,
  check: (out: float[][]) => out.length >= 20 && out.every((c) => near(c[2], Math.round(c[2]), 1e-6)),
};
