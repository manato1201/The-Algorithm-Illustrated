import { $, Cells, Plot, chars, range, series, type Card, type int } from "../kit.ts";

function middleSquare(seed: int, most: int): int[] {
  const seen: int[] = [];
  let v = seed;
  while (!seen.includes(v) && seen.length < most) {
    seen.push(v);
    const sq = v * v;
    const $w = String(sq).padStart(8, "0");
    const next = Math.floor(sq / 100) % 10000;
    if (seen.length < 6 || seen.includes(next) || seen.length % 8 === 0) $(`${v} の 2 乗は ${sq}。真ん中の 4 桁 ${String(next).padStart(4, "0")} を次の数にする。${seen.includes(next) ? "前に出た数に戻ってしまった。" : ""}`, Cells("2 乗した数(8 桁)", chars($w), { c: range(2, 6) }), Plot("出た数(横は回数)", { line: { i: [series(seen)] }, pt: { p: seen.map((q, i) => [i, q]), s: seen.includes(next) ? [[seen.indexOf(next), next]] : [] } }), { 回数: seen.length });
    v = next;
  }
  return [seen.length, v];
}

export const card: Card = {
  id: "middle-square-method",
  name: "平方採中法",
  category: "ゲーム/競技プログラミング",
  sub: "ゲームバランス・乱数制御",
  cost: "1 回が O(1)",
  summary: "数を 2 乗して真ん中の桁を取り出すことをくり返す、計算機で最初に使われた乱数の作り方。",
  about: [
    "1946 年ごろ、フォン・ノイマンは、原子の計算に使う乱数を紙から読みこむのは遅すぎると考え、式で作る方法を提案した。すぐに 0 や短い輪にはまる欠点があり、本人も分かって使っていた。「式で乱数を作ろうとする者は罪人だ」という本人の言葉が残っている。",
  ],
  steps: [
    "4 桁の数を 2 乗して、8 桁にする",
    "真ん中の 4 桁を取り出して、次の数にする",
    "くり返す",
  ],
  traits: [
    "弱点: 小さくなると 0 に落ち込み、抜け出せない",
    "教訓: 複雑に見える式でも、よい乱数とは限らない",
  ],
  legend: { c: "取り出した桁", s: "同じ数に戻った", p: "出た数" },
  input: () => [6239, 120],
  main: middleSquare,
  check: (out: int[]) => out[0] < 120,
};
