import { $, Bars, f, fill, nextRand, range, type Card, type int, type float } from "../kit.ts";

function hoeffding(delta: float, seed: int, limit: int): int {
  // 特徴 0・1・2 が答えと合う割合は、74%・60%・50%
  const rate = [74, 60, 50], hit = fill(3, 0);
  let s = seed, n = 0, stop = -1;
  while (n < limit && stop < 0) {
    n++;
    for (let k = 0; k < 3; k++) {
      s = nextRand(nextRand(s));
      if (s % 100 < rate[k]) hit[k]++;
    }
    const top = Math.max(hit[0], Math.max(hit[1], hit[2])), second = hit[0] + hit[1] + hit[2] - top - Math.min(hit[0], Math.min(hit[1], hit[2]));
    const gap = (top - second) / n, eps = Math.sqrt(Math.log(1 / delta) / (2 * n));
    if (gap > eps && n >= 20) stop = n;
    const $a = hit.indexOf(top), $b = range(3).find((k) => k !== $a && hit[k] === second) ?? 0;
    if (n <= 3 || n % 5 === 0 || stop > 0) $(stop > 0 ? `${n} 件目。差 ${f(gap)} が幅 ${f(eps)} を超えた。特徴 ${$a} で分けてよい。` : `${n} 件目。1 番と 2 番の差は ${f(gap)}、ずれの幅は ${f(eps)}。${n < 20 ? "まだ件数が少ない。" : "まだ決められない。"}`, Bars("当たった割合(%)", hit.map((v) => Math.round((100 * v) / n)), { d: $a, p: $b }), Bars("差と、ずれの幅(× 100)", [Math.round(gap * 100), Math.round(eps * 100)], { [stop > 0 ? "d" : "s"]: 0, c: 1 }), { 見た件数: n });
  }
  return stop;
}

export const card: Card = {
  id: "hoeffding-tree-split",
  name: "ヘフディング木(流れるデータの決定木)",
  category: "機械学習",
  sub: "教師あり学習",
  cost: "1 件につき O(特徴の数)",
  summary: "次々に流れてくるデータを覚えずに数だけ数え、「この分け方で間違いない」と言えるだけたまったら、枝を分ける。",
  about: [
    "決定木は、全部のデータを何度も見て分け方を選ぶ。終わりのない流れには使えない。2000 年、ドミンゴスとハルテンは、何件見れば平均の見積もりが十分に正しいかを示すヘフディングの不等式を使い、1 件を 1 回見るだけで、全部を見たときとほとんど同じ木が育つことを示した。",
  ],
  steps: [
    "特徴ごとに、当たりの数だけを数える",
    "1 番と 2 番の分け方の、良さの差を出す",
    "見積もりのずれの幅 ε = √(ln(1/δ) ÷ 2n) を出す",
    "差が ε より大きくなったら、1 番の特徴で分ける",
  ],
  traits: [
    "δ: 間違った分け方を選ぶ見込み。小さいほど慎重に待つ",
  ],
  legend: { d: "1 番の特徴", p: "2 番の特徴", c: "ずれの幅", s: "まだ足りない" },
  model: "良さとして「その特徴だけで当たる割合」を使う、簡単な形にしている。",
  big: true,
  input: () => [0.05, 9, 400],
  main: hoeffding,
  check: (out: int) => out > 20 && out < 400,
};
