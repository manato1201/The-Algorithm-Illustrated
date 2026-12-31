import { $, Plane, Plot, f, range, series, type Card, type int, type float } from "../kit.ts";

function phong(n: int, shine: int): float[] {
  // 半円の面を真上から見る。光は右上 45 度から
  const lx = Math.sqrt(0.5), ly = Math.sqrt(0.5), out: float[] = [];
  const $d: number[] = [], $s: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / (n - 1);
    const nx = Math.cos(a), ny = Math.sin(a);
    const dot = nx * lx + ny * ly;
    const diff = 0.5 * Math.max(0.0, dot);
    const ry = 2 * dot * ny - ly;
    const spec = dot > 0 ? 0.6 * Math.pow(Math.max(0.0, ry), shine) : 0.0;
    out.push(0.1 + diff + spec);
    $d.push(diff);
    $s.push(spec);
    if (i % 2 === 0) $(`点 ${i}。跳ね返った光と見る向きの近さは ${f(Math.max(0, ry))}。${shine} 乗して、つやは ${f(spec)}。`, Plot("明るさ(横は面の位置)", { line: { i: [[[0, 0.1], [n, 0.1]]], p: [series($d)], c: [series($s)], d: [series(out)] } }), Plane("面と、跳ね返った光", { box: [-1.6, -0.2, 1.6, 2], line: { i: [range(41).map((k) => [Math.cos((k * Math.PI) / 40), Math.sin((k * Math.PI) / 40)])] }, pt: { c: [[nx, ny]] }, seg: { p: [[nx, ny, nx + lx * 0.6, ny + ly * 0.6]], c: dot > 0 ? [[nx, ny, nx + (2 * dot * nx - lx) * 0.6, ny + ry * 0.6]] : [] } }));
  }
  return out;
}

export const card: Card = {
  id: "phong-specular-reflection",
  name: "フォンの反射モデル",
  category: "CG・3Dレンダリング",
  sub: "ライティング・シェーディング",
  cost: "1 点が O(1)",
  summary: "鏡で跳ね返った光と見る向きの近さを何乗かして、つやのある面に丸く光る所を作る。",
  about: [
    "1975 年、フォンは、プラスチックのような「つや」を、難しい物理なしに表す式を示した。鏡の向きにどれだけ近いかを何乗もすると、近い所だけが鋭く光る。乗数を変えるだけで、ざらざらからつるつるまで表せる。環境の光・散らばる光・鏡の光の 3 つを足す形は、いまも教科書の基本。",
  ],
  steps: [
    "光を面の向きで跳ね返した向き r を求める",
    "見る向き v との内積を、つやの数だけ乗する",
    "環境の光 + 散らばる光 + 鏡の光 を足す",
  ],
  traits: [
    "乗数: 10 なら鈍いつや、200 なら磨いた金属",
    "弱点: 本物の光の量とは合わない(エネルギーが保たれない)",
  ],
  legend: { i: "環境の光", p: "散らばる光", d: "足した明るさ", c: "つやの光" },
  input: () => [24, 20],
  main: phong,
  check: (out: float[]) => Math.max(...out) > 0.9,
};
