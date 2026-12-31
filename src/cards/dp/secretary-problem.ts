import { $, Bars, f, fill, range, type Card, type int } from "../kit.ts";

function secretary(n: int): int {
  const go = fill(n + 2, 0.0);
  let skip = 0;
  for (let i = n; i >= 1; i--) {
    // i 番目が今までの最高になる確率は 1/i
    const take = i / n;
    go[i] = Math.max(take, go[i + 1]) / i + (go[i + 1] * (i - 1)) / i;
    if (take < go[i + 1]) skip = Math.max(skip, i);
    $(`${i} 人目が今までの最高だったら。決めれば ${f(take * 100, 0)}%、先へ進めば ${f(go[i + 1] * 100, 0)}%。${take >= go[i + 1] ? "決める方がよい。" : "見送る方がよい。"}`, Bars("決めたときに勝つ見込み(%)", range(n).map((k) => (k + 1 >= i ? Math.round(((k + 1) / n) * 100) : 0)), { p: range(n).filter((k) => k + 1 > i), c: i - 1 }), Bars("先へ進んだときに勝つ見込み(%)", range(n).map((k) => (k + 1 >= i ? Math.round(go[k + 2] * 100) : 0)), { d: range(n).filter((k) => k + 1 >= i) }), { 見送る人数: skip });
  }
  return skip;
}

export const card: Card = {
  id: "secretary-problem",
  name: "秘書問題(いつ決めるか)",
  category: "動的計画法",
  sub: "ナップサック・組合せ最適化",
  cost: "O(n²)",
  summary: "1 人ずつ会って、その場で決めるしかないとき、初めの約 37% は見送り、その後で今までの最高を超えた人に決めるのが最良。",
  about: [
    "1950 年代に広まり、1960 年に雑誌の数学パズルとして知られた。後戻りできない決め方の代表で、家探しや駐車場にもたとえられる。後ろから順に「ここで決めた場合」と「先へ進んだ場合」の見込みを比べると、見送る人数が全体の 1/e に近づくことが分かる。",
  ],
  steps: [
    "最後の人から逆に、勝つ見込みを計算する",
    "i 番目が今までの最高なら、本当の最高である見込みは i ÷ n",
    "先へ進んだときの見込みより大きければ、決める",
    "決めてよくなる最初の i の手前までを見送る",
  ],
  traits: [
    "勝つ見込み: 人数が多くても、約 37% ある",
  ],
  legend: { c: "いま考える人", p: "決めたときの見込み", d: "先へ進んだときの見込み" },
  input: () => [12],
  main: secretary,
  check: (out: int) => out === 5 || out === 4,
};
