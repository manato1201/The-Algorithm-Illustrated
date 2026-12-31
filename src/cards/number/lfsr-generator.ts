import { $, Cells, range, type Card, type int } from "../kit.ts";

function lfsr(seed: int[], taps: int[], count: int): int[] {
  const bits = [...seed], out: int[] = [];
  for (let i = 0; i < count; i++) {
    let next = 0;
    for (const t of taps) next ^= bits[t];
    $(`${taps.join("番と")}番を重ねると ${next}。右端の ${bits.at(-1)} が出力になる。`, Cells("箱の中", bits, { c: taps }), Cells("出力", out, { d: range(out.length) }));
    const last = bits.pop()!;
    out.push(last);
    bits.reverse();
    bits.push(next);
    bits.reverse();
  }
  $(`${count} 回で初めの並びに戻った。`, Cells("箱の中", bits, { d: range(bits.length) }), Cells("出力", out, { d: range(out.length) }));
  return out;
}

export const card: Card = {
  id: "lfsr-generator",
  name: "線形帰還シフトレジスタ",
  category: "数論・暗号",
  sub: "暗号・鍵交換",
  cost: "O(1)/ビット",
  summary: "ビットの列をずらしながら、決まった場所の排他的論理和を戻す乱数の作り方。",
  about: [
    "部品が「ずらす」と「重ねる」だけなので、回路がとても小さい。場所をうまく選ぶと、0 以外の全部の並びを通ってから戻る。放送や無線の信号をならすのに広く使われるが、1 次式なので、暗号にそのまま使うと解けてしまう。",
  ],
  steps: [
    "n ビットの箱に、0 以外の値を入れる",
    "決まった場所のビットを重ね、新しいビットを作る",
    "全体を 1 つずらし、空いた端に入れる。はみ出したビットが出力",
  ],
  traits: [
    "周期: 最長で 2ⁿ − 1",
    "弱点: 2n ビット見れば、仕組みが全部分かる(バーレカンプ・マッシー法)",
    "使いどころ: 誤り検査、スペクトル拡散、回路の試験",
  ],
  legend: { c: "重ねる場所", s: "新しいビット", d: "出力したビット" },
  input: () => [[1, 0, 0, 1], [3, 2], 15],
  main: lfsr,
  check: (out: int[]) => new Set(range(out.length).map((i) => [0, 1, 2, 3].map((k) => out[(i + k) % 15]).join(""))).size === 15,
};
