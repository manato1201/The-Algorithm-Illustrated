import { $, Cells, Table, chr, code, str, text, type Card, type int, type ch } from "../kit.ts";

function hill(plain: str, key: int[][]): str {
  const out: ch[] = [];
  $("鍵は 2×2 の行列。", Table("鍵", key), Cells("文", [...plain]));
  for (let i = 0; i < plain.length; i += 2) {
    const x = code(plain[i]) - code('A'), y = code(plain[i + 1]) - code('A');
    $(`${plain[i]}${plain[i + 1]} を番号の組 (${x}, ${y}) にする。`, Cells("文", [...plain], { c: [i, i + 1] }), Cells("番号の組", [x, y], { c: [0, 1] }));
    for (const row of key) out.push(chr(code('A') + (row[0] * x + row[1] * y) % 26));
    $(`行列を掛けて (${key[0][0] * x + key[0][1] * y}, ${key[1][0] * x + key[1][1] * y})。26 で割った余りは ${out[i]}${out[i + 1]}。`, Cells("番号の組", [x, y], { s: [0, 1] }), Cells("暗号文", out, { s: [i, i + 1] }));
  }
  return text(out);
}

export const card: Card = {
  id: "hill-cipher",
  name: "ヒル暗号",
  category: "数論・暗号",
  sub: "暗号・鍵交換",
  cost: "O(n × k)",
  summary: "文字を数の組と見て、行列を掛けて変える暗号。",
  about: [
    "1929 年、暗号に初めて線形代数を持ち込んだ。1 文字を変えると組の全部が変わるので、文字の出やすさが隠れる。ただし行列の掛け算は 1 次式なので、文と暗号文の組がいくつか分かれば、連立方程式で鍵が求まる。",
  ],
  steps: [
    "文字を 2 つずつの組にし、番号の縦の並びにする",
    "鍵の行列を掛け、26 で割った余りを取る",
    "解くときは、26 の世界での逆行列を掛ける",
  ],
  traits: [
    "鍵の条件: 行列式が 26 と互いに素",
    "長所: 混ぜる力(1 文字の変化が広がる)が強い",
    "弱点: 1 次式だけでできている。AES は、これに曲がった置きかえを足している",
  ],
  legend: { c: "いまの組", s: "変えた組" },
  input: () => ["HELP", [[3, 3], [2, 5]]],
  main: hill,
  check: (out: str) => out === "HIAT",
};
