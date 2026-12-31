import { $, Bars, Plane, f, near, range, type Card, type int, type float } from "../kit.ts";

function lambert(n: int, light: float): float[] {
  const lx = Math.cos(light), ly = Math.sin(light), out: float[] = [];
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / (n - 1);
    const nx = Math.cos(a), ny = Math.sin(a);
    const v = Math.max(0.0, nx * lx + ny * ly);
    out.push(v);
    $(`点 ${i}。面の向きと光の向きの内積は ${f(nx * lx + ny * ly)}。${v > 0 ? `明るさ ${f(v)}。` : "光の反対側なので 0。"}`, Plane("半円の面と光", { box: [-1.6, -0.2, 1.6, 1.8], line: { i: [range(41).map((k) => [Math.cos((k * Math.PI) / 40), Math.sin((k * Math.PI) / 40)])] }, pt: { c: [[nx, ny]] }, seg: { c: [[nx, ny, nx * 1.5, ny * 1.5]], p: [[nx, ny, nx + lx * 0.5, ny + ly * 0.5]] } }), Bars("明るさ(%)", range(n).map((k) => Math.round((out[k] ?? 0) * 100)), { c: i, d: range(i) }));
  }
  return out;
}

export const card: Card = {
  id: "lambert-diffuse-shading",
  name: "ランバート反射(拡散光)",
  category: "CG・3Dレンダリング",
  sub: "ライティング・シェーディング",
  cost: "1 点が O(1)",
  summary: "面の向きと光の向きの内積だけで明るさを決め、紙や石のような、つやのない面の陰影を作る。",
  about: [
    "1760 年、ランバートは「斜めから当たる光は、広い面に散らばるので暗くなる」と式に書いた。光が真上なら 1、横からなら 0。この cos は 2 つの向きの内積そのものなので、計算は掛け算 3 回で済む。計算機で描く立体の陰影は、ここから始まった。",
  ],
  steps: [
    "面の外向きの向き n と、光への向き l を長さ 1 にする",
    "内積 n・l を求める。負なら 0 にする",
    "面の色に掛ける",
  ],
  traits: [
    "計算量: 1 点に掛け算が数回",
    "性質: 見る場所を変えても、明るさは変わらない",
  ],
  legend: { c: "いまの点", p: "光の向き", d: "明るさ" },
  input: () => [12, 0.9],
  main: lambert,
  check: (out: float[]) => near(Math.max(...out), 1, 0.02) && out.every((v) => v >= 0),
};
