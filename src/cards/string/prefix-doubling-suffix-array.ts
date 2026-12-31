import { $, Cells, Table, code, eq, fill, range, sortBy, str, type Card, type int } from "../kit.ts";

function suffixArray(s: str): int[] {
  const n = s.length, sa = range(n);
  let rank: int[] = [];
  for (const c of s) rank.push(code(c));
  for (let k = 1; k < 2 * n; k *= 2) {
    // 前半と後半の順位を 1 つの数にまとめて比べる
    const key: int[] = [];
    for (let i = 0; i < n; i++) key.push(rank[i] * 1000 + (i + k < n ? rank[i + k] + 1 : 0));
    sortBy(sa, (i) => key[i]);
    const next = fill(n, 0);
    for (let i = 1; i < n; i++) next[sa[i]] = next[sa[i - 1]] + (key[sa[i]] === key[sa[i - 1]] ? 0 : 1);
    rank = next;
    $(`先頭 ${2 * k} 文字までの順に並んだ。`, Table("接尾辞の番号・先頭の文字・順位", [sa, sa.map((i) => s.slice(i, i + Math.min(2 * k, 4))), sa.map((i) => rank[i])], { d: sa.map((i, x) => (rank.filter((r) => r === rank[i]).length === 1 ? [2, x] : [-1, -1])), c: sa.map((i, x) => (rank.filter((r) => r === rank[i]).length > 1 ? [2, x] : [-1, -1])) }, ["番号", "先頭", "順位"]));
    if (rank[sa[n - 1]] === n - 1) break;
  }
  for (let $i = 0; $i < n; $i += 3) $(`${$i + 1} 番目に小さい接尾辞は ${s.slice(sa[$i])}。`, Cells("もとの文字列", [...s], { d: range(n).filter((x) => x >= sa[$i]) }));
  return sa;
}

export const card: Card = {
  id: "prefix-doubling-suffix-array",
  name: "倍々法による接尾辞配列",
  category: "文字列",
  sub: "接尾辞構造",
  cost: "O(n log² n)",
  summary: "先頭 1, 2, 4, 8 文字…と倍にしながら、接尾辞を並べ替える。",
  about: [
    "接尾辞をそのまま並べ替えると、長い文字列の比較が重い。先頭 k 文字の順位が分かっていれば、2k 文字の比較は「前半の順位」と「後半の順位」の 2 つの数を比べるだけでよい。1990 年の接尾辞配列の論文で使われた考え方。",
  ],
  steps: [
    "1 文字目の文字で順位を付ける",
    "(自分の順位, k 文字先の順位)の組で並べ替える",
    "k を倍にし、順位が全部違うものになったら終わり",
  ],
  traits: [
    "計算量: 並べ替えを log n 回。基数ソートなら全体で O(n log n)",
    "覚えること: 接尾辞そのものではなく、番号と順位だけ",
    "もっと速い方法: SA-IS 法なら O(n)",
  ],
  legend: { c: "同じ順位が残る", d: "順位が決まった" },
  input: () => ["abracadabra"],
  main: suffixArray,
  check: (out: int[], s: str) => eq(out, range(s.length).sort((a, b) => (s.slice(a) < s.slice(b) ? -1 : 1))),
};
