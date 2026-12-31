import { $, Plot, f, type Card, type int, type float } from "../kit.ts";

function gouraud(faces: int, steps: int, shine: int): float {
  // 折れ線の面。向きは頂点で -40 度から 40 度まで変わり、光も目も真上
  const at: float[] = [];
  for (let i = 0; i <= faces; i++) at.push(((i / faces) * 80 - 40 + 10) * (Math.PI / 180));
  let worst = 0.0;
  const $g: number[] = [], $p: number[] = [];
  for (let k = 0; k <= steps; k++) {
    const pos = (k / steps) * faces;
    const i = Math.min(faces - 1, Math.floor(pos)), t = pos - i;
    const a = Math.pow(Math.cos(at[i]), shine), b = Math.pow(Math.cos(at[i + 1]), shine);
    const mix = a * (1 - t) + b * t;
    const real = Math.pow(Math.cos(at[i] * (1 - t) + at[i + 1] * t), shine);
    worst = Math.max(worst, Math.abs(mix - real));
    $g.push(mix);
    $p.push(real);
    if (k % 2 === 0) $(`${i} 番の面の中。明るさを混ぜると ${f(mix)}、向きを混ぜて計算すると ${f(real)}。`, Plot("明るさ", { line: { s: [$g.map((v, q) => [(q / steps) * faces, v])], d: [$p.map((v, q) => [(q / steps) * faces, v])], i: [[[0, 1], [faces, 1]]] }, pt: { p: at.map((v, q) => [q, Math.cos(v) ** shine]) } }), { いちばん大きな差: f(worst) });
  }
  return worst;
}

export const card: Card = {
  id: "gouraud-shading",
  name: "グーローシェーディング",
  category: "CG・3Dレンダリング",
  sub: "ライティング・シェーディング",
  cost: "O(頂点 + 画素)",
  summary: "明るさを頂点でだけ計算し、面の中は混ぜるだけにして、角ばった形をなめらかに見せる。",
  about: [
    "1971 年、グーローは、平らな面で作った立体の角を、面を増やさずになめらかに見せる方法を示した。頂点でだけ明るさを計算して中を混ぜるので、とても速い。ただし、面の真ん中に来るはずの光る点は消えてしまう。向きを混ぜて画素ごとに計算する方法が、のちに主流になった。",
  ],
  steps: [
    "頂点の向きを、まわりの面の向きの平均にする",
    "頂点でだけ明るさを計算する",
    "面の中は、頂点の明るさを混ぜる",
  ],
  traits: [
    "速さ: 重い計算は頂点の数だけ",
    "弱点: 小さな光る点が、面の中に来ると消える",
  ],
  legend: { s: "グーロー(明るさを混ぜる)", d: "画素ごとに計算", p: "頂点" },
  input: () => [4, 24, 30],
  main: gouraud,
  check: (out: float) => out > 0.3,
};
