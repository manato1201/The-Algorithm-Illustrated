import { $, Cells, eq, range, type Card, type int } from "../kit.ts";

function zeckendorf(n: int): int[] {
  const fib = [1, 2], out: int[] = [];
  while (fib[fib.length - 1] + fib[fib.length - 2] <= n) fib.push(fib[fib.length - 1] + fib[fib.length - 2]);
  let left = n;
  for (let i = fib.length - 1; i >= 0; i--) {
    const use = fib[i] <= left;
    if (use) {
      left -= fib[i];
      out.push(fib[i]);
    }
    $(use ? `${fib[i]} は引ける。残りは ${left}。` : `${fib[i]} は、残りの ${left} より大きい。使わない。`, Cells("フィボナッチ数", fib, { c: i, d: range(fib.length).filter((k) => k > i && out.includes(fib[k])) }), Cells("使った数", out, { d: range(out.length) }), { 残り: left });
    if (left === 0) break;
  }
  return out;
}

export const card: Card = {
  id: "zeckendorf-representation",
  name: "ゼッケンドルフ表現",
  category: "数論・暗号",
  sub: "合同算術・剰余系",
  cost: "O(log n)",
  summary: "どんな数も「となり合わないフィボナッチ数」の和として、ただ 1 通りに書ける。大きい方から引くだけで求まる。",
  about: [
    "1972 年、ベルギーの医師で数学好きのゼッケンドルフが発表した。となり合う 2 つは足すと次の数になるので、使わなくてよい。すると、書き方が 1 通りに決まる。「1 が 2 つ続いたら終わり」と読めるので、途中が壊れても立ち直れる、数の書き方にも使われる。",
  ],
  steps: [
    "n 以下のフィボナッチ数を並べる",
    "いちばん大きい物から見て、引けるなら引く",
    "引いた次の数は、必ず引けない",
    "0 になるまで続ける",
  ],
  traits: [
    "符号: 使った所を 1、使わない所を 0 と書き、最後に 1 を足す",
    "ゲーム: 石取りの「フィボナッチ・ニム」の必勝法になる",
  ],
  legend: { c: "いま見ている数", d: "使った数", i: "使わない数" },
  input: () => [100],
  main: zeckendorf,
  check: (out: int[]) => eq(out, [89, 8, 3]),
};
