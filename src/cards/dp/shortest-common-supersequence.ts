import { $, Cells, Table, grid, str, text, type Card, type ch } from "../kit.ts";

function supersequence(a: str, b: str): str {
  const m = a.length, n = b.length, len = grid(m + 1, n + 1, 0);
  for (let r = 1; r <= m; r++) {
    for (let c = 1; c <= n; c++) {
      len[r][c] = a[r - 1] === b[c - 1] ? len[r - 1][c - 1] + 1 : Math.max(len[r - 1][c], len[r][c - 1]);
    }
  }
  $("まず、共通部分列の長さの表を作る。", Table("共通部分列の長さ", len, undefined, ["", ...a], ["", ...b]));
  const out: ch[] = [];
  let i = m, j = n;
  const $path = [[m, n]];
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1]) {
      out.push(a[i - 1]);
      i--;
      j--;
    } else if (j === 0 || (i > 0 && len[i - 1][j] >= len[i][j - 1])) {
      out.push(a[i - 1]);
      i--;
    } else {
      out.push(b[j - 1]);
      j--;
    }
    $path.push([i, j]);
    $(`「${out[out.length - 1]}」を書いて進む。`, Table("共通部分列の長さ", len, { d: $path, c: [[i, j]] }, ["", ...a], ["", ...b]), Cells("後ろから作った文字列", [...out].reverse(), { s: 0 }));
  }
  out.reverse();
  return text(out);
}

export const card: Card = {
  id: "shortest-common-supersequence",
  name: "最短の共通超列",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(mn)",
  summary: "2 つの文字列を両方とも部分列として含む、最も短い文字列を作る。",
  about: [
    "最長共通部分列の裏返し。共通の文字は 1 回だけ書き、違う文字は両方書けばよいので、共通部分が長いほど短くまとまる。2 つの版の両方の変更を残す、という差分の考え方にも通じる。",
  ],
  steps: [
    "最長共通部分列の表を作る",
    "右下から逆にたどり、同じ文字なら 1 回だけ書いて斜めへ",
    "違うなら、表の大きい方へ進みながら、その文字を書く",
    "最後に逆順にする",
  ],
  traits: [
    "長さ: m + n − 最長共通部分列の長さ",
    "計算量: 表を作る O(mn)",
    "3 本以上: 本数が増えると、とたんに難しくなる(NP 困難)",
  ],
  legend: { c: "いまのマス", s: "書いた文字" },
  input: () => ["ABCBDAB", "BDCABA"],
  main: supersequence,
  check: (out: str, a: str, b: str) => out.length === 9 && [a, b].every((w) => { let i = 0; for (const c of out) if (c === w[i]) i++; return i === w.length; }),
};
