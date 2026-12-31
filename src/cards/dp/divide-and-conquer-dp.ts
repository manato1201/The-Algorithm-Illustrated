import { $, Bars, Cells, INF, f, fill, range, subsets, type Card, type int } from "../kit.ts";

function solve(prefix: int[], old: int[], now: int[], lo: int, hi: int, from: int, to: int): void {
  if (lo > hi) return;
  const mid = Math.floor((lo + hi) / 2);
  let at = from;
  for (let j = from; j <= Math.min(mid - 1, to); j++) {
    const s = prefix[mid] - prefix[j];
    if (old[j] + s * s < now[mid]) {
      now[mid] = old[j] + s * s;
      at = j;
    }
  }
  $(`先頭 ${mid} 個の最良の分け目は ${at}。左側は ${at} まで、右側は ${at} からを探せばよい。`, Cells("前の段の最小", old.map((x) => f(x)), { p: range(old.length).filter((j) => j >= from && j <= Math.min(mid - 1, to)), s: at }), Cells("この段の最小", now.map((x) => f(x)), { c: mid, d: range(now.length).filter((i) => i !== mid && now[i] < INF) }));
  solve(prefix, old, now, lo, mid - 1, from, at);
  solve(prefix, old, now, mid + 1, hi, at, to);
}
function splitGroups(a: int[], k: int): int {
  const n = a.length, prefix: int[] = [0];
  for (const x of a) prefix.push(prefix[prefix.length - 1] + x);
  let best = fill(n + 1, INF);
  best[0] = 0;
  $("数の列を、続いた 3 組に分ける。", Bars("数の列", a));
  for (let g = 0; g < k; g++) {
    const now = fill(n + 1, INF);
    solve(prefix, best, now, 1, n, 0, n - 1);
    best = now;
  }
  return best[n];
}

export const card: Card = {
  id: "divide-and-conquer-dp",
  name: "分割統治による最適化",
  category: "動的計画法",
  sub: "区間分割DP",
  cost: "O(kn log n)",
  summary: "分け目が右へ動くだけの表を、真ん中から先に求めて探す範囲を半分ずつにする。",
  about: [
    "列を k 組に分ける問題は、分け目を全部試すと O(kn²)。最良の分け目が、右の場所ほど右へ動くなら、真ん中の分け目を先に求めれば、左半分はそれより左、右半分はそれより右だけを見ればよい。",
  ],
  steps: [
    "段ごとに、真ん中の場所の最良の分け目を求める",
    "左半分は「その分け目まで」、右半分は「その分け目から」を探す",
    "段を k 回くり返す",
  ],
  traits: [
    "計算量: 1 段が O(n log n)",
    "条件: 最良の分け目が逆戻りしないこと",
    "例: 連続した k 組に分けて、組ごとの「合計の 2 乗」の和を最小にする",
  ],
  legend: { c: "いま求める場所", p: "探す分け目", s: "最良の分け目", d: "求めた場所" },
  input: () => [[3, 1, 4, 2, 6, 2, 1], 3],
  main: splitGroups,
  check: (out: int, a: int[], k: int) => out === Math.min(...subsets(range(a.length - 1)).filter((s) => s.length === k - 1).map((s) => { let t = 0, u = 0; a.forEach((x, i) => { u += x; if (s.includes(i) || i === a.length - 1) { t += u * u; u = 0; } }); return t; })),
};
