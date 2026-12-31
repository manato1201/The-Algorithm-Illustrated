import { $, Cells, chr, code, range, str, text, type Card, type int, type ch } from "../kit.ts";

function caesar(plain: str, key: int): str {
  const out: ch[] = [];
  $(`鍵は ${key}。文字を ${key} つ後ろへずらす。`, Cells("もとの文", [...plain]), Cells("暗号文", out));
  for (let i = 0; i < plain.length; i++) {
    const v = (code(plain[i]) - code('A') + key) % 26;
    out.push(chr(code('A') + v));
    $(`${plain[i]} は ${plain.charCodeAt(i) - 65} 番。${key} を足して ${v} 番の ${out[i]} になる。`, Cells("もとの文", [...plain], { c: i }), Cells("暗号文", out, { d: range(i), c: i }));
  }
  return text(out);
}

export const card: Card = {
  id: "caesar-cipher",
  name: "シーザー暗号",
  category: "数論・暗号",
  sub: "暗号・鍵交換",
  cost: "O(n)",
  summary: "文字をアルファベット順に決まった数だけずらす、最も古い暗号の 1 つ。",
  about: [
    "紀元前のローマで、カエサルが伝令の手紙に使ったと伝えられる。読めない形にするだけで十分だった時代の工夫。鍵は 25 通りしかなく、全部試せば解けてしまうので、いまは暗号の考え方を学ぶ入り口として使われる。",
  ],
  steps: [
    "文字を 0〜25 の番号に直す",
    "鍵の数だけ足し、26 で割った余りを取る",
    "番号を文字に戻す。解くときは同じ数だけ引く",
  ],
  traits: [
    "計算量: 文字数に比例",
    "弱点: 鍵が 25 通り。文字の出やすさも、そのまま残る",
    "名残: ROT13 は鍵が 13 で、2 回かけるともとに戻る",
  ],
  legend: { c: "いま変える文字", d: "変え終わった文字" },
  input: () => ["ATTACKATDAWN", 3],
  main: caesar,
  check: (out: str, plain: str, key: int) => out === [...plain].map((c) => String.fromCharCode(65 + ((c.charCodeAt(0) - 65 + key) % 26))).join(""),
};
