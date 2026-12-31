import { $, Cells, Table, chars, range, sortAsc, str, text, type Card, type int } from "../kit.ts";

function groupAnagrams(words: str[]): int {
  const group = new Map<str, int>();
  const members: str[][] = [];
  $("語を順に見る。", Cells("語", words));
  for (const w of words) {
    const letters = chars(w);
    sortAsc(letters);
    const key = text(letters);
    if (!group.has(key)) {
      group.set(key, members.length);
      members.push([]);
    }
    const g = group.get(key)!;
    members[g].push(w);
    $(`${w} の見出しは ${key}。${g} 番の組に入る。`, Cells("語", words, { c: words.indexOf(w) }), Table("組", members.map((m) => range(4).map((i) => m[i] ?? null)), { s: [[g, members[g].length - 1]] }, [...group.keys()]));
  }
  return members.length;
}

export const card: Card = {
  id: "anagram-grouping",
  name: "アナグラムのまとめ分け",
  category: "文字列",
  sub: "回文・圧縮その他",
  cost: "O(語の数 × 長さ)",
  summary: "文字を並べ替えると同じになる語どうしを、1 つの組にまとめる。",
  about: [
    "語を 1 組ずつ比べると、語の数の 2 乗かかる。文字を並べ替えた形を「見出し」にすれば、同じ仲間は同じ見出しになり、辞書に入れるだけで集まる。仲間に共通する代表の形を作る、よく使われる考え方。",
  ],
  steps: [
    "語の文字を小さい順に並べ替えて、見出しにする",
    "見出しが同じ組に、その語を入れる",
    "全部入れ終わったときの組が答え",
  ],
  traits: [
    "計算量: 1 語の並べ替え × 語の数",
    "別の見出し: 文字ごとの数でもよい。長い語ではその方が速い",
  ],
  legend: { c: "いまの語", s: "入った組" },
  input: () => [["listen", "enlist", "google", "silent", "elgoog", "inlets", "banana"]],
  main: groupAnagrams,
  check: (out: int) => out === 3,
};
