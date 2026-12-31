import { $, Plane, near, range, type Card, type int, type float, type Pt } from "../kit.ts";

function voxelize(shapes: float[][], deep: int): float[] {
  const work = [[0.0, 0.0, 8.0, 0.0]];
  let at = 0, full = 0.0, cells = 0.0;
  const $in: Pt[][] = [], $edge: Pt[][] = [], $outside: Pt[][] = [], $box = (x: number, y: number, s: number): Pt[] => [[x, y], [x + s, y], [x + s, y + s], [x, y + s]];
  while (at < work.length) {
    const [x, y, s, level] = work[at];
    at++;
    // マスの中で、円の中心にいちばん近い点と、いちばん遠い角までの距離
    let inside = false, touch = false;
    for (const [a, b, r] of shapes) {
      const nx = Math.max(x, Math.min(x + s, a)) - a, ny = Math.max(y, Math.min(y + s, b)) - b;
      const fx = Math.max(Math.abs(x - a), Math.abs(x + s - a)), fy = Math.max(Math.abs(y - b), Math.abs(y + s - b));
      if (fx * fx + fy * fy <= r * r) inside = true;
      if (nx * nx + ny * ny < r * r) touch = true;
    }
    let $kind = "";
    if (inside) {
      full += s * s;
      cells += 1.0;
      $kind = "全部が中。大きなまま覚える。";
      const $a = $in.push($box(x, y, s));
    } else if (!touch) {
      cells += 1.0;
      $kind = "全部が外。分けなくてよい。";
      const $a = $outside.push($box(x, y, s));
    } else if (level + 1 > deep) {
      cells += 1.0;
      full += (s * s) / 2;
      const $a = $edge.push($box(x, y, s));
    } else {
      $kind = "境目が通るので、4 つに分ける。";
      for (let k = 0; k < 4; k++) work.push([x + ((k % 2) * s) / 2, y + (Math.floor(k / 2) * s) / 2, s / 2, level + 1]);
    }
    if (at <= 5 || at % 16 === 0) $(`${s} 四方のマス。${$kind || "決めた細かさまで来たので、境目として覚える。"}`, Plane("マスの分け方", { box: [0, 0, 8, 8], poly: { d: $in.slice(), p: $edge.slice(), i: $outside.slice(), c: [$box(x, y, s)] }, circ: { i: shapes.map((v) => [v[0], v[1], v[2]] as [number, number, number]) } }), { マスの数: cells, "全部を同じ細かさにすると": 256 });
  }
  $("境目だけが細かくなった。", Plane("マスの分け方", { box: [0, 0, 8, 8], poly: { d: $in.slice(), p: $edge.slice(), i: $outside.slice() } }), { マスの数: cells, "全部を同じ細かさにすると": 256 });
  return [full, cells];
}

export const card: Card = {
  id: "octree-voxelization",
  name: "八分木でボクセルにする(平面の図)",
  category: "CG・3Dレンダリング",
  sub: "ジオメトリ処理",
  cost: "O(表面のマスの数 × 段数)",
  summary: "形の境目を含むマスだけを細かく分けていき、中や外の広い所は、大きなマスのまま覚える。",
  about: [
    "立体を同じ大きさの細かいマスで表すと、1 辺を 2 倍細かくするたびに 8 倍の場所が要る。だが本当に細かさが要るのは表面だけだ。1980 年ごろ、ミーガーたちは、境目だけを 8 つに分け続ける木で表すと、場所が表面の広さに比例するだけで済むことを示した。",
  ],
  steps: [
    "全体を 1 つのマスとする",
    "全部が中、または全部が外なら、そこで止める",
    "境目が通るなら、分けて調べ直す(立体では 8 つ、図では 4 つ)",
    "決めた細かさで止める",
  ],
  traits: [
    "使い道: 当たり判定、光の計算、医療の立体の画像",
  ],
  legend: { c: "いま分けたマス", d: "全部が中", p: "境目のマス", i: "全部が外" },
  model: "立体ではなく、平らな面の四分木で見せている。",
  input: () => [[[3.3, 3.6, 2.4], [5.8, 5.2, 1.5]], 4],
  main: voxelize,
  check: (out: float[], shapes: float[][]) => near(out[0], range(6400).filter((k) => { const x = ((k % 80) + 0.5) / 10, y = (Math.floor(k / 80) + 0.5) / 10; return shapes.some(([a, b, r]) => Math.hypot(x - a, y - b) < r); }).length / 100, 6),
};
