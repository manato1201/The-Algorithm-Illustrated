import { $, Cells, Table, range, str, text, type Card, type ch } from "../kit.ts";

function playfair(plain: str, table: str): str {
  const out: ch[] = [];
  const $t = range(5).map((r) => [...table.slice(r * 5, r * 5 + 5)]);
  $("合言葉 MONARCHY から作った表。", Table("5×5 の表", $t), Cells("文", [...plain]));
  for (let i = 0; i < plain.length; i += 2) {
    const a = table.indexOf(plain[i]), b = table.indexOf(plain[i + 1]);
    let r = Math.floor(a / 5), c = a % 5, q = Math.floor(b / 5), d = b % 5;
    const $kind = r === q ? "同じ行なので右どなり" : c === d ? "同じ列なので下どなり" : "長方形の反対の角";
    if (r === q) {
      c = (c + 1) % 5;
      d = (d + 1) % 5;
    } else if (c === d) {
      r = (r + 1) % 5;
      q = (q + 1) % 5;
    } else {
      const t = c;
      c = d;
      d = t;
    }
    out.push(table[r * 5 + c]);
    out.push(table[q * 5 + d]);
    $(`${plain.slice(i, i + 2)} は${$kind}。${out[i]}${out[i + 1]} になる。`, Table("5×5 の表", $t, { c: [[Math.floor(a / 5), a % 5], [Math.floor(b / 5), b % 5]], s: [[r, c], [q, d]] }), Cells("文", [...plain], { c: [i, i + 1] }), Cells("暗号文", out, { s: [i, i + 1] }));
  }
  return text(out);
}

export const card: Card = {
  id: "playfair-cipher",
  name: "プレイフェア暗号",
  category: "数論・暗号",
  sub: "暗号・鍵交換",
  cost: "O(n)",
  summary: "5×5 の文字の表を使い、2 文字ずつまとめて置きかえる暗号。",
  about: [
    "1 文字ずつの置きかえは、文字の出やすさから破られる。2 文字の組なら 600 通りほどあり、統計がずっと取りにくい。1854 年に考えられ、紙と鉛筆だけで使えたので、戦場の暗号として長く使われた。",
  ],
  steps: [
    "合言葉から 5×5 の表を作る(I と J は同じ)",
    "2 文字が違う行・違う列なら、長方形の反対の角の文字にする",
    "同じ行なら右どなり、同じ列なら下どなりの文字にする",
  ],
  traits: [
    "下ごしらえ: 同じ文字が並ぶ組には X をはさむ",
    "弱点: 2 文字の組の出やすさは残る",
    "新しさ: 文字の組をまとめて変えた、最初の実用的な暗号",
  ],
  legend: { c: "もとの 2 文字", s: "変えた後の 2 文字" },
  input: () => ["HIDETHEGOLDX", "MONARCHYBDEFGIKLPQSTUVWXZ"],
  main: playfair,
  check: (out: str, plain: str, table: str) => out.length === plain.length && (() => { let s = ""; for (let i = 0; i < out.length; i += 2) { const a = table.indexOf(out[i]), b = table.indexOf(out[i + 1]), r = a / 5 | 0, c = a % 5, q = b / 5 | 0, d = b % 5; s += r === q ? table[r * 5 + (c + 4) % 5] + table[q * 5 + (d + 4) % 5] : c === d ? table[(r + 4) % 5 * 5 + c] + table[(q + 4) % 5 * 5 + d] : table[r * 5 + d] + table[q * 5 + c]; } return s === plain; })(),
};
