import { $, Table, range, sortAsc, str, type Card } from "../kit.ts";

function longestRepeat(s: str): str {
  const suffix: str[] = [];
  for (let i = 0; i < s.length; i++) suffix.push(s.slice(i));
  sortAsc(suffix);
  let best = "";
  let $at = -1;
  for (let i = 1; i < suffix.length; i++) {
    const a = suffix[i - 1], b = suffix[i];
    let k = 0;
    while (k < a.length && k < b.length && a[k] === b[k]) k++;
    if (k > best.length) {
      best = b.slice(0, k);
      $at = i;
    }
    $(`${a} と ${b} の共通は ${k} 文字。最長は ${best || "まだない"}。`, Table("接尾辞(辞書順)", suffix.map((w) => range(11).map((c) => w[c] ?? null)), { c: $at === i ? [] : range(k).flatMap((c) => [[i - 1, c], [i, c]]), d: $at < 0 ? [] : range(best.length).flatMap((c) => [[$at - 1, c], [$at, c]]) }));
  }
  return best;
}

export const card: Card = {
  id: "longest-repeated-substring",
  name: "最も長い繰り返し",
  category: "文字列",
  sub: "接尾辞構造",
  cost: "O(n log n)",
  summary: "文字列の中に 2 回以上現れる部分文字列のうち、最も長いものを見つける。",
  about: [
    "2 か所に現れる部分文字列は、2 つの接尾辞の共通の先頭になっている。辞書順に並べれば、共通の先頭が最も長い 2 つは必ずとなり合う。だから、となりどうしだけを比べればよい。文章の使い回しや、DNA の繰り返しの発見に使われる。",
  ],
  steps: [
    "接尾辞を辞書順に並べる",
    "となり合う 2 つの共通の先頭の長さを調べる",
    "いちばん長いものが答え",
  ],
  traits: [
    "計算量: 接尾辞配列と LCP 配列があれば O(n)",
    "重なってよい: banana の ana は、1 文字重なって 2 回現れる",
  ],
  legend: { c: "比べている共通部分", d: "いちばん長い共通部分" },
  input: () => ["mississippi"],
  main: longestRepeat,
  check: (out: str) => out === "issi",
};
