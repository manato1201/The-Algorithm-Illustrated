import { $, Table, eq, grid, range, str, type Card, type int } from "../kit.ts";

function match2d(body: str[], pat: str[]): int[][] {
  const h = body.length, w = body[0].length, m = pat[0].length, id = grid(h, w, -1);
  $("探す型を、行ごとに 0 番、1 番とする。", Table("本文", body.map((r) => [...r])), Table("型", pat.map((r) => [...r]), undefined, range(pat.length)));
  for (let r = 0; r < h; r++) {
    for (let c = 0; c <= w - m; c++) {
      for (let k = 0; k < pat.length; k++) {
        if (body[r].slice(c, c + m) === pat[k]) id[r][c] = k;
      }
    }
    $(`${r} 行目で、型の行と同じ場所に番号を付けた。`, Table("本文", body.map((x) => [...x]), { c: range(w).filter((c) => id[r][c] >= 0).flatMap((c) => range(m).map((k) => [r, c + k])) }), Table("型の行の番号", id.map((x) => x.map((v) => (v < 0 ? null : v))), { c: range(w).filter((c) => id[r][c] >= 0).map((c) => [r, c]) }));
  }
  const out: int[][] = [];
  for (let c = 0; c <= w - m; c++) {
    for (let r = 0; r <= h - pat.length; r++) {
      let ok = true;
      for (let k = 0; k < pat.length; k++) ok = ok && id[r + k][c] === k;
      if (ok) out.push([r, c]);
      if (ok) $(`${c} 列目を縦に見ると、番号が 0, 1 と並ぶ。${r} 行 ${c} 列で見つかった。`, Table("型の行の番号", id.map((x) => x.map((v) => (v < 0 ? null : v))), { d: range(pat.length).map((k) => [r + k, c]) }), Table("本文", body.map((x) => [...x]), { d: range(pat.length).flatMap((k) => range(m).map((q) => [r + k, c + q])) }));
    }
  }
  return out;
}

export const card: Card = {
  id: "baker-bird-matching",
  name: "2 次元の型さがし",
  category: "文字列",
  sub: "パターンマッチング",
  cost: "O(本文の広さ + 型の広さ)",
  summary: "文字の表の中から、小さい表と同じ場所を探す。",
  about: [
    "画像の中から小さい絵を探すような問題。行ごとに「型の何行目か」という番号に置きかえてしまえば、縦方向は 1 次元の文字列照合になる。2 次元の問題を、1 次元を 2 回に分けて解くベイカーとバードの考え方(1978 年ごろ)。",
  ],
  steps: [
    "型の行に番号を付ける(同じ行は同じ番号)",
    "本文の各場所で、右に向かって型のどの行と同じかを調べる",
    "番号の表を縦に見て、番号の並びが型どおりの場所を探す",
  ],
  traits: [
    "計算量: 横は Aho-Corasick 法、縦は KMP 法を使うと線形",
    "ここでは: 横と縦を、素朴に比べている",
  ],
  legend: { c: "番号が付いた場所", d: "見つかった場所" },
  input: () => [["abcaba", "bbabca", "cabcab", "aabbca"], ["ab", "bb"]],
  main: match2d,
  check: (out: int[][], body: str[], pat: str[]) => eq(out, [[0, 0]]) || eq(out, range(3).flatMap((r) => range(5).filter((c) => body[r].slice(c, c + 2) === pat[0] && body[r + 1].slice(c, c + 2) === pat[1]).map((c) => [r, c]))),
};
