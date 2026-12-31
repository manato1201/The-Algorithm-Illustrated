import { $, Bars, Table, f, range, type Card, type int, type float, type CellMarks } from "../kit.ts";

function predict(rate: int[][], me: int, item: int): float {
  let top = 0.0, base = 0.0;
  const $s: (number | string)[] = rate.map(() => ""), $see = (m: CellMarks) => Table("点数(空はまだ見ていない)", rate.map((r) => r.map((v) => (v < 0 ? null : v))), m, rate.map((_, i) => (i === me ? "自分" : `${i}さん`)), range(rate[0].length).map((i) => `品${i}`));
  $(`自分は品物 ${item} をまだ見ていない。好みの似た人から予想する。`, $see({ c: range(rate[0].length).map((i) => [me, i]) }));
  for (let u = 0; u < rate.length; u++) {
    if (u === me) continue;
    let dot = 0, a = 0, b = 0;
    for (let i = 0; i < rate[0].length; i++) {
      if (rate[me][i] < 0 || rate[u][i] < 0) continue;
      dot += (rate[me][i] - 3) * (rate[u][i] - 3);
      a += (rate[me][i] - 3) * (rate[me][i] - 3);
      b += (rate[u][i] - 3) * (rate[u][i] - 3);
    }
    const like = dot / Math.sqrt(a * b);
    $s[u] = f(like);
    $(`${u} さんとの似ている度合いは ${f(like)}。${like > 0 ? "点数を重みつきで足す。" : "好みが反対なので使わない。"}`, $see({ c: range(rate[0].length).map((i) => [me, i]), p: range(rate[0].length).map((i) => [u, i]) }), Bars("似ている度合い(×100)", $s.map((v) => Math.round(Number(v) * 100)), { p: u }));
    if (like <= 0) continue;
    top += like * rate[u][item];
    base += like;
  }
  $(`重みつきの平均は ${f(top / base)}。すすめてよさそう。`, Table("点数(空はまだ見ていない)", rate.map((r, y) => r.map((v, x) => (y === me && x === item ? f(top / base, 1) : v))), { d: [[me, item]] }, rate.map((_, i) => (i === me ? "自分" : `${i}さん`)), range(rate[0].length).map((i) => `品${i}`)));
  return top / base;
}

export const card: Card = {
  id: "collaborative-filtering",
  name: "協調フィルタリング",
  category: "機械学習",
  sub: "教師なし学習",
  cost: "O(人数 × 品物)",
  summary: "好みの似ている人の点数から、まだ見ていない品物の点数を予想する。",
  about: [
    "品物の中身を調べなくても、「自分と好みの似た人が気に入ったもの」はたぶん自分も気に入る。1990 年代にニュースの記事の推薦で始まり、通販や動画のおすすめの出発点になった。",
  ],
  steps: [
    "自分とほかの人の、両方が付けた点数から似ている度合いを求める",
    "似ている度合いを重みにして、その品物の点数の平均を取る",
    "予想の高いものをすすめる",
  ],
  traits: [
    "弱点: 新しい人や品物には使えない(コールドスタート)",
    "発展: 行列分解で、好みの成分を取り出す",
  ],
  legend: { c: "自分の行", p: "似ている度合い", d: "予想した点数" },
  input: () => [[[5, 4, 1, -1], [4, 5, 2, 4], [1, 2, 5, 1], [5, 5, 1, 5]], 0, 3],
  main: predict,
  check: (out: float) => out > 3.5 && out < 5,
};
