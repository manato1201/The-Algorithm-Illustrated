import { $, Plane, Plot, f, series, type Card, type int } from "../kit.ts";

function blinnPhong(n: int, shine: int): int[] {
  // 平らな床を斜めから見る。光は左の低い所、目は右の低い所
  let wideA = 0, wideB = 0;
  const $a: number[] = [], $b: number[] = [];
  for (let i = 0; i < n; i++) {
    const x = (i - n / 2) * 0.4;
    const la = Math.hypot(-6 - x, 1.5), lx = (-6 - x) / la, ly = 1.5 / la;
    const va = Math.hypot(6 - x, 1.5), vx = (6 - x) / va, vy = 1.5 / va;
    const phong = Math.pow(Math.max(0.0, -lx * vx + ly * vy), shine);
    const h = Math.hypot(lx + vx, ly + vy);
    const blinn = Math.pow((ly + vy) / h, shine);
    if (phong > 0.5) wideA++;
    if (blinn > 0.5) wideB++;
    $a.push(phong);
    $b.push(blinn);
    if (i % 3 === 2) $(`床の位置 ${f(x, 1)}。中間の向きと床の向きの近さから、つやは ${f(blinn)}(フォンは ${f(phong)})。`, Plane("横から見た図", { box: [-7, -0.5, 7, 3], seg: { i: [[-7, 0, 7, 0]], p: [[-6, 1.5, x, 0]], c: [[x, 0, 6, 1.5]], d: [[x, 0, x + ((lx + vx) / h) * 1.5, ((ly + vy) / h) * 1.5]] }, text: [[-6.2, 1.8, "光"], [6, 1.8, "目"]] }), Plot("つやの強さ", { line: { p: [series($a)], d: [series($b)], i: [[[0, 1], [n, 1]]] } }));
  }
  return [wideA, wideB];
}

export const card: Card = {
  id: "blinn-phong-half-vector",
  name: "ブリン・フォン(中間の向き)",
  category: "CG・3Dレンダリング",
  sub: "ライティング・シェーディング",
  cost: "1 点が O(1)",
  summary: "光と目のちょうど間の向きを求め、面の向きとの近さで、つやを計算する。",
  about: [
    "フォンの式は、跳ね返りの向きを点ごとに計算するのが手間だった。1977 年、ブリンは「面の向きが、光と目のちょうど間を向いていれば鏡になる」ことに注目した。計算が軽く、斜めから見たときに光が横へ伸びる様子も、こちらの方が本物に近い。長い間、描画の回路に組みこまれていた。",
  ],
  steps: [
    "光の向きと目の向きを足し、長さを 1 にする(中間の向き h)",
    "面の向きとの内積 n・h を、つやの数だけ乗する",
    "散らばる光に足す",
  ],
  traits: [
    "同じ乗数だと: フォンより広く光る。同じ鋭さにするには乗数をおよそ 4 倍にする",
    "計算量: 光も目も遠ければ、h は 1 回計算するだけ",
  ],
  legend: { p: "フォン", d: "ブリン・フォン", c: "いまの点" },
  input: () => [30, 16],
  main: blinnPhong,
  check: (out: int[]) => out[1] > out[0],
};
