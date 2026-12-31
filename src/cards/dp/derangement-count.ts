import { $, Cells, Plot, eq, f, perms, range, series, type Card, type int } from "../kit.ts";

function derange(n: int): int[] {
  const d = [1, 0];
  let all = 1.0;
  const $h: number[] = [1, 0];
  for (let i = 2; i <= n; i++) {
    d.push((i - 1) * (d[i - 1] + d[i - 2]));
    all *= i;
    const $q = $h.push(d[i] / all);
    $(`${i} 人。相手の選び方 ${i - 1} × (${d[i - 1]} + ${d[i - 2]}) = ${d[i]} 通り。全部の配り方 ${all} 通りの ${f((d[i] / all) * 100, 1)}%。`, Cells("だれも自分のに当たらない配り方の数", d, { c: i, p: [i - 1, i - 2] }), Plot("その割合(横は人数)", { line: { d: [series($h, 0)], i: [[[0, 0.3679], [n, 0.3679]]] }, box: [0, 0, n, 1] }));
  }
  return d;
}

export const card: Card = {
  id: "derangement-count",
  name: "かくらん順列(だれも自分のに当たらない)",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(n)",
  summary: "プレゼント交換で、全員が自分以外の物を受け取る配り方の数を、1 人分と 2 人分前の答えから求める。",
  about: [
    "1708 年、モンモールがカードの賭けの本に載せた問い。「n 組のカードを切って、同じ番号が 1 度も重ならない見込みはどれだけか」。オイラーやベルヌーイも取り組んだ。人数が増えても見込みは 0 にも 1 にもならず、約 36.8%(1 ÷ e)に落ち着くのが不思議な所。",
  ],
  steps: [
    "1 人目が k さんの物を受け取る。k の選び方は n − 1 通り",
    "k さんが 1 人目の物を受け取るなら、残り n − 2 人の問題",
    "そうでなければ、残り n − 1 人の問題と同じ形",
    "D(n) = (n − 1) × (D(n − 1) + D(n − 2))",
  ],
  traits: [
    "割合: D(n) ÷ n! は、すぐに 1 ÷ e に近づく",
  ],
  legend: { c: "いまの答え", p: "使った 2 つ", d: "割合" },
  input: () => [8],
  main: derange,
  check: (out: int[]) => eq(out, range(9).map((k) => (k === 0 ? 1 : k > 7 ? 14833 : perms(range(k)).filter((p) => p.every((v, i) => v !== i)).length))),
};
