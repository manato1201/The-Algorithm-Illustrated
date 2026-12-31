import { $, Table, range, sortAsc, str, type Card, type int } from "../kit.ts";

function countDistinct(s: str): int {
  const n = s.length, suffix: str[] = [];
  for (let i = 0; i < n; i++) suffix.push(s.slice(i));
  sortAsc(suffix);
  let total = 0;
  const $see = (r: number, h: number) => Table("接尾辞(辞書順)", suffix.map((w) => range(n).map((c) => w[c] ?? null)), { p: range(h).map((c) => [r, c]), c: range(suffix[r]?.length ?? 0).filter((c) => c >= h).map((c) => [r, c]) });
  $("接尾辞を辞書順に並べた。", $see(-1, 0), { 合計: 0 });
  for (let i = 0; i < n; i++) {
    let common = 0;
    if (i > 0) {
      while (common < suffix[i - 1].length && common < suffix[i].length && suffix[i - 1][common] === suffix[i][common]) common++;
    }
    total += suffix[i].length - common;
    $(`${suffix[i]} は長さ ${suffix[i].length}、前と共通が ${common}。新しいのは ${suffix[i].length - common} 種類。`, $see(i, common), { 合計: total });
  }
  return total;
}

export const card: Card = {
  id: "distinct-substrings-count",
  name: "違う部分文字列の数",
  category: "文字列",
  sub: "接尾辞構造",
  cost: "O(n log n)",
  summary: "文字列に含まれる、違う部分文字列が全部で何種類あるかを数える。",
  about: [
    "部分文字列を全部集めると n² 個ほどになる。接尾辞を辞書順に並べると、同じ部分文字列はとなり合う接尾辞の「共通の先頭」としてだけ重なる。だから、全部の数から共通の長さの合計を引けばよい。",
  ],
  steps: [
    "接尾辞を辞書順に並べる",
    "それぞれの接尾辞は、長さの数だけ部分文字列を増やす",
    "1 つ前の接尾辞と共通の先頭の分は、もう数えたので引く",
  ],
  traits: [
    "計算量: 接尾辞配列と LCP 配列があれば O(n)",
    "別の方法: 接尾辞オートマトンの状態の長さの差を足す",
  ],
  legend: { c: "新しく増えた部分", p: "前と共通の部分" },
  input: () => ["banana"],
  main: countDistinct,
  check: (out: int, s: str) => out === new Set(range(6).flatMap((i) => range(6 - i).map((k) => s.slice(i, i + k + 1)))).size,
};
