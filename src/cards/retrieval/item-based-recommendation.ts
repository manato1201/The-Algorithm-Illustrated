import { $, Bars, Table, f, fill, grid, range, type Card, type int } from "../kit.ts";

function recommend(buy: int[][], mine: int[]): int {
  const n = buy[0].length, like = grid(n, n, 0.0), many = fill(n, 0);
  for (const r of buy) {
    for (let i = 0; i < n; i++) many[i] += r[i];
  }
  const $n = ["本", "ペン", "紙", "茶", "菓子"], $see = (say: string, a: object, b: object, s: number[], d: number) => $(say, Table("買った記録(行 = 人)", buy, a, range(buy.length).map((i) => `人 ${i}`), $n), Table("商品どうしの似方", like.map((r) => r.map((v) => f(v))), b, $n, $n), Bars("おすすめの点数(%)(" + $n.join("・") + ")", s.map((v) => Math.round(v * 100)), { d, p: mine }));
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      let both = 0;
      for (const r of buy) both += r[i] * r[j];
      like[i][j] = both / Math.sqrt(many[i] * many[j]);
      like[j][i] = like[i][j];
      $see(`「${$n[i]}」と「${$n[j]}」を両方買ったのは ${both} 人。人気で割って ${f(like[i][j])}。`, { c: buy.flatMap((r, y) => (r[i] && r[j] ? [[y, i], [y, j]] : [])) }, { c: [[i, j], [j, i]] }, fill(n, 0), -1);
    }
  }
  const score = fill(n, 0.0);
  let best = -1;
  for (let j = 0; j < n; j++) {
    if (mine.includes(j)) continue;
    for (const i of mine) score[j] += like[i][j];
    if (best < 0 || score[j] > score[best]) best = j;
  }
  $see(`「${mine.map((i) => $n[i]).join("・")}」を買った人へ。いちばん似ている「${$n[best]}」をすすめる。`, {}, { p: mine.flatMap((i) => range(n).map((j) => [i, j])) }, score, best);
  return best;
}

export const card: Card = {
  id: "item-based-recommendation",
  name: "商品どうしの似方でおすすめ",
  category: "情報検索・ランキング",
  sub: "スコアリング",
  cost: "表作りに O(商品² × 人)",
  summary: "「この品を買った人は、これも買っています」を、商品の組ごとの似方をあらかじめ計算しておいて、すぐに出す。",
  about: [
    "似た人を探す方法は、人が増えるほど遅く、好みもすぐ変わる。商品の数は人よりずっと少なく、商品どうしの関係は長持ちする。2003 年にアマゾンの技術者たちが発表したこの考えは、似方の表を夜のうちに作り、昼は引くだけにして、大きな店でも間に合わせた。",
  ],
  steps: [
    "商品の組ごとに、両方を買った人の数を数える",
    "それぞれの人気で割って、似方にする",
    "買った品と似ている品の、似方を足す",
    "まだ買っていない品を、大きい順に出す",
  ],
  traits: [
    "割る理由: だれもが買う品が、何とでも似てしまうのを防ぐ",
    "弱点: 出たばかりの品は、だれも買っていないので出てこない",
  ],
  legend: { c: "いま比べている組", p: "買った品", d: "おすすめ" },
  input: () => [[[1, 1, 0, 0, 1], [1, 1, 1, 0, 0], [0, 1, 1, 0, 0], [0, 0, 1, 1, 0], [1, 1, 0, 0, 0], [0, 0, 0, 1, 1]], [0]],
  main: recommend,
  check: (out: int) => out === 1,
};
