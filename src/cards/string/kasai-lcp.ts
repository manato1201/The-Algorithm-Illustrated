import { $, Table, eq, fill, str, type Card, type int } from "../kit.ts";

function kasai(s: str, sa: int[]): int[] {
  const n = s.length, rank = fill(n, 0), lcp = fill(n, 0);
  for (let i = 0; i < n; i++) rank[sa[i]] = i;
  let h = 0;
  const $done: number[] = [];
  for (let i = 0; i < n; i++) {
    if (rank[i] === 0) {
      h = 0;
      $done.push(0);
      $(`${i} 番からの接尾辞は先頭なので、比べる相手がない。`, Table("接尾辞と共通の長さ", sa.map((p, r) => [s.slice(p), $done.includes(r) ? lcp[r] : null]), { c: [[0, 0]] }, sa, ["接尾辞", "共通"]));
      continue;
    }
    const j = sa[rank[i] - 1];
    const $from = h;
    while (i + h < n && j + h < n && s[i + h] === s[j + h]) h++;
    lcp[rank[i]] = h;
    $done.push(rank[i]);
    $(`${i} 番からと ${j} 番からを、${$from} 文字目の後ろから比べて、共通は ${h} 文字。`, Table("接尾辞と共通の長さ", sa.map((p, r) => [s.slice(p), $done.includes(r) ? lcp[r] : null]), { c: [[rank[i], 0]], p: [[rank[i] - 1, 0]], d: [[rank[i], 1]] }, sa, ["接尾辞", "共通"]), { h: h });
    if (h > 0) h--;
  }
  return lcp;
}

export const card: Card = {
  id: "kasai-lcp",
  name: "笠井のアルゴリズム",
  category: "文字列",
  sub: "接尾辞構造",
  cost: "O(n)",
  summary: "接尾辞配列から、となりどうしの共通の長さ(LCP)を線形時間で求める。",
  about: [
    "となりどうしを毎回頭から比べると O(n²) かかる。もとの文字列で 1 つ右の接尾辞に移ると、共通の長さは 1 しか減らない。前の結果から 1 引いたところから比べ始めれば、全体で文字数の 2 倍ほどで済む。",
  ],
  steps: [
    "接尾辞ごとの順位を調べる",
    "もとの文字列の左から順に、1 つ前の順位の接尾辞と比べる",
    "共通の長さ h を記録し、次へ移るときに h を 1 減らす",
  ],
  traits: [
    "計算量: h は増えても合計 n、減るのも 1 ずつなので O(n)",
    "使いどころ: 最も長い繰り返し、違う部分文字列の数",
  ],
  legend: { c: "いまの接尾辞", p: "1 つ前の順位の接尾辞", d: "求めた長さ" },
  input: () => ["banana", [5, 3, 1, 0, 4, 2]],
  main: kasai,
  check: (out: int[]) => eq(out, [0, 1, 3, 0, 0, 2]),
};
