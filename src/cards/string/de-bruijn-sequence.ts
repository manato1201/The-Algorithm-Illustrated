import { $, Cells, Table, fill, range, type Card, type int } from "../kit.ts";

function deBruijn(n: int): int[] {
  const seen = fill(1 << n, 0), out: int[] = [];
  for (let i = 0; i < n; i++) out.push(0);
  seen[0] = 1;
  let v = 0;
  while (true) {
    const base = (v << 1) & ((1 << n) - 1);
    let bit = 1;
    if (seen[base | 1] === 1) bit = 0;
    if (seen[base | bit] === 1) break;
    v = base | bit;
    seen[v] = 1;
    out.push(bit);
    $(bit === 1 ? `1 を付けると「${v.toString(2).padStart(n, "0")}」。まだ出ていない。` : `1 を付けた並びは、もう出ている。0 を付けて「${v.toString(2).padStart(n, "0")}」。`, Cells("列", out, { c: out.length - 1, p: range(n - 1).map((k) => out.length - 2 - k) }), Table("出た並び", range(4).map((r) => range(4).map((c) => (seen[r * 4 + c] ? (r * 4 + c).toString(2).padStart(n, "0") : ""))), { d: range(16).filter((q) => seen[q] && q !== v).map((q) => [q >> 2, q & 3]), c: [[v >> 2, v & 3]] }));
  }
  // 輪にするので、重なる後ろの n − 1 個を外す
  for (let i = 0; i < n - 1; i++) out.pop();
  $(`${1 << n} 個で、全部の並びが 1 回ずつ現れる輪になった。`, Cells("列", out, { d: range(out.length) }), Table("出た並び", range(4).map((r) => range(4).map((c) => (r * 4 + c).toString(2).padStart(n, "0"))), { d: range(16).map((q) => [q >> 2, q & 3]) }));
  return out;
}

export const card: Card = {
  id: "de-bruijn-sequence",
  name: "ド・ブラウン列",
  category: "文字列",
  sub: "回文・圧縮その他",
  cost: "O(種類^長さ)",
  summary: "長さ n の 0 と 1 の並びが、どれもちょうど 1 回ずつ現れる最短の輪を、まだ出ていない並びになる方を選んで作る。",
  about: [
    "4 桁の暗証番号の錠を、区切りなしに押し続けて全部試すには、何回押せばよいか。古くはインドの詩のリズムの覚え方にも現れ、1946 年にド・ブラウンが個数を数えた。必ず作れる理由は、並びを矢印とみなした図に、全部の矢印を 1 回ずつ通る道があるからだ。",
  ],
  steps: [
    "0 を n 個並べて始める",
    "次に 1 を付けて、まだ出ていない並びになるなら 1 を付ける",
    "そうでなければ 0 を付ける",
    "全部の並びが出たら終わり",
  ],
  traits: [
    "長さ: 2 の n 乗。1 つずつ区切って書くより、n 倍短い",
    "使い道: 位置を読み取る模様、カードの手品、遺伝子の組み立て",
  ],
  legend: { c: "いま付けた数", p: "新しくできた並び", d: "もう出た並び" },
  input: () => [4],
  main: deBruijn,
  check: (out: int[]) => out.length === 16 && new Set(range(16).map((i) => range(4).map((k) => out[(i + k) % 16]).join(""))).size === 16,
};
