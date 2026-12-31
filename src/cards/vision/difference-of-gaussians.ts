import { $, Plot, series, type Card, type int, type float } from "../kit.ts";

function blur(a: int[], s: float): float[] {
  const n = a.length, out: float[] = [];
  for (let i = 0; i < n; i++) {
    let total = 0.0, weight = 0.0;
    for (let j = 0; j < n; j++) {
      const w = Math.exp(-((i - j) * (i - j)) / (2 * s * s));
      total += w * a[j];
      weight += w;
    }
    out.push(total / weight);
  }
  return out;
}
function dog(a: int[]): float[] {
  $("細い山と、幅の広い山がある。", Plot("明るさ", { line: { i: [series(a)] } }));
  const u = blur(a, 0.8), v = blur(a, 1.6);
  $("弱くぼかす。細い山は低くなった。", Plot("明るさ", { line: { i: [series(a)], c: [series(u)] } }));
  $("もっと強くぼかす。細い山はほとんど消えた。", Plot("明るさ", { line: { i: [series(a)], c: [series(u)], p: [series(v)] } }));
  const out: float[] = [];
  for (let i = 0; i < a.length; i++) out.push(u[i] - v[i]);
  $("弱い方から強い方を引く。消えた模様だけが残る。", Plot("2 つの差", { line: { s: [series(out)], i: [[[0, 0], [a.length - 1, 0]]] } }));
  $("いちばん高い山は細い山の場所。幅の広い山は、ふちにだけ反応する。", Plot("2 つの差", { line: { s: [series(out)], i: [[[0, 0], [a.length - 1, 0]]] }, pt: { d: [[4, out[4]]] } }));
  return out;
}

export const card: Card = {
  id: "difference-of-gaussians",
  name: "ガウシアン差分",
  category: "コンピュータビジョン",
  sub: "エッジ・特徴検出",
  cost: "O(画素数 × ぼかしの幅)",
  summary: "少しぼかした画像から、もっとぼかした画像を引き、ある大きさの模様だけを取り出す。",
  about: [
    "ぼかすと細かい模様が消える。ぼかし方の違う 2 枚を引けば、「片方では消え、片方には残った」大きさの模様だけが取り出せる。目の網膜の細胞も、これに近い反応をする。計算が軽いので、SIFT などの特徴検出で使われる。",
  ],
  steps: [
    "弱くぼかした列と、強くぼかした列を作る",
    "前者から後者を引く",
    "山や谷の場所を、特徴のある場所とみなす",
  ],
  traits: [
    "計算量: ぼかし 2 回と引き算",
    "使いどころ: 特徴点を探す、線画のような絵を作る",
  ],
  legend: { c: "弱いぼかし", p: "強いぼかし", s: "差", d: "見つけた山" },
  input: () => [[2, 2, 2, 2, 9, 2, 2, 2, 2, 2, 8, 8, 8, 8, 8, 8, 8, 2, 2, 2]],
  main: dog,
  check: (out: float[]) => out.indexOf(Math.max(...out)) === 4,
};
