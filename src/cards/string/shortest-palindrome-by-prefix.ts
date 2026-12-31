import { $, Cells, fill, range, str, type Card } from "../kit.ts";

function shortestPalindrome(s: str): str {
  let turned = "";
  for (let i = s.length - 1; i >= 0; i--) turned += s[i];
  const t = s + "#" + turned, n = t.length, fail = fill(n, 0);
  for (let i = 1; i < n; i++) {
    let k = fail[i - 1];
    while (k > 0 && t[k] !== t[i]) k = fail[k - 1];
    if (t[k] === t[i]) k++;
    fail[i] = k;
    if (i < 4 || i > s.length) $(i === s.length ? "区切りの記号は、どの文字とも合わない。" : `「${t[i]}」まで見て、先頭の ${k} 文字と、ここで終わる ${k} 文字が同じ。`, Cells("文 + 区切り + 逆さの文", [...t], { c: i, p: range(k).filter((q) => q !== i) }), Cells("失敗の表", fail.map((v, q) => (q <= i ? v : "")), { c: i }), Cells("回文にした文", fill(s.length, "")));
  }
  const keep = fail[n - 1];
  let out = "";
  for (let i = s.length - 1; i >= keep; i--) out += s[i];
  out += s;
  $(`最後の値は ${keep}。先頭の「${s.slice(0, keep)}」は回文なので、残りの「${s.slice(keep)}」を逆さにして前に付ける。`, Cells("文 + 区切り + 逆さの文", [...t], { d: range(keep) }), Cells("失敗の表", fail, { d: n - 1 }), Cells("回文にした文", [...out], { d: range(out.length) }));
  return out;
}

export const card: Card = {
  id: "shortest-palindrome-by-prefix",
  name: "前に足して回文にする",
  category: "文字列",
  sub: "回文・圧縮その他",
  cost: "O(文字数)",
  summary: "文の前に、できるだけ少ない文字を足して回文にする。「先頭からの最長の回文」を、KMP 法の表で一気に求める。",
  about: [
    "先頭から始まる最長の回文が分かれば、残りを逆さにして前に付けるだけでよい。だが 1 つずつ調べると 2 乗の手間がかかる。「元の文 + 区切り + 逆さの文」を作って KMP 法の失敗の表を求めると、最後の値が、そのまま最長の回文の長さになる。1 つの道具の、思いがけない使い方。",
  ],
  steps: [
    "文と、逆さの文を、区切りの記号でつなぐ",
    "KMP 法の失敗の表を作る",
    "最後の値 = 先頭からの最長の回文の長さ",
    "残りを逆さにして前に付ける",
  ],
  traits: [
    "区切りが要る理由: 元の文より長く一致してしまうのを防ぐ",
  ],
  legend: { c: "いま比べた文字", p: "一致している頭", d: "答え" },
  input: () => ["abacbd"],
  main: shortestPalindrome,
  check: (out: str) => out === "dbcabacbd",
};
