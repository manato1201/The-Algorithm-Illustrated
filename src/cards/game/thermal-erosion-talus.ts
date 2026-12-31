import { $, Bars, Plot, f, near, series, sum, type Card, type int, type float } from "../kit.ts";

function talus(ground: int[], limit: int, times: int): float[] {
  let h: float[] = [];
  for (const v of ground) h.push(v + 0.0);
  const n = h.length;
  for (let t = 0; t < times; t++) {
    const next = [...h];
    let moved = 0.0;
    const $at: number[] = [];
    for (let i = 0; i < n; i++) {
      for (const j of [i - 1, i + 1]) {
        if (j < 0 || j >= n) continue;
        const over = h[i] - h[j] - limit;
        if (over > 0) {
          next[i] -= over * 0.25;
          next[j] += over * 0.25;
          moved += over;
          $at.push(i);
        }
      }
    }
    h = next;
    if (t < 4 || t % 4 === 3) $(moved > 0.5 ? `${t + 1} 回目。急すぎる ${new Set($at).size} か所から、土が低い方へ落ちた。` : "ほとんど動かなくなった。どこも崩れない角度に落ち着いた。", Bars("地形の高さ", h.map((v) => Math.round(v * 10) / 10), { c: [...new Set($at)] }), Plot("断面", { line: { i: [series(ground)], d: [series(h)] } }), { 土の合計: f(sum(h), 1) });
  }
  return h;
}

export const card: Card = {
  id: "thermal-erosion-talus",
  name: "熱による浸食(安息角)",
  category: "ゲーム",
  sub: "手続き型コンテンツ生成",
  cost: "1 回が O(マスの数)",
  summary: "となりとの高さの差が崩れない角度を超えたら土を落とし、砂山のような自然な坂にそろえる。",
  about: [
    "砂を盛ると、どんなに積んでも決まった角度より急にはならない。岩が暑さと寒さで割れて崩れ、ふもとにたまる様子も同じ。となりのマスと比べて余った分を落とすだけなので、水の計算よりずっと軽く、とがりすぎた地形を落ち着かせる仕上げによく使われる。",
  ],
  steps: [
    "となりとの高さの差を調べる",
    "決めた差より大きければ、余りの一部を低い方へ落とす",
    "動かなくなるまでくり返す",
  ],
  traits: [
    "計算量: 1 回でマスを 1 度ずつ見る",
    "性質: 土の合計は変わらない",
  ],
  legend: { i: "もとの地形", d: "いまの地形", c: "崩れた所" },
  input: () => [[1, 1, 2, 14, 15, 3, 2, 2, 9, 1, 1, 1], 3, 30],
  main: talus,
  check: (out: float[], ground: int[]) => near(sum(out), sum(ground), 1e-6) && out.every((v, i) => i === 0 || Math.abs(v - out[i - 1]) < 3.5),
};
