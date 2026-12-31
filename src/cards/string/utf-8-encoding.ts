import { $, Cells, Table, eq, range, type Card, type int } from "../kit.ts";

function utf8(cp: int[]): int[] {
  const out: int[] = [];
  for (const c of cp) {
    let size = 1;
    if (c >= 65536) size = 4;
    else if (c >= 2048) size = 3;
    else if (c >= 128) size = 2;
    const $start = out.length, $bits = c.toString(2).padStart(size === 1 ? 7 : [0, 0, 11, 16, 21][size], "0"), $name = String.fromCodePoint(c);
    for (let k = size - 1; k >= 0; k--) {
      let b = (c >> (6 * k)) & 63;
      if (size === 1) b = c;
      else if (k === size - 1) b = (c >> (6 * k)) | [0, 0, 192, 224, 240][size];
      else b |= 128;
      out.push(b);
      const $head = size === 1 ? "0" : k === size - 1 ? "1".repeat(size) + "0" : "10";
      $(`「${$name}」は番号 ${c} で、${size} バイト。${$head} を頭に付けて ${b.toString(2).padStart(8, "0")}。`, Cells("番号のビット", [...$bits], { p: (() => { const e = $bits.length - 6 * k, s = size === 1 ? 0 : k === size - 1 ? 0 : e - 6; return range(e - s).map((q) => s + q); })() }), Table("書いたバイト", out.slice(-6).map((v) => [...v.toString(2).padStart(8, "0"), v.toString(16).toUpperCase()]), { c: range(9).map((q) => [Math.min(6, out.length) - 1, q]) }, undefined, [...range(8).map((q) => `${7 - q}`), "16 進"]), { 書いたバイト数: out.length });
    }
  }
  return out;
}

export const card: Card = {
  id: "utf-8-encoding",
  name: "UTF-8 の符号化",
  category: "文字列",
  sub: "回文・圧縮その他",
  cost: "O(文字数)",
  summary: "文字の番号を 1〜4 バイトに分けて書く。先頭のバイトを見れば長さが分かり、途中から読んでも文字の切れ目を見つけられる。",
  about: [
    "世界中の文字に番号を付けると 1 バイトに入らない。全部を 4 バイトにすると、英語の文書が 4 倍になり、昔の道具も動かなくなる。1992 年、トンプソンとパイクは、食堂の紙の上で、英字は 1 バイトのまま、ほかは 2〜4 バイトになる形を一晩で考えた。いまのウェブのほとんどがこの形で書かれている。",
  ],
  steps: [
    "番号の大きさで、バイト数を決める",
    "下から 6 桁ずつ切り、頭に 10 を付ける",
    "先頭のバイトには、バイト数だけ 1 を並べ、0 で区切る",
  ],
  traits: [
    "切れ目: 10 で始まるバイトは、必ず文字の途中",
    "並び順: バイトの大小の順が、番号の大小の順と同じになる",
  ],
  legend: { c: "いま書いたバイト", p: "番号のビット", d: "書き終わったバイト" },
  input: () => [[65, 233, 12354, 128049]],
  main: utf8,
  check: (out: int[], cp: int[]) => eq(out, [...new TextEncoder().encode(String.fromCodePoint(...cp))]),
};
