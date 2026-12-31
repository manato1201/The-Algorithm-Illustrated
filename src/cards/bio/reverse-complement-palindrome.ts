import { $, Cells, Table, chars, eq, range, str, type Card, type int, type ch } from "../kit.ts";

function dnaPalindromes(s: str, least: int): int[][] {
  const a = chars(s), out: int[][] = [];
  const pair = new Map<ch, ch>();
  pair.set('A', 'T');
  pair.set('T', 'A');
  pair.set('G', 'C');
  pair.set('C', 'G');
  const $o = a.map((c) => ({ A: "T", T: "A", G: "C", C: "G" })[c]!);
  for (let mid = 1; mid < a.length; mid++) {
    let l = mid - 1, r = mid;
    while (l >= 0 && r < a.length && pair.get(a[l])! === a[r]) {
      l--;
      r++;
    }
    const len = r - l - 1;
    if (len >= least) out.push([l + 1, len]);
    $(len >= least ? `${l + 1} 番から ${len} 文字は、逆に読んで入れ替えても同じ。目印になる。` : len ? `${len} 文字だけ組になった。短いので目印ではない。` : `「${a[mid - 1]}」と「${a[mid]}」は組にならない。`, Table("DNA(下は組になる鎖)", [a, $o], { [len >= least ? "d" : "p"]: range(l + 1, r).flatMap((k) => [[0, k], [1, k]]), c: len ? [] : [[0, mid - 1], [0, mid]] }), Cells("見つけた場所", out.map((p) => `${p[0]} から ${p[1]}`)));
  }
  return out;
}

export const card: Card = {
  id: "reverse-complement-palindrome",
  name: "回文配列の検出",
  category: "バイオインフォマティクス",
  sub: "配列アラインメント",
  cost: "O(n × 長さ)",
  summary: "逆から読んで A↔T、G↔C と入れ替えても同じになる場所を探す。はさみの酵素が切る目印になる。",
  about: [
    "DNA は 2 本の鎖が逆向きに組み合っている。逆向きに読んだもう片方の鎖が同じ並びになる所は、2 つ 1 組の形をした酵素がちょうどつかまる場所になる。細菌がウイルスの DNA を切るために持つ酵素の多くが、こうした場所を切り、遺伝子工学の道具になった。",
  ],
  steps: [
    "中心の場所を 1 つ選ぶ",
    "左右の文字が A と T、G と C の組になる間、両側へ広げる",
    "決めた長さ以上なら、目印として記録する",
  ],
  traits: [
    "計算量: 場所の数 × 広げた長さ",
    "例: EcoRI という酵素は GAATTC を切る",
  ],
  legend: { c: "比べている 2 文字", p: "組になった所", d: "見つけた回文" },
  input: () => ["CGAATTCAGGCC", 4],
  main: dnaPalindromes,
  check: (out: int[][]) => eq(out, [[1, 6], [8, 4]]),
};
