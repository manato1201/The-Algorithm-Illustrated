import { $, Table, eq, range, sorted, str, type Card, type int, type bool } from "../kit.ts";

function lowerBound(s: str, sa: int[], word: str, after: bool): int {
  let lo = 0, hi = sa.length;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const head = s.slice(sa[mid], Math.min(s.length, sa[mid] + word.length));
    const right = after ? head <= word : head < word;
    $(`${after ? "終わり" : "始まり"}を探す。真ん中の接尾辞は ${head}… で始まる。${right ? "右" : "左"}を残す。`, Table("接尾辞(辞書順)", sa.map((p) => [p, s.slice(p)]), { c: [[mid, 1]], p: range(sa.length).filter((i) => i >= lo && i < hi && i !== mid).map((i) => [i, 1]) }), { 探すもの: after ? "終わり" : "始まり" });
    if (right) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}
function search(s: str, sa: int[], word: str): int[] {
  const from = lowerBound(s, sa, word, false), to = lowerBound(s, sa, word, true);
  $(`${word} で始まる接尾辞は ${to - from} 個。`, Table("接尾辞(辞書順)", sa.map((p) => [p, s.slice(p)]), { d: range(to - from).flatMap((i) => [[from + i, 0], [from + i, 1]]) }));
  return sa.slice(from, to);
}

export const card: Card = {
  id: "suffix-array-search",
  name: "接尾辞配列での検索",
  category: "文字列",
  sub: "接尾辞構造",
  cost: "O(m log n)",
  summary: "接尾辞配列の上を二分探索して、語の現れる場所をまとめて見つける。",
  about: [
    "語が本文のどこかにあれば、その語で始まる接尾辞が必ずある。接尾辞は辞書順に並んでいるので、同じ語で始まるものは 1 か所に固まる。始まりと終わりを二分探索すれば、何回現れるかも一度に分かる。",
  ],
  steps: [
    "真ん中の接尾辞の先頭と、語を比べる",
    "語より小さければ右へ、そうでなければ左へ絞る",
    "「語より大きくなる場所」も同じように探し、間が答え",
  ],
  traits: [
    "計算量: 語の長さ m × log n",
    "準備: 接尾辞配列を 1 回作れば、何度でも引ける",
    "LCP 配列を使うと: O(m + log n) まで速くなる",
  ],
  legend: { c: "比べた接尾辞", d: "見つかった範囲", p: "残っている範囲" },
  input: () => ["abracadabra", [10, 7, 0, 3, 5, 8, 1, 4, 6, 9, 2], "abra"],
  main: search,
  check: (out: int[]) => eq(sorted(out), [0, 7]),
};
