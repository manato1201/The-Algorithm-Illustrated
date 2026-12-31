import { $, Cells, chars, range, str, text, type Card, type int, type ch, type Marks } from "../kit.ts";

function gapBuffer(first: str, moves: int[], typed: str, size: int): str {
  const buf: ch[] = chars(first);
  let from = buf.length, to = size;
  while (buf.length < size) buf.push(' ');
  const $see = (m: Marks) => Cells("配列の中", buf.map((c, i) => (i >= from && i < to ? "" : c === " " ? "_" : c)), { p: range(size).filter((i) => i >= from && i < to), ...m });
  $("空きは文の最後にある。", $see({}));
  for (let k = 0; k < moves.length; k++) {
    while (from > moves[k]) {
      from--;
      to--;
      buf[to] = buf[from];
      $(`カーソルを左へ。${buf[to]} を空きの右側へ移した。`, $see({ c: to }));
    }
    while (from < moves[k]) {
      buf[from] = buf[to];
      from++;
      to++;
      $(`カーソルを右へ。${buf[from - 1] === " " ? "空白" : buf[from - 1]} を空きの左側へ移した。`, $see({ c: from - 1 }));
    }
    buf[from] = typed[k];
    from++;
    $(`${typed[k]} を入力した。空きの左端に書くだけ。`, $see({ s: from - 1 }));
  }
  const out: ch[] = [];
  for (let i = 0; i < size; i++) {
    if (i < from || i >= to) out.push(buf[i]);
  }
  return text(out);
}

export const card: Card = {
  id: "gap-buffer",
  name: "ギャップバッファ",
  category: "データ構造",
  sub: "木構造",
  cost: "カーソル位置の挿入 ならし O(1)",
  summary: "カーソルの場所に空きを置いておき、文字の入力を速くする文章の持ち方。",
  about: [
    "文を書くとき、入力はほとんどカーソルの近くで起きる。空きを文の最後ではなくカーソルの場所に置いておけば、1 文字入れるたびに後ろをずらさずに済む。カーソルが動いたときだけ、またいだ文字を空きの反対側へ移す。Emacs がこの方法を使っている。",
  ],
  steps: [
    "配列の中に、カーソルの場所から始まる空きを作る",
    "入力は空きの左端に書き、消すときは空きを広げる",
    "カーソルを動かしたら、間の文字を空きの反対側へ移す",
  ],
  traits: [
    "計算量: 続けての入力は O(1)、遠くへ動くと O(距離)",
    "空きがなくなったら: 大きな配列に移す",
  ],
  legend: { p: "空き", c: "動かした文字", s: "入れた文字" },
  input: () => ["helo wrld", [3, 7], "lo", 14],
  main: gapBuffer,
  check: (out: str) => out === "hello world",
};
