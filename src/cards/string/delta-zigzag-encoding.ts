import { $, Table, range, type Card, type int } from "../kit.ts";

function deltaZigzag(a: int[]): int[] {
  const out: int[] = [];
  let prev = 0;
  const $d: number[] = [];
  for (const v of a) {
    const d = v - prev;
    $d.push(d);
    $(`${v} − ${prev} = ${d}。`, Table("値・差・符号", [a, a.map((_, i) => $d[i] ?? null), a.map((_, i) => out[i] ?? null)], { c: [[0, $d.length - 1], [1, $d.length - 1]] }, ["値", "差", "符号"]));
    out.push(d >= 0 ? 2 * d : -2 * d - 1);
    prev = v;
    $(`${d >= 0 ? "0 以上なので 2 倍して" : "負なので、2 倍して 1 を引き"} ${out.at(-1)}。`, Table("値・差・符号", [a, a.map((_, i) => $d[i] ?? null), a.map((_, i) => out[i] ?? null)], { d: range(out.length).map((i) => [2, i]) }, ["値", "差", "符号"]));
  }
  return out;
}

export const card: Card = {
  id: "delta-zigzag-encoding",
  name: "差分とジグザグ符号",
  category: "文字列",
  sub: "回文・圧縮その他",
  cost: "O(n)",
  summary: "となりとの差だけを書き、正負を交互に並べて小さい自然数に直す。",
  about: [
    "温度の記録のように少しずつ変わる数は、値そのものより差の方がずっと小さい。ただし差には負の数が混じり、そのままだと 2 の補数で大きな桁になる。0, −1, 1, −2, 2 … を 0, 1, 2, 3, 4 … に対応させれば、どちら向きの小さな差も短く書ける。",
  ],
  steps: [
    "1 つ前との差を取る",
    "差 d を、0 以上なら 2d、負なら −2d − 1 に変える",
    "小さい数になったので、可変長の符号で短く書ける",
  ],
  traits: [
    "もとに戻す: 逆の順に、差を足し直す",
    "使いどころ: 時系列データベース、Protocol Buffers の sint 型",
  ],
  legend: { c: "いまの値", d: "変えた値" },
  input: () => [[20, 21, 21, 19, 18, 22, 23]],
  main: deltaZigzag,
  check: (out: int[], a: int[]) => (() => { let v = 0; return out.every((z, i) => (v += z % 2 ? -(z + 1) / 2 : z / 2) === a[i]); })(),
};
