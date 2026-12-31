import { $, Bars, Table, eq, range, type Card, type int, type CellMarks } from "../kit.ts";

function feedback(docs: int[][], query: int, top: int): int[] {
  const n = docs.length, m = docs[0].length, picked: int[] = [];
  const $w = ["車", "自動車", "修理", "電車", "駅"], $see = (mk: CellMarks) => Table("文書ごとに出てくる語", docs.map((r) => r.map((v) => (v ? "○" : ""))), mk, range(n).map((i) => `文書${i}`), $w);
  for (let i = 0; i < n && picked.length < top; i++) {
    if (docs[i][query] > 0) picked.push(i);
  }
  $(`「${$w[query]}」で検索すると、文書 ${picked.join("・")} が上位に来た。`, $see({ c: picked.map((i) => [i, query]) }));
  let word = -1, best = 0.0;
  const $lift: number[] = [];
  for (let w = 0; w < m; w++) {
    let inside = 0, all = 0;
    for (let i = 0; i < n; i++) {
      all += docs[i][w];
      if (picked.includes(i)) inside += docs[i][w];
    }
    const lift = w === query ? 0 : (inside * inside) / (all * top);
    $lift.push(Math.round(lift * 100));
    if (lift > best) {
      best = lift;
      word = w;
    }
    $(w === query ? `「${$w[w]}」は検索語なので飛ばす。` : `「${$w[w]}」は上位 ${top} 件中 ${inside} 件、全体で ${all} 件。`, $see({ c: picked.map((i) => [i, w]) }), Bars("上位でのよく出る度合い(%)", $lift, { c: w }));
  }
  const score: int[] = [];
  for (let i = 0; i < n; i++) score.push(docs[i][query] + docs[i][word]);
  $(`「${$w[word]}」を足して検索し直す。その語しか出てこない文書も見つかる。`, $see({ s: range(n).filter((i) => docs[i][word]).map((i) => [i, word]), d: range(n).filter((i) => docs[i][query]).map((i) => [i, query]) }), Bars("新しい点数", score, { d: range(n).filter((i) => score[i] && !docs[i][query]) }));
  return score;
}

export const card: Card = {
  id: "query-expansion-prf",
  name: "擬似適合性フィードバック",
  category: "情報検索・ランキング",
  sub: "スコアリング",
  cost: "O(上位の文書の語数)",
  summary: "最初の検索の上位を「たぶん正しい」と決めつけ、そこによく出る語を検索語に足す。",
  about: [
    "人は短い言葉で検索するので、別の言い方で書かれた文書を取りこぼす。利用者に正しい文書を選んでもらえばよいが、面倒でやってくれない。上位の数件は正しいことが多いので、勝手に使ってしまう。",
  ],
  steps: [
    "1 回目の検索をする",
    "上位の文書で、全体に比べてよく出る語を選ぶ",
    "それを検索語に足して、2 回目の検索をする",
  ],
  traits: [
    "長所: 利用者に何も頼まない",
    "危険: 上位が間違っていると、どんどん外れる(クエリドリフト)",
  ],
  legend: { c: "上位の文書", s: "足した語", d: "新しく見つかった文書" },
  input: () => [[[1, 1, 0, 0, 1], [1, 1, 1, 0, 0], [0, 1, 1, 0, 0], [0, 0, 0, 1, 1], [0, 0, 1, 0, 0]], 0, 2],
  main: feedback,
  check: (out: int[], docs: int[][]) => eq(out, [1, 2, 2, 1, 1].map((_, i) => docs[i][0] + docs[i][1])),
};
