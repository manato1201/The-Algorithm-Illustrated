import { $, Table, eq, fill, sortBy, type Card, type int } from "../kit.ts";

function buildIndex(terms: int[][], room: int): int[][] {
  const part: int[][][] = [], out: int[][] = [], $w = ["", "うみ", "そら", "もり", "やま"];
  for (let i = 0; i < terms.length; i += room) {
    const b: int[][] = [];
    for (let k = i; k < Math.min(i + room, terms.length); k++) b.push(terms[k]);
    sortBy(b, (t) => t[0] * 100 + t[1]);
    part.push(b);
    $(`${room} 組だけ読み、語の順に並べて書き出す。`, Table("書き出したまとまり(1 行 = 1 つ)", part.map((r) => r.map(([t, d]) => `${$w[t]}:${d}`)), { c: b.map((_, k) => [part.length - 1, k]) }), Table("できた索引", [["", ""]], {}, undefined, ["語", "文書"]));
  }
  const at = fill(part.length, 0);
  for (let n = 0; n < terms.length; n++) {
    let best = -1;
    for (let p = 0; p < part.length; p++) {
      if (at[p] === part[p].length) continue;
      if (best < 0 || part[p][at[p]][0] * 100 + part[p][at[p]][1] < part[best][at[best]][0] * 100 + part[best][at[best]][1]) best = p;
    }
    const t = part[best][at[best]][0], d = part[best][at[best]][1];
    const k = out.length - 1;
    if (k >= 0 && out[k][0] === t) out[k].push(d);
    else out.push([t, d]);
    $(`先頭どうしを比べ、いちばん前の「${$w[t]}:${d}」を取り出す。`, Table("書き出したまとまり(1 行 = 1 つ)", part.map((r) => r.map(([a, b]) => `${$w[a]}:${b}`)), { c: [[best, at[best]]], p: at.map((q, p) => [p, q]).filter(([p, q]) => p !== best && q < part[p].length) }), Table("できた索引", out.map((r) => [$w[r[0]], r.slice(1).join(" ")]), { d: [[out.length - 1, 0], [out.length - 1, 1]] }, undefined, ["語", "文書"]));
    at[best]++;
  }
  return out;
}

export const card: Card = {
  id: "blocked-sort-based-indexing",
  name: "ブロック整列による索引作り(BSBI)",
  category: "情報検索・ランキング",
  sub: "スコアリング",
  cost: "O(件数 log 件数)",
  summary: "メモリーに入る分だけ読んで並べ、いったん書き出し、最後に全部を先頭から混ぜ合わせて、大きな索引を作る。",
  about: [
    "何億もの文書の索引は、メモリーに入りきらない。1 件ずつディスクに書き足すと、針があちこちに動いて何年もかかる。そこで、入る分だけを並べて順に書き出し、最後に順番に読みながら合わせる。ディスクを「続けて読む・続けて書く」だけで済むのが肝心。",
  ],
  steps: [
    "(語, 文書) の組を、メモリーに入るだけ集める",
    "語の順に並べて、1 つのまとまりとして書き出す",
    "全部のまとまりの先頭を比べ、小さい順に取り出す",
    "同じ語が続いたら、文書の番号をつなげる",
  ],
  traits: [
    "改良: 語ごとに直接ためる方法(SPIMI)なら、並べ替えが減る",
    "仲間: 外部マージソートと同じ考え",
  ],
  legend: { c: "いま取り出した組", p: "それぞれの先頭", d: "できた索引" },
  input: () => [[[3, 0], [1, 0], [2, 1], [3, 1], [1, 2], [4, 2], [2, 3], [1, 3], [4, 3]], 3],
  main: buildIndex,
  check: (out: int[][]) => eq(out, [[1, 0, 2, 3], [2, 1, 3], [3, 0, 1], [4, 2, 3]]),
};
