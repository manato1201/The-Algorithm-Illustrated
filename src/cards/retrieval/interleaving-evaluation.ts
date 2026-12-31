import { $, Cells, eq, nextRand, range, str, type Card, type int } from "../kit.ts";

function interleave(a: str[], b: str[], clicks: str[], size: int, seed: int): int[] {
  const show: str[] = [], who: int[] = [], win = [0, 0];
  let s = seed;
  const $see = (d: number[]) => [Cells("A の結果", a), Cells("B の結果", b), Cells("見せる結果", show, { c: range(show.length).filter((i) => who[i] === 0 && !d.includes(i)), p: range(show.length).filter((i) => who[i] === 1 && !d.includes(i)), d })] as const;
  while (show.length < size) {
    s = nextRand(s);
    const first = s % 2;
    for (let t = 0; t < 2; t++) {
      const side = (first + t) % 2;
      const list = side === 0 ? a : b;
      let i = 0;
      while (i < list.length && show.includes(list[i])) i++;
      if (i === list.length || show.length === size) continue;
      show.push(list[i]);
      who.push(side);
      $(`${side ? "B" : "A"} の番。まだ出ていない中でいちばん上の ${list[i]} を出す。`, ...$see([]));
    }
  }
  for (let i = 0; i < show.length; i++) {
    if (clicks.includes(show[i])) win[who[i]]++;
  }
  $(`クリックは A が ${win[0]} 回、B が ${win[1]} 回。`, ...$see(range(show.length).filter((i) => clicks.includes(show[i]))), { A: win[0], B: win[1] });
  return win;
}

export const card: Card = {
  id: "interleaving-evaluation",
  name: "インターリービング",
  category: "情報検索・ランキング",
  sub: "スコアリング",
  cost: "O(k)",
  summary: "2 つの検索方法の結果を 1 つに混ぜて見せ、どちらが選ばれるかで優劣を決める。",
  about: [
    "利用者を 2 組に分けて比べると、人の違いによるばらつきが大きく、たくさんの人数がいる。同じ人に両方の結果を混ぜて見せれば、その人の中で比べられるので、ずっと少ない回数で差が分かる。2002 年ごろに始まった方法。",
  ],
  steps: [
    "くじで先に選ぶ側を決め、交互に自分の 1 番上の結果を出す",
    "もう出ている結果は飛ばす",
    "クリックされた結果を出した側に 1 点",
  ],
  traits: [
    "チームドラフト法: 運動の組み分けのように交互に取る",
    "長所: A/B テストの 10〜100 分の 1 の回数で済む",
  ],
  legend: { c: "A が出した", p: "B が出した", d: "クリックされた" },
  big: true,
  input: () => [["d1", "d2", "d3", "d4", "d5"], ["d3", "d1", "d6", "d2", "d7"], ["d3", "d6"], 6, 5],
  main: interleave,
  check: (out: int[]) => eq(out, [0, 2]) || (out[0] + out[1] === 2),
};
