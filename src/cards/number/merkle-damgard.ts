import { $, Cells, range, type Card, type int } from "../kit.ts";

function compress(h: int, x: int): int {
  return ((h ^ x) * 251 + 4099) % 65536;
}
function merkleDamgard(msg: int[], start: int): int {
  const blocks = [...msg];
  blocks.push(msg.length);
  let h = start;
  const $h = [h];
  $("文の最後に、長さの 5 を足した。", Cells("ブロック", blocks, { p: blocks.length - 1 }), Cells("途中の値", $h));
  for (let i = 0; i < blocks.length; i++) {
    h = compress(h, blocks[i]);
    $h.push(h);
    $(`いまの値と ${blocks[i]} を圧縮関数に入れ、${h} になった。`, Cells("ブロック", blocks, { c: i, d: range(i) }), Cells("途中の値", $h, { s: i + 1 }));
  }
  return h;
}

export const card: Card = {
  id: "merkle-damgard",
  name: "マークル・ダンガード構成",
  category: "数論・暗号",
  sub: "暗号・鍵交換",
  cost: "O(ブロック数)",
  summary: "決まった長さしか扱えない圧縮関数を鎖のようにつなぎ、どんな長さの文にもハッシュ値を作る。",
  about: [
    "圧縮関数は「2 つ入れると 1 つ出る」だけの部品。文を区切って順に飲み込ませれば、どんな長さにも使える。最後に長さを足しておくと、部品が安全なら全体も安全だと証明できる。MD5・SHA-1・SHA-2 はこの形。",
  ],
  steps: [
    "文を同じ長さのブロックに分け、最後に文の長さを足す",
    "決まった初期値から始める",
    "いまの値とブロックを圧縮関数に入れ、新しい値にする",
    "最後の値がハッシュ値",
  ],
  traits: [
    "長さを足す理由: 端をそろえるための詰め物で、別の文と同じにならないように",
    "弱点: 続きを足したハッシュ値を作れる(長さ伸長攻撃)",
    "別の形: SHA-3 はスポンジ構成",
  ],
  legend: { c: "いまのブロック", d: "飲み込んだ", s: "新しい値" },
  model: "圧縮関数は、つなぎ方を見せるための 16 ビットの式。",
  input: () => [[72, 101, 108, 108, 111], 7],
  main: merkleDamgard,
  check: (out: int, msg: int[], start: int) => out !== (() => { let h = start; for (const x of [...msg.slice(0, 4), 112, 5]) h = ((h ^ x) * 251 + 4099) % 65536; return h; })(),
};
