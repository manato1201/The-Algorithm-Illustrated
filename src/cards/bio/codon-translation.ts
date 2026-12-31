import { $, Cells, Table, chars, range, str, text, type Card, type ch } from "../kit.ts";

function translate(s: str): str {
  const list = "FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG";
  const base = chars("TCAG"), table = chars(list);
  const a = chars(s), out: ch[] = [];
  for (let i = 0; i + 3 <= a.length; i += 3) {
    let k = 0;
    for (let j = 0; j < 3; j++) k = k * 4 + base.indexOf(a[i + j]);
    const stop = table[k] === '*';
    if (!stop) out.push(table[k]);
    $(stop ? `${a.slice(i, i + 3).join("")} は終わりの印。ここで止まる。` : `${a.slice(i, i + 3).join("")} は 4 進数で ${k} 番。表を引くと ${table[k]}。`, Cells("DNA", a, { c: range(i, i + 3) }), Table("対応の表(上から 16 個ずつ)", range(4).map((r) => table.slice(r * 16, r * 16 + 16)), { p: [[Math.floor(k / 16), k % 16]] }, ["T", "C", "A", "G"]), Cells("アミノ酸", out, { d: stop ? range(out.length) : out.length - 1 }));
    if (stop) break;
  }
  return text(out);
}

export const card: Card = {
  id: "codon-translation",
  name: "コドンの翻訳",
  category: "バイオインフォマティクス",
  sub: "配列アラインメント",
  cost: "O(n)",
  summary: "DNA を 3 文字ずつ読み、対応する表を引いてアミノ酸の並びに変える。",
  about: [
    "4 種類の文字で 20 種類のアミノ酸を表すには、2 文字(16 通り)では足りず、3 文字(64 通り)がいる。1961 年、ニーレンバーグが「UUU はフェニルアラニン」と突き止めてから、数年で全部の対応が分かった。ほとんどすべての生き物が、同じ表を使っている。",
  ],
  steps: [
    "3 文字を 1 組として取り出す",
    "3 文字を 4 進数の番号に直し、64 個の表を引く",
    "終わりの印(*)が出たら止める",
  ],
  traits: [
    "計算量: 配列の長さに比例",
    "余りの意味: 64 通りで 20 種類なので、3 文字目の間違いは影響しないことが多い",
  ],
  legend: { c: "読んでいる 3 文字", d: "できたアミノ酸", p: "表を引いた所" },
  input: () => ["ATGTTTGGCAAATGCGATTAA"],
  main: translate,
  check: (out: str) => out === "MFGKCD",
};
