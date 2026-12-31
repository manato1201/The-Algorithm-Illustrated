import { $, Cells, Heat, Table, chars, popcount, range, type Card, type int } from "../kit.ts";

function brief(patch: int[][][]): int {
  const pair = [[0, 5], [1, 10], [2, 15], [3, 8], [4, 9], [6, 12], [7, 13], [11, 14]];
  const code: int[] = [];
  for (let p = 0; p < patch.length; p++) {
    let c = 0;
    for (const q of pair) {
      const u = patch[p][Math.floor(q[0] / 4)][q[0] % 4], v = patch[p][Math.floor(q[1] / 4)][q[1] % 4];
      c = c * 2 + (u < v ? 1 : 0);
      if (p === 0) $(`${u} と ${v} を比べる。${u < v ? "1 つ目が暗いので 1" : "暗くないので 0"}。`, Heat("もとの点のまわり", patch[p], { c: q.map((k) => [Math.floor(k / 4), k % 4]) }, 0, 10), Cells("0 と 1 の列", chars(c.toString(2).padStart(pair.indexOf(q) + 1, "0"))));
    }
    code.push(c);
  }
  let best = 1;
  const $g: int[] = [];
  for (let p = 1; p < patch.length; p++) {
    const gap = popcount(code[0] ^ code[p]);
    $g.push(gap);
    if (gap < popcount(code[0] ^ code[best])) best = p;
    $(`候補 ${p} とは ${gap} 桁違う。`, Heat("候補のまわり", patch[p], undefined, 0, 10), Table("0 と 1 の列", [code[0], code[p]].map((v) => chars(v.toString(2).padStart(8, "0"))), { c: range(8).filter((k) => ((code[0] ^ code[p]) >> (7 - k)) & 1).flatMap((k) => [[0, k], [1, k]]) }, ["もと", "候補"]), Cells("違う桁の数", $g, { c: p - 1 }));
  }
  $(`候補 ${best} がいちばん似ている。同じ場所とみなす。`, Heat("候補のまわり", patch[best], undefined, 0, 10), Cells("違う桁の数", $g, { d: best - 1 }));
  return best;
}

export const card: Card = {
  id: "brief-descriptor",
  name: "BRIEF 記述子",
  category: "コンピュータビジョン",
  sub: "エッジ・特徴検出",
  cost: "1 点が O(比べる組の数)",
  summary: "特徴点のまわりの 2 点の明るさを比べた結果だけを並べ、短い 0 と 1 の列で表す。",
  about: [
    "SIFT の特徴は 128 個の数の並びで、覚えるのも比べるのも重い。2010 年の BRIEF は、決めておいた組の 2 点について「どちらが明るいか」だけを記録する。256 ビットに収まり、比べるのは違う桁を数えるだけで済む。",
  ],
  steps: [
    "点のまわりで比べる 2 点の組を、先に決めておく",
    "1 つ目の方が暗ければ 1、そうでなければ 0 と並べる",
    "違う桁の数が少ない点どうしを、同じ場所とみなす",
  ],
  traits: [
    "速さ: 比較は排他的論理和と、1 の数え上げだけ",
    "弱点: 回転に弱い。それを直したのが ORB",
  ],
  legend: { c: "比べている 2 点", d: "いちばん似た候補" },
  input: () => [[[[3, 8, 2, 6], [7, 1, 9, 4], [5, 6, 3, 8], [2, 9, 4, 1]], [[6, 2, 7, 3], [1, 8, 2, 9], [9, 3, 6, 1], [4, 5, 8, 7]], [[4, 9, 3, 7], [8, 2, 9, 5], [6, 7, 4, 9], [3, 9, 5, 2]], [[5, 5, 1, 6], [7, 3, 9, 2], [1, 6, 8, 8], [2, 4, 4, 9]]]],
  main: brief,
  check: (out: int) => out === 2,
};
