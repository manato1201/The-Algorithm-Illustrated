import { $, Table, eq, type Card, type int } from "../kit.ts";

function mix(r: int, key: int): int {
  return ((r * 7 + key) ^ (r >> 3)) & 255;
}
function feistel(block: int[], keys: int[]): int[] {
  let l = block[0], r = block[1];
  const $t: (number | string)[][] = [["初め", l, r]];
  $("ブロックを左右に分ける。", Table("左右の値", $t, undefined, undefined, ["段", "左", "右"]));
  for (const k of keys) {
    const t = l ^ mix(r, k);
    l = r;
    r = t;
    $t.push([`鍵 ${k}`, l, r]);
    $(`右をかき混ぜて左に重ね、左右を入れ替えた。`, Table("左右の値", $t, { c: [[$t.length - 1, 1]], s: [[$t.length - 1, 2]] }, undefined, ["段", "左", "右"]));
  }
  $("ここまでが暗号文。鍵を逆の順に使って戻す。", Table("左右の値", $t, { p: [[$t.length - 1, 1], [$t.length - 1, 2]] }, undefined, ["段", "左", "右"]));
  for (let i = keys.length - 1; i >= 0; i--) {
    const t = r ^ mix(l, keys[i]);
    r = l;
    l = t;
    $t.push([`鍵 ${keys[i]}(逆)`, l, r]);
    $(`同じ手順を逆にたどった。`, Table("左右の値", $t, i ? { c: [[$t.length - 1, 1], [$t.length - 1, 2]] } : { d: [[0, 1], [0, 2], [$t.length - 1, 1], [$t.length - 1, 2]] }, undefined, ["段", "左", "右"]));
  }
  return [l, r];
}

export const card: Card = {
  id: "feistel-network",
  name: "ファイステル構造",
  category: "数論・暗号",
  sub: "暗号・鍵交換",
  cost: "O(段数)",
  summary: "右半分をかき混ぜて左半分に重ね、左右を入れ替える、を繰り返す暗号の骨組み。",
  about: [
    "かき混ぜる関数は、もとに戻せない複雑なものほどよい。しかし暗号は戻せないと困る。左右に分けて片方だけに重ねれば、関数がどんなものでも、同じ手順を逆の鍵の順にたどるだけで戻せる。DES をはじめ多くの暗号が使う骨組み。",
  ],
  steps: [
    "ブロックを左 L と右 R に分ける",
    "R と段の鍵を関数でかき混ぜ、L に排他的論理和で重ねる",
    "左右を入れ替え、これを段の数だけ繰り返す",
    "解くときは、鍵を逆の順に使って同じことをする",
  ],
  traits: [
    "長所: 関数が戻せなくてよい。暗号化と復号で同じ回路が使える",
    "段数: 3 段以上で乱数らしくなる(DES は 16 段)",
    "使った例: DES、Blowfish、Camellia",
  ],
  legend: { c: "混ぜた右半分", s: "重ねた半分", d: "もとに戻った" },
  model: "かき混ぜる関数は、段ごとの動きを見せるための小さい式。",
  input: () => [[104, 105], [37, 90, 201, 66]],
  main: feistel,
  check: (out: int[], block: int[]) => eq(out, block),
};
