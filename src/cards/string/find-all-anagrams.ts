import { $, Cells, code, eq, fill, range, str, type Card, type int } from "../kit.ts";

function anagrams(s: str, word: str): int[] {
  const diff = fill(26, 0), out: int[] = [];
  let wrong = 0;
  for (const c of word) {
    if (diff[code(c) - 97] === 0) wrong++;
    diff[code(c) - 97]--;
  }
  for (let i = 0; i < s.length; i++) {
    const add = code(s[i]) - 97;
    if (diff[add] === 0) wrong++;
    diff[add]++;
    if (diff[add] === 0) wrong--;
    if (i >= word.length) {
      const drop = code(s[i - word.length]) - 97;
      if (diff[drop] === 0) wrong++;
      diff[drop]--;
      if (diff[drop] === 0) wrong--;
    }
    const at = i - word.length + 1;
    if (wrong === 0) out.push(at);
    $(`「${s[i]}」が入${i >= word.length ? `り、「${s[i - word.length]}」が出る` : "る"}。合っていない文字は ${wrong} 種類。${wrong === 0 ? `場所 ${at} は「${word}」の並べ替え。` : ""}`, Cells("文", [...s], wrong === 0 ? { d: range(word.length).map((k) => at + k) } : { c: i, p: range(word.length - 1).map((k) => i - 1 - k), s: i >= word.length ? i - word.length : -1 }), Cells("個数の差(窓 − 語)", diff.slice(0, 5).map((v, k) => `${"abcde"[k]}:${v}`), { s: range(5).filter((k) => diff[k] !== 0) }), { 見つかった場所: out.join(", ") || "なし" });
  }
  return out;
}

export const card: Card = {
  id: "find-all-anagrams",
  name: "並べ替えの出てくる場所を全部探す",
  category: "文字列",
  sub: "パターンマッチング",
  cost: "O(文字数)",
  summary: "長い文の中から、ある語の文字を並べ替えた物が出てくる場所を、文字の個数の差を 1 つずつ直しながら全部見つける。",
  about: [
    "場所ごとに文字を数え直すと、語の長さだけ余分にかかる。窓を 1 文字ずらしたとき、変わるのは「入る文字」と「出る文字」の 2 つだけ。個数の合っていない文字の種類を覚えておけば、それが 0 になった所が答えだと、すぐに分かる。",
  ],
  steps: [
    "語の文字の個数を数える",
    "窓の右端の文字を足し、左端から出た文字を引く",
    "合っていない種類の数を直す",
    "0 なら、その場所は並べ替え",
  ],
  traits: [
    "仲間: 語を含む最短の範囲を探す問題も、同じ数え方で解ける",
  ],
  legend: { c: "入った文字", s: "出た文字", p: "いまの窓", d: "見つかった場所" },
  input: () => ["cbaebabacd", "abc"],
  main: anagrams,
  check: (out: int[]) => eq(out, [0, 6]),
};
