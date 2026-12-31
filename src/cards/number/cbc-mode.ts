import { $, Table, range, type Card, type int } from "../kit.ts";

function block(v: int, key: int): int {
  return ((v ^ key) * 45 + 17) % 256;
}
function cbc(plain: int[], key: int, iv: int): int[] {
  const out: int[] = [];
  const $ecb = plain.map((v) => (((v ^ key) * 45 + 17) % 256)), $see = (i: number) => Table("ブロック", [plain, $ecb, range(plain.length).map((k) => out[k] ?? null)], { s: i < 0 ? $ecb.map((v, k) => ($ecb.indexOf(v) !== k || $ecb.lastIndexOf(v) !== k ? [1, k] : [-1, -1])) : [], c: i < 0 ? [] : [[2, i]], p: i > 0 ? [[2, i - 1]] : [] }, ["文", "そのまま", "CBC"]);
  $("1 つずつ暗号化すると、同じ文が同じ暗号文になって透けて見える。", $see(-1));
  let prev = iv;
  for (let i = 0; i < plain.length; i++) {
    prev = block(plain[i] ^ prev, key);
    out.push(prev);
    $(`${i ? "前の暗号文" : `初期化ベクトル ${iv}`}を重ねてから暗号化し、${prev} になった。`, $see(i));
  }
  return out;
}

export const card: Card = {
  id: "cbc-mode",
  name: "CBC モード",
  category: "数論・暗号",
  sub: "暗号・鍵交換",
  cost: "O(ブロック数)",
  summary: "前の暗号文を次の文に重ねてから暗号化し、同じ文が同じ暗号文にならないようにする。",
  about: [
    "ブロック暗号をそのまま使うと、同じ中身のブロックは同じ暗号文になり、絵を暗号化すると輪郭が透けて見える。前のブロックの結果を混ぜて鎖のようにつなぐと、同じ中身でも場所ごとに違う結果になる。",
  ],
  steps: [
    "最初に使う乱数(初期化ベクトル)を決める",
    "文のブロックに、前の暗号文を重ねてから暗号化する",
    "解くときは、復号してから前の暗号文を重ねる",
  ],
  traits: [
    "長所: 同じブロックが隠れる",
    "弱点: 前から順にしか暗号化できない。長さ合わせの誤りを漏らすと解かれる",
    "いま: 改ざんも見つけられる GCM などが勧められる",
  ],
  legend: { c: "いまのブロック", p: "重ねた値", s: "同じ暗号文になってしまった" },
  model: "ブロック暗号の代わりに、8 ビットの小さい置きかえを使っている。",
  input: () => [[65, 65, 66, 65, 65, 66], 77, 91],
  main: cbc,
  check: (out: int[]) => out[0] !== out[1] && new Set(out).size === out.length,
};
