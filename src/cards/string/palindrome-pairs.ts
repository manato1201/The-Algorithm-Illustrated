import { $, Cells, Table, eq, range, sortBy, str, type Card, type int } from "../kit.ts";

function palindromePairs(words: str[]): int[][] {
  const book = new Map<str, int>(), out: int[][] = [];
  for (let i = 0; i < words.length; i++) book.set(words[i], i);
  for (let i = 0; i < words.length; i++) {
    const w = words[i], n = w.length;
    for (let k = 0; k <= n; k++) {
      // side = 0: 前 [0, k) が回文 / 1: 後ろ [k, n) が回文
      for (let side = 0; side < 2; side++) {
        if (side === 0 && k === 0) continue;
        const lo = side === 0 ? 0 : k, hi = side === 0 ? k : n;
        let good = true;
        for (let q = 0; q < hi - lo; q++) {
          if (w[lo + q] !== w[hi - 1 - q]) good = false;
        }
        if (!good) continue;
        const from = side === 0 ? k : 0, to = side === 0 ? n : k;
        let turned = "";
        for (let q = to - 1; q >= from; q--) turned += w[q];
        const has = book.has(turned) && book.get(turned)! !== i;
        if (has) out.push(side === 0 ? [book.get(turned)!, i] : [i, book.get(turned)!]);
        const $m = { c: range(to - from).map((q) => from + q), p: range(hi - lo).map((q) => lo + q) };
        if (has || (i === 2 && k > 0 && k < n)) $(`「${w}」の${side === 0 ? "前" : "後ろ"} ${hi - lo} 文字は回文。残りの逆さま「${turned}」は${has ? `${book.get(turned)!} 番にある。「${side === 0 ? turned + w : w + turned}」は回文。` : "表にない。"}`, Cells("いまの語", [...w], $m), Table("語の表", words.map((v, q) => [q, v]), has ? { d: [[book.get(turned)!, 1]] } : {}), Table("見つかった組", out.length ? out.map(([a, b]) => [words[a], words[b]]) : [["", ""]], has ? { d: [[out.length - 1, 0], [out.length - 1, 1]] } : {}));
      }
    }
  }
  return out;
}

export const card: Card = {
  id: "palindrome-pairs",
  name: "つなぐと回文になる組",
  category: "文字列",
  sub: "回文・圧縮その他",
  cost: "O(語の数 × 長さ²)",
  summary: "2 つの語をつないで回文になる組を、「残りが回文なら、相手は逆さまの語」と考えて、表を引くだけで全部見つける。",
  about: [
    "全部の組をつないで調べると、語が 1 万個で 1 億回になる。つないで回文になるなら、長い方の語は「相手の逆さま」と「それだけで回文の部分」に分かれるはずだ。その切れ目を全部試して、逆さまの語があるかを表で引けば、語の数に比例する手間で済む。",
  ],
  steps: [
    "語を前と後ろに切る",
    "前が回文なら、後ろの逆さまを左に付けられる",
    "後ろが回文なら、前の逆さまを右に付けられる",
    "逆さまの語があるかを、表で調べる",
  ],
  traits: [
    "注意: 自分自身と組まないこと、同じ組を 2 度数えないこと",
  ],
  legend: { c: "調べる部分", p: "それだけで回文の部分", d: "見つかった組" },
  input: () => [["abcd", "dcba", "lls", "s", "sssll"]],
  main: palindromePairs,
  check: (out: int[][]) => eq(sortBy([...out], ([a, b]) => a * 10 + b), [[0, 1], [1, 0], [2, 4], [3, 2]]),
};
