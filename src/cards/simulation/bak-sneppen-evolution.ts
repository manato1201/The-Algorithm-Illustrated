import { $, Bars, Plot, f, fill, nextRand, type Card, type int } from "../kit.ts";

function bakSneppen(n: int, steps: int, seed: int): int {
  const fit = fill(n, 0.0);
  let s = seed, strong = 0;
  for (let i = 0; i < n; i++) {
    s = nextRand(s);
    fit[i] = s / 2147483647;
  }
  const $gap = [0], $at: number[][] = [];
  for (let t = 1; t <= steps; t++) {
    let k = 0;
    for (let i = 1; i < n; i++) {
      if (fit[i] < fit[k]) k = i;
    }
    $gap.push(Math.max($gap.at(-1)!, fit[k]));
    $at.push([t, k]);
    const $see = t < 4 || t % 80 === 0, $old = fit[k];
    for (const i of [(k + n - 1) % n, k, (k + 1) % n]) {
      s = nextRand(s);
      fit[i] = s / 2147483647;
    }
    if ($see) $(`${t} 回目。いちばん弱い ${k} 番(${f($old)})と両どなりを、くじで作り直す。`, Bars("種の強さ(%)", fit.map((v) => Math.round(v * 100)), { c: k, p: [(k + n - 1) % n, (k + 1) % n] }), Plot("入れ替わった種(横は時間、縦は番号)", { pt: { i: $at.slice(-160) } }), { 境目: f($gap.at(-1)!) });
  }
  for (const v of fit) {
    if (v > 0.6) strong++;
  }
  return strong;
}

export const card: Card = {
  id: "bak-sneppen-evolution",
  name: "バク・スネッペンの進化モデル",
  category: "シミュレーション・群知能",
  sub: "セルオートマトン",
  cost: "1 歩が O(種の数)",
  summary: "いちばん弱い種と両どなりを、くじで作り直すことをくり返すと、静かな時期と大きな絶滅がひとりでに現れる。",
  about: [
    "生き物の歴史は、長い静かな時期と、短い大きな入れ替わりの連続だ。1993 年、バクとスネッペンは、隕石のような外の原因がなくても、弱い種が入れ替わり、それがとなりに響くだけで、大小さまざまな連鎖が起きることを示した。調整なしで境目の状態に落ち着く、代表的な例。",
  ],
  steps: [
    "種ごとに、環境への強さをくじで決める",
    "いちばん弱い種と両どなりを、新しいくじの値に替える",
    "くり返すと、ほとんどの種が約 0.67 より上に落ち着く",
  ],
  traits: [
    "現れるもの: 大きさのそろわない、入れ替わりの連鎖",
    "読み方: 弱い所は 1 つでも、影響はとなりへ伝わる",
  ],
  legend: { c: "いちばん弱い種", p: "作り直したとなり", d: "境目の値" },
  big: true,
  input: () => [30, 1600, 13],
  main: bakSneppen,
  check: (out: int) => out > 20,
};
