import { $, Cells, Table, fill, range, str, type Card, type int } from "../kit.ts";

function fibonacciCode(n: int): str {
  const fib: int[] = [1, 2];
  while (fib[fib.length - 1] <= n) fib.push(fib[fib.length - 1] + fib[fib.length - 2]);
  fib.pop();
  const bit = fill(fib.length, 0);
  let rest = n;
  $(`${n} 以下のフィボナッチ数を並べた。`, Table("フィボナッチ数と印", [fib, bit], undefined, ["数", "印"]), { 残り: rest });
  for (let i = fib.length - 1; i >= 0; i--) {
    const fits = fib[i] <= rest;
    if (fits) {
      bit[i] = 1;
      rest -= fib[i];
    }
    $(fits ? `${fib[i]} を引ける。印を 1 にする。` : `${fib[i]} は残りより大きいので、0 のまま。`, Table("フィボナッチ数と印", [fib, bit], { c: [[0, i], ...range(fib.length).filter((k) => bit[k]).map((k) => [1, k])] }, ["数", "印"]), { 残り: rest });
  }
  let out = "";
  for (const b of bit) out += b === 1 ? "1" : "0";
  out += "1";
  $("小さい方から並べ、最後に 1 を足した。11 が終わりの印。", Cells("符号", [...out], { s: [out.length - 2, out.length - 1] }));
  return out;
}

export const card: Card = {
  id: "fibonacci-coding",
  name: "フィボナッチ符号",
  category: "文字列",
  sub: "回文・圧縮その他",
  cost: "O(log n)",
  summary: "数をフィボナッチ数の和で表し、「11」を終わりの印にする符号。",
  about: [
    "どんな自然数も、となり合わないフィボナッチ数の和でただ 1 通りに書ける(ツェッケンドルフの定理)。となり合わないので 1 が 2 つ続くことはない。だから「11」が出たら終わりだと分かる。途中が壊れても、次の 11 で立て直せる。",
  ],
  steps: [
    "n 以下で最も大きいフィボナッチ数を引く、を繰り返す",
    "使ったフィボナッチ数の場所に 1 を書く",
    "小さい方から並べ、最後に 1 を足す",
  ],
  traits: [
    "長さ: 約 1.44 log₂ n",
    "長所: 1 ビット壊れても、影響が広がらない",
    "仲間: 終わりの印を持つ符号(ガンマ符号などは先に長さを書く)",
  ],
  legend: { c: "使ったフィボナッチ数", s: "終わりの印" },
  input: () => [65],
  main: fibonacciCode,
  check: (out: str) => out === "0100100011",
};
