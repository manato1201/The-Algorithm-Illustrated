import { $, Table, fill, range, str, type Card, type int } from "../kit.ts";

function period(s: str): int {
  const n = s.length, same = fill(n, 0);
  let k = 0;
  for (let i = 1; i < n; i++) {
    while (k > 0 && s[i] !== s[k]) k = same[k - 1];
    if (s[i] === s[k]) k++;
    same[i] = k;
    $(`${i} 番までの文字列は、先頭 ${k} 文字と末尾 ${k} 文字が同じ。`, Table("文字と一致の長さ", [[...s], same.map((v, x) => (x <= i ? v : null))], { c: [[0, i], [1, i]], p: range(k).map((x) => [0, x]) }));
  }
  const p = n - same[n - 1];
  $(`周期の候補は ${n} − ${same[n - 1]} = ${p}。${n} は ${p} で割り切れるので、${s.slice(0, p)} の繰り返し。`, Table("文字と一致の長さ", [[...s], same], { d: range(p).map((x) => [0, x]) }));
  return n % p === 0 ? p : n;
}

export const card: Card = {
  id: "string-period-detection",
  name: "文字列の周期",
  category: "文字列",
  sub: "回文・圧縮その他",
  cost: "O(n)",
  summary: "文字列が同じかたまりの繰り返しでできているか、最も短いかたまりを求める。",
  about: [
    "KMP 法の失敗関数は「先頭と末尾が何文字同じか」を表す。先頭と末尾が重なるほど長く同じなら、その差の長さで繰り返している。探索のための表が、そのまま繰り返しの検査に使える、うれしい副産物。",
  ],
  steps: [
    "失敗関数(先頭と末尾の一致の長さ)を作る",
    "周期の候補 p = 長さ − 最後の一致の長さ",
    "長さが p で割り切れれば、p 文字の繰り返し",
  ],
  traits: [
    "計算量: 失敗関数を作る O(n)",
    "割り切れないとき: 全体の繰り返しではないが、p ごとに同じ文字が並ぶ",
  ],
  legend: { c: "比べる文字", p: "先頭の一致", d: "繰り返しの 1 つ目" },
  input: () => ["abcabcabcabc"],
  main: period,
  check: (out: int) => out === 3,
};
