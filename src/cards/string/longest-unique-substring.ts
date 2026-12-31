import { $, Cells, range, str, type Card, type int, type ch } from "../kit.ts";

function longestUnique(s: str): int {
  const last = new Map<ch, int>();
  let left = 0, best = 0;
  for (let i = 0; i < s.length; i++) {
    const seen = last.get(s[i]) ?? -1, dup = seen >= left;
    if (dup) left = seen + 1;
    last.set(s[i], i);
    best = Math.max(best, i - left + 1);
    $(dup ? `${s[i]} は窓の中の ${seen} 番にあった。左端を ${left} 番へ飛ばす。` : `${s[i]} は窓の中にない。窓を広げる。`, Cells("文字列", [...s], { d: range(s.length).filter((x) => x >= left && x < i), c: i, s: dup ? seen : -1 }), { 窓の長さ: i - left + 1, 最長: best });
  }
  return best;
}

export const card: Card = {
  id: "longest-unique-substring",
  name: "同じ文字のない最長の部分",
  category: "文字列",
  sub: "回文・圧縮その他",
  cost: "O(n)",
  summary: "同じ文字が 2 回出ない、最も長い部分文字列を求める。",
  about: [
    "部分文字列を全部調べると O(n²) 以上かかる。窓を右に広げ、同じ文字が入ったら、前に出た場所のすぐ後ろまで左端を飛ばす。窓の端はどちらも右にしか動かないので、1 回なぞるだけで済む。",
  ],
  steps: [
    "文字ごとに、最後に見た場所を覚える",
    "右端を 1 つ進める。窓の中に同じ文字があれば、左端をその次へ飛ばす",
    "窓の長さの最大を覚える",
  ],
  traits: [
    "計算量: O(n)",
    "窓の考え方: 「条件を満たす、いちばん長い窓」をいつも保つ",
  ],
  legend: { d: "いまの窓", c: "新しい文字", s: "窓から外れる同じ文字" },
  input: () => ["pwabwkeabw"],
  main: longestUnique,
  check: (out: int) => out === 5,
};
