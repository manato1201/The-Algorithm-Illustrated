import { $, Plane, near, range, sum, type Card, type float, type Pt } from "../kit.ts";

function loopSubdivide(p: float[][]): float[][] {
  // 0 番を囲む 6 枚の三角形
  const n = 6, out: float[][] = [], edge: float[][] = [];
  const $tri = range(n).map((i) => [0, 1 + i, 1 + ((i + 1) % n)]), $see = (say: string, c: Pt[], use: number[]) => $(say, Plane("元の三角形と、新しい点", { box: [-0.5, -0.5, 8.5, 7.5], poly: { i: $tri.map((t) => t.map((v) => p[v] as Pt)) }, pt: { p: use.map((v) => p[v] as Pt), d: edge.filter((q) => !c.some((r) => r[0] === q[0] && r[1] === q[1])) as Pt[], c } }), { 新しい点: edge.length });
  for (let i = 0; i < n; i++) {
    const a = p[0], b = p[1 + i], l = p[1 + ((i + 1) % n)], r = p[1 + ((i + n - 1) % n)];
    const x = (3 * (a[0] + b[0]) + l[0] + r[0]) / 8, y = (3 * (a[1] + b[1]) + l[1] + r[1]) / 8;
    edge.push([x, y]);
    $see(`内側の辺 0-${i + 1}。両端を 3/8、向かいの 2 点を 1/8 の重みで混ぜる。`, [[x, y]], [0, 1 + i, 1 + ((i + 1) % n), 1 + ((i + n - 1) % n)]);
  }
  for (let i = 0; i < n; i++) {
    const a = p[1 + i], b = p[1 + ((i + 1) % n)];
    edge.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
  }
  $see("端の辺は、向かいが片方しかないので、中点にする。", edge.slice(6) as Pt[], []);
  const beta = 1 / 16;
  let sx = 0.0, sy = 0.0;
  for (let i = 1; i <= n; i++) {
    sx += p[i][0];
    sy += p[i][1];
  }
  out.push([(1 - n * beta) * p[0][0] + beta * sx, (1 - n * beta) * p[0][1] + beta * sy]);
  $see("真ん中の点は、自分を 10/16、6 つのとなりを 1/16 ずつの重みで混ぜて動かす。", [out[0] as Pt], [0, 1, 2, 3, 4, 5, 6]);
  for (const e of edge) out.push(e);
  const $n = out.slice(1), $t: Pt[][] = [], $a = range(n).forEach((i) => { const j = (i + 1) % n; $t.push([out[0], $n[i], $n[j]] as Pt[], [p[1 + i], $n[i], $n[6 + i]] as Pt[], [p[1 + j], $n[j], $n[6 + i]] as Pt[], [$n[i], $n[j], $n[6 + i]] as Pt[]); });
  $(`点を結び直すと、6 枚の三角形が ${$t.length} 枚になる。`, Plane("元の三角形と、新しい点", { box: [-0.5, -0.5, 8.5, 7.5], poly: { d: $t } }), { 新しい点: edge.length });
  return out;
}

export const card: Card = {
  id: "loop-subdivision",
  name: "ループ細分割",
  category: "CG・3Dレンダリング",
  sub: "ジオメトリ処理",
  cost: "1 回で面が 4 倍",
  summary: "三角形の辺ごとに新しい点を作り、元の点は近所の平均へ少し寄せて、なめらかな面に近づける。",
  about: [
    "四角形の面の細分割は 1978 年に作られたが、三角形だけでできた形には合わなかった。1987 年、ループは修士論文で、三角形をそのまま 4 つに分ける決まりを示した。周りの点の数に合わせた重みを使うと、くり返した先が、折れ目のないなめらかな面になる。",
  ],
  steps: [
    "辺ごとに点を作る。辺の両端に 3/8、向かいの 2 点に 1/8 の重み",
    "元の点は、(1 − nβ) × 自分 + β × となりの合計 へ動かす",
    "三角形を 4 つに分ける",
    "くり返す",
  ],
  traits: [
    "端の辺: 中点をそのまま使う。端の点は両どなりと 1/8・3/4・1/8 で混ぜる",
  ],
  legend: { c: "いま作った点", p: "使った点", d: "新しい点" },
  model: "平らな形で、点の動きだけを見せている。",
  input: () => [[[4, 3.4], [8, 3.4], [6, 7], [2, 7], [0, 3.4], [2, 0], [6, 0]]],
  main: loopSubdivide,
  check: (out: float[][], p: float[][]) => out.length === 13 && near(out[0][0], 4) && near(out[0][1], sum(p.slice(1).map((q) => q[1])) / 16 + 3.4 * 5 / 8, 0.01),
};
