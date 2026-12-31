import { $, Cells, INF, f, fill, near, range, str, type Card, type float } from "../kit.ts";

function proximity(doc: str[], words: str[]): float {
  let best = INF, left = 0, have = 0;
  const count = fill(words.length, 0);
  let $at: number[] = [];
  for (let r = 0; r < doc.length; r++) {
    if (!words.includes(doc[r])) continue;
    const w = words.indexOf(doc[r]);
    if (count[w] === 0) have++;
    count[w]++;
    while (have === words.length) {
      if (r - left + 1 < best) $at = range(r - left + 1).map((i) => left + i);
      best = Math.min(best, r - left + 1);
      $(`${left}〜${r} 番の窓に、全部の語がある。長さは ${r - left + 1}。`, Cells("文書の単語", doc, { c: range(doc.length).filter((i) => i >= left && i <= r && !$at.includes(i)), d: $at }), { いちばん短い窓: best });
      if (words.includes(doc[left])) {
        const k = words.indexOf(doc[left]);
        count[k]--;
        if (count[k] === 0) have--;
      }
      left++;
    }
    if (best === INF) $(`${doc[r]} を見つけた。まだ全部はそろわない。`, Cells("文書の単語", doc, { c: r }));
  }
  $(`いちばん短い窓は ${best} 語。得点は 1/${best}。`, Cells("文書の単語", doc, { d: $at }), { 得点: f(1 / best, 2) });
  return 1 / best;
}

export const card: Card = {
  id: "proximity-scoring",
  name: "近さの得点",
  category: "情報検索・ランキング",
  sub: "スコアリング",
  cost: "O(出てくる回数)",
  summary: "検索語が文書の中で近くに並んでいるほど、高い点を付ける。",
  about: [
    "「東京」と「ラーメン」が別々の段落に 1 回ずつ出る文書より、すぐ隣に並ぶ文書の方が、探しているものに近いはず。単語の出た回数だけでは区別できない。全部の語を含む最も短い窓を見つけ、その長さで点を決める。",
  ],
  steps: [
    "それぞれの検索語が出る場所を集める",
    "全部の語を含む、いちばん短い窓を探す",
    "窓が短いほど、高い点を付ける",
  ],
  traits: [
    "計算量: 語の出る場所を 1 回なめるだけ",
    "組み合わせ: BM25 の点に足して使う",
  ],
  legend: { c: "調べている窓", d: "いちばん短い窓" },
  input: () => [["東京", "の", "安い", "店", "で", "ラーメン", "を", "食べる", "東京", "ラーメン", "の", "歴史"], ["東京", "ラーメン"]],
  main: proximity,
  check: (out: float) => near(out, 1 / 2),
};
