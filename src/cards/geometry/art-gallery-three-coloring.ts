import { $, Bars, Plane, fill, range, type Card, type int, type float, type Pt } from "../kit.ts";

function guards(pts: float[][], tri: int[][]): int[] {
  const color = fill(pts.length, -1), done = fill(tri.length, 0), out: int[] = [];
  const $see = (say: string, t: number, eye: number[]) => $(say, Plane("美術館", { box: [-0.4, -0.4, 6.4, 7.4], poly: { i: tri.filter((_, k) => k !== t && !eye.length).map((q) => q.map((v) => pts[v] as Pt)), d: (eye.length ? tri : t < 0 ? [] : [tri[t]]).map((q) => q.map((v) => pts[v] as Pt)) }, pt: { c: pts.filter((_, i) => color[i] === 0) as Pt[], p: pts.filter((_, i) => color[i] === 1) as Pt[], s: pts.filter((_, i) => color[i] === 2) as Pt[], i: pts.filter((_, i) => color[i] < 0) as Pt[] }, circ: { c: eye.map((v) => [...pts[v], 0.35] as [number, number, number]) } }), Bars("色ごとの頂点の数", range(3).map((k) => color.filter((v) => v === k).length), { c: 0, p: 1, s: 2 }));
  $see("美術館を、三角形に分けておく。", -1, []);
  for (let k = 0; k < 3; k++) color[tri[0][k]] = k;
  done[0] = 1;
  $see("最初の三角形の 3 つの角を、3 色で塗る。", 0, []);
  let left = tri.length - 1;
  while (left > 0) {
    for (let t = 0; t < tri.length; t++) {
      if (done[t] === 1) continue;
      let blank = -1, many = 0, used = 0;
      for (const v of tri[t]) {
        if (color[v] < 0) blank = v;
        else {
          many++;
          used += color[v];
        }
      }
      if (many < 2) continue;
      if (blank >= 0) color[blank] = 3 - used;
      done[t] = 1;
      left--;
      $see(`三角形 ${tri[t].join("-")}。2 つの色が決まっているので、残りの色も 1 つに決まる。`, t, []);
    }
  }
  let rare = 0;
  const count = fill(3, 0);
  for (const c of color) count[c]++;
  for (let k = 1; k < 3; k++) {
    if (count[k] < count[rare]) rare = k;
  }
  for (let v = 0; v < pts.length; v++) {
    if (color[v] === rare) out.push(v);
  }
  $see(`いちばん少ない色は ${count[rare]} 個。そこに見張りを置けば、どの三角形も見える。`, -1, out);
  return out;
}

export const card: Card = {
  id: "art-gallery-three-coloring",
  name: "美術館の見張り(3 色で塗る証明)",
  category: "計算幾何",
  sub: "三角形分割・分割図",
  cost: "O(頂点の数)",
  summary: "角ばった美術館の全部を見張るのに、頂点の数 ÷ 3 人で必ず足りることを、三角形に分けて 3 色で塗って示し、置き場所も決める。",
  about: [
    "1973 年、クレーが「n 個の角を持つ美術館には、見張りが何人要るか」と問いかけた。フヴァータルが n ÷ 3 人で足りることを証明し、1978 年にはフィスクが、塗り絵だけの驚くほど短い証明を見つけた。数学の「美しい証明」の例として、よく紹介される。",
  ],
  steps: [
    "多角形を三角形に分ける",
    "どの三角形も 3 つの角の色が違うように、3 色で塗る",
    "いちばん少ない色の頂点に、見張りを置く",
    "どの三角形にもその色があるので、全部が見える",
  ],
  traits: [
    "足りないことは: くしの形では、ちょうど n ÷ 3 人が必要",
    "最も少ない人数は: 形ごとに求めるのは、とても難しい問題",
  ],
  legend: { c: "色 1", p: "色 2", s: "色 3", d: "見張りの見る場所" },
  input: () => [[[0, 0], [3, 2], [6, 0], [6, 5], [4.4, 7], [3.4, 4.4], [1.6, 7], [0, 5.4]], [[0, 1, 7], [1, 5, 7], [5, 6, 7], [1, 3, 5], [1, 2, 3], [3, 4, 5]]],
  main: guards,
  check: (out: int[], _pts: float[][], tri: int[][]) => out.length <= Math.floor(8 / 3) && tri.every((t) => t.some((v) => out.includes(v))),
};
