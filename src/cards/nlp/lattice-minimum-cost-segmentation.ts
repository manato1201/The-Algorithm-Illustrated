import { $, Cells, INF, Table, chars, eq, fill, range, str, text, type Card, type int } from "../kit.ts";

function lattice(s: str, words: str[], cost: int[]): str[] {
  const a = chars(s), n = a.length, best = fill(n + 1, INF), pick = fill(n + 1, -1);
  best[0] = 0;
  for (let i = 0; i < n; i++) {
    if (best[i] >= INF) continue;
    for (let k = 0; k < words.length; k++) {
      const w = chars(words[k]);
      if (i + w.length > n || text(a.slice(i, i + w.length)) !== words[k]) continue;
      const c = best[i] + cost[k] + 1;
      if (c < best[i + w.length]) {
        best[i + w.length] = c;
        pick[i + w.length] = k;
        $(`${i} 文字目から「${words[k]}」と読むと、費用は ${c}。いちばん安い。`, Cells("文", a, { c: range(i, i + w.length) }), Cells("その文字数までの最小の費用", best.map((v) => (v >= INF ? "∞" : v)), { p: i, c: i + w.length }), Table("辞書", [words, cost], { c: [[0, k]] }, ["単語", "費用"]));
      }
    }
  }
  const out: str[] = [];
  let i = n;
  while (i > 0) {
    out.push(words[pick[i]]);
    i -= chars(words[pick[i]]).length;
    $(`最後から戻る。「${out.at(-1)}」を選んでいた。`, Cells("文", a, { d: range(i, n) }), Cells("選んだ単語(後ろから)", out, { d: out.length - 1 }));
  }
  out.reverse();
  return out;
}

export const card: Card = {
  id: "lattice-minimum-cost-segmentation",
  name: "ラティスの最小コスト分割",
  category: "自然言語処理",
  sub: "トークン化・前処理",
  cost: "O(候補の数)",
  summary: "単語の候補を全部つないだ道の中から、費用の合計が最も小さい分け方を選ぶ。",
  about: [
    "左から長い単語を取るだけでは、後で行き詰まっても戻れない。すべての候補を並べて「単語の費用」と「つながりの費用」の合計が最小の道を選べば、文全体で自然な分け方になる。MeCab など、日本語の形態素解析の中心にある考え方。図では、空白を取った英語の文で試す。",
  ],
  steps: [
    "文字の場所ごとに、辞書にある単語をすべて並べる",
    "左から、そこまでの最小の費用を求める",
    "最後から戻って、選んだ単語を取り出す",
  ],
  traits: [
    "計算量: 候補のつながりの数に比例(動的計画法)",
    "費用の決め方: 大量の文から学習する",
  ],
  legend: { c: "調べている単語", p: "そこまで来られる場所", d: "選んだ単語" },
  input: () => ["thetabledownthere", ["the", "theta", "table", "bled", "own", "down", "there", "here"], [1, 7, 4, 6, 4, 3, 2, 3]],
  main: lattice,
  check: (out: str[]) => eq(out, ["the", "table", "down", "there"]),
};
