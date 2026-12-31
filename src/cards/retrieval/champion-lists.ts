import { $, Bars, Table, fill, range, sortBy, type Card, type int } from "../kit.ts";

function champions(score: int[][], keep: int, k: int): int[] {
  const docs = score[0].length, pick = fill(docs, 0), list: int[][] = [];
  const $p: number[][] = [];
  for (let w = 0; w < score.length; w++) {
    const row = score[w], order = range(docs);
    sortBy(order, (d) => -row[d] * 100 + d);
    list.push(order.slice(0, keep));
    for (const d of order.slice(0, keep)) {
      pick[d] = 1;
      const $a = $p.push([w, d]);
    }
    $(`語 ${w} の代表は、点の高い ${list[w].map((d) => `文書 ${d}`).join("と")}。`, Table("語(行)と文書(列)の点", score, { p: $p.slice() }, score.map((_, i) => `語 ${i}`), range(docs).map(String)), Bars("合計の点", fill(docs, 0), {}));
  }
  const total = fill(docs, 0), found: int[] = [];
  for (let d = 0; d < docs; d++) {
    if (pick[d] === 0) continue;
    for (const row of score) total[d] += row[d];
    found.push(d);
    $(`候補の文書 ${d} だけに、全部の語の点を足す。${total[d]} 点。`, Table("語(行)と文書(列)の点", score, { c: score.map((_, w) => [w, d]), p: $p.filter(([, x]) => x !== d) }, score.map((_, i) => `語 ${i}`), range(docs).map(String)), Bars("合計の点", total, { c: d }));
  }
  sortBy(found, (d) => -total[d] * 100 + d);
  const out = found.slice(0, k);
  $(`${docs} 件のうち ${found.length} 件だけを計算して、上位は 文書 ${out.join("・")}。`, Table("語(行)と文書(列)の点", score, { p: $p.slice() }, score.map((_, i) => `語 ${i}`), range(docs).map(String)), Bars("合計の点", total, { d: out }));
  return out;
}

export const card: Card = {
  id: "champion-lists",
  name: "チャンピオンリスト(上位だけの索引)",
  category: "情報検索・ランキング",
  sub: "近似検索",
  cost: "語の数 × 残す件数",
  summary: "語ごとに、点の高い文書だけを短い表に前もって残しておき、検索のときはその中だけで順位を付ける。",
  about: [
    "よくある語は、何百万もの文書に出てくる。その全部に点を付けていては、返事が遅くなる。上位に入る文書は、どれかの語でとびぬけて点が高いことが多い。だから語ごとに「代表選手」だけを選んでおけば、少しの見落としと引き換えに、何百倍も速くなる。",
  ],
  steps: [
    "前もって、語ごとに点の高い r 件を残す",
    "検索の語の表を合わせて、候補にする",
    "候補だけに、全部の語の点を足す",
    "点の高い順に返す",
  ],
  traits: [
    "足りないとき: 候補が少なければ、元の長い表に戻る",
    "弱点: どの語でも中くらいの文書を見落とすことがある",
  ],
  legend: { p: "残した代表", c: "いま点を付ける文書", d: "上位" },
  input: () => [[[9, 1, 0, 6, 2, 8, 0, 1], [0, 7, 1, 5, 9, 2, 0, 1], [2, 1, 8, 6, 0, 1, 1, 7]], 2, 3],
  main: champions,
  check: (out: int[]) => out.length === 3 && !out.includes(6),
};
