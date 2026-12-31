import { $, Cells, Table, range, type Card, type int, type bool } from "../kit.ts";

function hash(x: int): int {
  return (x * x * 3 + x * 7 + 11) % 9973;
}
function lamport(bits: int[], seed: int): bool {
  const secret: int[][] = [[], []], open: int[][] = [[], []];
  let s = seed;
  for (let i = 0; i < bits.length; i++) {
    for (let b = 0; b < 2; b++) {
      s = (s * 171 + 11213) % 53125;
      secret[b].push(s % 1000);
      open[b].push(hash(s % 1000));
    }
  }
  $("左が秘密の乱数、右がそのハッシュ値。ハッシュ値だけを公開する。", Table("秘密の乱数", secret, undefined, ["0 用", "1 用"]), Table("公開する表", open, undefined, ["0 用", "1 用"]), Cells("文のビット", bits));
  const sign: int[] = [];
  for (let i = 0; i < bits.length; i++) {
    sign.push(secret[bits[i]][i]);
    $(`${i} 番のビットは ${bits[i]}。${bits[i]} 用の乱数 ${sign[i]} を見せる。`, Table("秘密の乱数", secret, { s: range(i + 1).map((k) => [bits[k], k]) }, ["0 用", "1 用"]), Cells("文のビット", bits, { c: i }), Cells("署名", sign));
  }
  let ok = true;
  for (let i = 0; i < bits.length; i++) ok = ok && hash(sign[i]) === open[bits[i]][i];
  $("署名のハッシュ値が、公開の表と全部合った。", Table("公開する表", open, { d: bits.map((b, i) => [b, i]) }, ["0 用", "1 用"]), Cells("署名", sign, { d: range(sign.length) }));
  return ok;
}

export const card: Card = {
  id: "lamport-signature",
  name: "ランポート署名",
  category: "数論・暗号",
  sub: "暗号・鍵交換",
  cost: "O(ビット数)",
  summary: "ハッシュ関数だけで作る、1 回限りの電子署名。",
  about: [
    "1979 年に考えられた、最も簡単な電子署名。文の 1 ビットごとに乱数を 2 つ用意し、ビットに合う方だけを見せる。ハッシュ関数が一方通行なら偽造できない。量子計算機でも破れにくいので、近年また注目されている。",
  ],
  steps: [
    "ビットごとに、0 用と 1 用の秘密の乱数を作る",
    "それぞれのハッシュ値を公開する",
    "署名は、文のビットに合う方の乱数を見せるだけ",
    "確かめる人は、ハッシュ値を計算して公開の表と比べる",
  ],
  traits: [
    "1 回限り: 2 回使うと両方の乱数が見えて、偽造される",
    "大きさ: 鍵も署名も大きい(256 ビットなら 16 KB と 8 KB)",
    "発展: ハッシュの木で何回も使えるようにしたのが XMSS や SPHINCS+",
  ],
  legend: { s: "見せた乱数", d: "確かめて合った" },
  input: () => [[1, 0, 1, 1, 0], 2026],
  main: lamport,
  check: (out: bool) => out === true,
};
