import { $, Table, range, u32, xor32, type Card, type int } from "../kit.ts";

function mixHalf(v: int, a: int, b: int, s: int): int {
  return xor32(xor32(u32(u32(v * 16) + a), u32(v + s)), u32(Math.floor(v / 32) + b));
}
function tea(block: int[], key: int[], rounds: int): int[] {
  let l = block[0], r = block[1], s = 0;
  const $h = (v: number) => v.toString(16).padStart(8, "0"), $t = [[$h(l), $h(r)]];
  $("左右の 32 ビットを 16 進数で表す。", Table("左右の値", $t, undefined, ["初め"], ["左", "右"]));
  for (let i = 0; i < rounds; i++) {
    s = u32(s + 2654435769);
    l = u32(l + mixHalf(r, key[0], key[1], s));
    r = u32(r + mixHalf(l, key[2], key[3], s));
    $t.push([$h(l), $h(r)]);
    $(`${i + 1} 段目。右から左を、新しい左から右を作った。`, Table("左右の値", $t, { c: [[i + 1, 0]], s: [[i + 1, 1]] }, range(i + 2).map((k) => (k ? `${k} 段` : "初め")), ["左", "右"]), { δの合計: $h(s) });
  }
  return [l, r];
}

export const card: Card = {
  id: "tea-block-cipher",
  name: "TEA 暗号",
  category: "数論・暗号",
  sub: "暗号・鍵交換",
  cost: "O(段数)",
  summary: "足し算・ずらし・排他的論理和だけで作られた、とても小さいブロック暗号。",
  about: [
    "1994 年、「どんな計算機でも、表なしで数行で書ける暗号」として作られた。足し算の繰り上がりと、ビットのずらしと、排他的論理和は性質が違うので、混ぜて繰り返すだけで複雑になる。弱点が見つかったあとも、改良版の XTEA が小さい機器で使われた。",
  ],
  steps: [
    "64 ビットを、32 ビットの左右に分ける",
    "段ごとに定数 δ を足し、左右に「ずらした値」を足し込む",
    "32 段くり返す(ここでは 8 段まで見せる)",
  ],
  traits: [
    "δ の正体: 黄金比から作った数 0x9E3779B9。段ごとの違いを作る",
    "弱点: 同じ働きをする鍵が 4 つずつある",
    "仲間: Speck や ChaCha も「足す・回す・重ねる」だけで作る",
  ],
  legend: { c: "変わった左", s: "変わった右" },
  big: true,
  input: () => [[1, 2], [17, 34, 51, 68], 8],
  main: tea,
  check: (out: int[], block: int[], key: int[], rounds: int) => (() => { let [l, r] = out, s = Math.imul(0x9e3779b9, rounds) >>> 0; for (let i = 0; i < rounds; i++) { r = (r - (((l << 4) + key[2]) ^ (l + s) ^ ((l >>> 5) + key[3]))) >>> 0; l = (l - (((r << 4) + key[0]) ^ (r + s) ^ ((r >>> 5) + key[1]))) >>> 0; s = (s - 0x9e3779b9) >>> 0; } return l === block[0] && r === block[1]; })(),
};
