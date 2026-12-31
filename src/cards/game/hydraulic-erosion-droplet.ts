import { $, Plot, f, nextRand, series, type Card, type int, type float } from "../kit.ts";

function erode(ground: int[], drops: int, seed: int): float[] {
  const h: float[] = [];
  for (const v of ground) h.push(v + 0.0);
  const n = h.length;
  let s = seed;
  for (let d = 0; d < drops; d++) {
    s = nextRand(s);
    let x = Math.floor(s / 64) % n, soil = 0.0;
    const $way: number[][] = [];
    for (let t = 0; t < n; t++) {
      $way.push([x, h[x]]);
      let to = x;
      if (x > 0 && h[x - 1] < h[to]) to = x - 1;
      if (x < n - 1 && h[x + 1] < h[to]) to = x + 1;
      const drop = h[x] - h[to];
      const can = drop * 0.6;
      if (to === x || soil > can) {
        const give = to === x ? soil : (soil - can) * 0.5;
        h[x] += give;
        soil -= give;
      } else {
        const take = Math.min((can - soil) * 0.3, drop * 0.4);
        h[x] -= take;
        soil += take;
      }
      if (to === x) break;
      x = to;
    }
    if (d < 4 || d % 8 === 7) $(`${d + 1} 滴目。急な所で土を削り、ふもとで落とす。`, Plot("地形の断面", { line: { i: [series(ground)], d: [series(h)], c: [$way] }, pt: { c: [$way.at(-1)!] } }), { いちばん高い所: f(Math.max(...h), 1) });
  }
  return h;
}

export const card: Card = {
  id: "hydraulic-erosion-droplet",
  name: "水滴による浸食",
  category: "ゲーム",
  sub: "手続き型コンテンツ生成",
  cost: "O(水滴の数 × 歩数)",
  summary: "雨粒を転がし、急な所で土を削り、ゆるい所で落とすことで、谷や扇状地のある本物らしい地形を作る。",
  about: [
    "重ねた波で作った山は、どこも同じようにでこぼこで、川の跡がない。1989 年、マスグレイブたちは、水が土を運ぶ様子を計算して地形を彫る方法を示した。雨粒 1 つずつを追う方法は並列に計算しやすく、ゲームの地形作りの道具の多くに入っている。",
  ],
  steps: [
    "でたらめな場所に水滴を落とす",
    "低い方へ転がし、坂の急さに応じて持てる土の量を決める",
    "持てる量より少なければ削り、多ければ落とす",
  ],
  traits: [
    "計算量: 水滴の数 × 1 滴の歩数",
    "調整: 削る強さと、蒸発の速さで谷の形が変わる",
  ],
  legend: { i: "もとの地形", d: "いまの地形", c: "水滴の通った道" },
  big: true,
  input: () => [[4, 6, 9, 12, 14, 13, 15, 12, 10, 11, 8, 7, 5, 6, 4, 3, 3, 2, 2, 2], 60, 3],
  main: erode,
  check: (out: float[]) => out.length === 20 && Math.max(...out) < 15,
};
