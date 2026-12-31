import { $, Cells, range, str, type Card } from "../kit.ts";

function longestPalindrome(s: str): str {
  let from = 0, best = 0;
  for (let center = 0; center < 2 * s.length - 1; center++) {
    let l = Math.floor(center / 2), r = l + (center % 2);
    const $c = [l, r];
    while (l >= 0 && r < s.length && s[l] === s[r]) {
      l--;
      r++;
    }
    const len = r - l - 1;
    if (len > best) {
      best = len;
      from = l + 1;
    }
    if (len > 0) $(`${$c[0] === $c[1] ? `${$c[0]} 番の文字` : `${$c[0]} 番と ${$c[1]} 番の間`}を中心に広げて、長さ ${len}。`, Cells("文字列", [...s], { c: $c, p: range(s.length).filter((i) => i > l && i < r && !$c.includes(i)) }), { 最長: s.slice(from, from + best) });
  }
  $(`最も長い回文は ${s.slice(from, from + best)}。`, Cells("文字列", [...s], { d: range(s.length).filter((i) => i >= from && i < from + best) }));
  return s.slice(from, from + best);
}

export const card: Card = {
  id: "palindrome-expand-center",
  name: "中心から広げる回文探し",
  category: "文字列",
  sub: "回文・圧縮その他",
  cost: "O(n²)",
  summary: "どこを真ん中にするかを決め、左右に広げて最も長い回文を探す。",
  about: [
    "回文は真ん中から左右対称なので、中心を決めれば広げるだけで調べられる。中心は文字の上か、文字の間のどちらかで、2n − 1 か所。もっと速いマナカー法は、この「広げる」作業の使い回しをしている。",
  ],
  steps: [
    "文字の上と、文字の間の、両方を中心として試す",
    "左右の文字が同じあいだ広げる",
    "いちばん長かったものを覚える",
  ],
  traits: [
    "計算量: O(n²)、覚えるのは 2 つの数だけ",
    "速くする: マナカー法なら O(n)",
  ],
  legend: { c: "中心", p: "広げた範囲", d: "いちばん長い回文" },
  input: () => ["abacabaxy"],
  main: longestPalindrome,
  check: (out: str) => out === "abacaba",
};
