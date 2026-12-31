import { $, Cells, Table, range, str, type Card, type int } from "../kit.ts";

function pieceTable(original: str, at: int[], words: str[]): str {
  let added = "";
  let piece: int[][] = [[0, 0, original.length]];
  const $see = (s: number[]) => Table("断片の表", piece.map((p) => [p[0] ? "追加" : "もと", p[1], p[2], (p[0] ? added : original).slice(p[1], p[1] + p[2])]), { s: s.flatMap((r) => [[r, 0], [r, 1], [r, 2], [r, 3]]) }, undefined, ["どちらの文", "何番目から", "文字数", "中身"]);
  $("初めは、もとの文全体で 1 つの断片。", Cells("もとの文", [...original]), Cells("追加した文字", [...added]), $see([]));
  for (let k = 0; k < at.length; k++) {
    const next: int[][] = [];
    let pos = 0;
    let $hit = 0;
    for (const p of piece) {
      const cut = at[k] - pos;
      if (cut >= 0 && cut < p[2]) {
        if (cut > 0) next.push([p[0], p[1], cut]);
        $hit = next.length;
        next.push([1, added.length, words[k].length]);
        next.push([p[0], p[1] + cut, p[2] - cut]);
      } else {
        next.push(p);
      }
      pos += p[2];
    }
    $(`${at[k]} 番目に「${words[k]}」を入れる。その場所を含む断片を 2 つに切る。`, Cells("追加した文字", [...added]));
    added += words[k];
    piece = next;
    $("間に、追加した文字を指す断片をはさんだ。", Cells("追加した文字", [...added], { s: range(added.length).filter((i) => i >= added.length - words[k].length) }), $see([$hit]));
  }
  let out = "";
  for (const p of piece) out += p[0] === 1 ? added.slice(p[1], p[1] + p[2]) : original.slice(p[1], p[1] + p[2]);
  $(`断片を順に読むと「${out}」。もとの文は変わっていない。`, Cells("できた文", [...out], { d: range(out.length) }));
  return out;
}

export const card: Card = {
  id: "piece-table",
  name: "ピーステーブル",
  category: "データ構造",
  sub: "木構造",
  cost: "挿入 O(断片の数)",
  summary: "もとの文と、足した文を別々に持ち、「どこから何文字」の表だけを書きかえて編集する。",
  about: [
    "もとの文書を 1 文字も書きかえない編集の方法。足した文字は別の場所にためるだけで、文の並びは断片の表が持つ。表を戻せば取り消しになるので、「元に戻す」がとても簡単。古くは Bravo、いまは VS Code の編集部分に使われる。",
  ],
  steps: [
    "もとの文は読むだけ、足す文字は追加用の場所の最後に書く",
    "文書は「どちらの文の・何番目から・何文字」の断片の並び",
    "途中に入れるときは、断片を 2 つに切って間にはさむ",
  ],
  traits: [
    "計算量: 断片を探す分だけ。木で持てば O(log n)",
    "長所: 取り消しが簡単、大きなファイルもすぐ開ける",
  ],
  legend: { c: "切られた断片", s: "はさんだ断片" },
  input: () => ["the fox runs", [4, 9], ["red ", "x"]],
  main: pieceTable,
  check: (out: str, original: str, at: int[], words: str[]) => out === (() => { let s = original; at.forEach((p, i) => { s = s.slice(0, p) + words[i] + s.slice(p); }); return s; })(),
};
