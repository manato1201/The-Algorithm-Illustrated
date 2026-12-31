import { $, INF, Tree, fill, range, type Card, type int } from "../kit.ts";

function push(top: int[], memo: int[], v: int): void {
  for (let c = 2 * v; c <= 2 * v + 1; c++) {
    top[c] += memo[v];
    memo[c] += memo[v];
  }
  memo[v] = 0;
}
function add(top: int[], memo: int[], v: int, lo: int, hi: int, l: int, r: int, x: int): void {
  if (r <= lo || hi <= l) return;
  if (l <= lo && hi <= r) {
    top[v] += x;
    memo[v] += x;
    $(`${lo}〜${hi - 1} をちょうど覆う点に +${x} し、メモを残して止まる。`, Tree("最大値の木(下の数字はメモ)", range(15).map((i) => (i ? Math.floor((i + 1) / 2) - 1 : -1)), { c: v - 1, p: range(15).filter((i) => memo[i + 1] && i !== v - 1) }, { names: top.slice(1), sub: memo.slice(1).map((m) => (m ? `+${m}` : "")) }));
    return;
  }
  push(top, memo, v);
  const mid = Math.floor((lo + hi) / 2);
  add(top, memo, 2 * v, lo, mid, l, r, x);
  add(top, memo, 2 * v + 1, mid, hi, l, r, x);
  top[v] = Math.max(top[2 * v], top[2 * v + 1]);
}
function query(top: int[], memo: int[], v: int, lo: int, hi: int, l: int, r: int): int {
  if (r <= lo || hi <= l) return -INF;
  if (l <= lo && hi <= r) {
    $(`${lo}〜${hi - 1} の最大は ${top[v]}。ここより下は見なくてよい。`, Tree("最大値の木(下の数字はメモ)", range(15).map((i) => (i ? Math.floor((i + 1) / 2) - 1 : -1)), { d: v - 1, p: range(15).filter((i) => memo[i + 1] && i !== v - 1) }, { names: top.slice(1), sub: memo.slice(1).map((m) => (m ? `+${m}` : "")) }));
    return top[v];
  }
  push(top, memo, v);
  const mid = Math.floor((lo + hi) / 2);
  return Math.max(query(top, memo, 2 * v, lo, mid, l, r), query(top, memo, 2 * v + 1, mid, hi, l, r));
}
function rangeAddMax(a: int[], adds: int[][], ask: int[]): int {
  const n = a.length, top = fill(2 * n, 0), memo = fill(2 * n, 0);
  for (let i = 0; i < n; i++) top[n + i] = a[i];
  for (let v = n - 1; v > 0; v--) top[v] = Math.max(top[2 * v], top[2 * v + 1]);
  // 葉より下へは渡さないので、点の数は 2n で足りる
  $("葉がもとの値、内側の点が区間の最大値。", Tree("最大値の木(下の数字はメモ)", range(15).map((i) => (i ? Math.floor((i + 1) / 2) - 1 : -1)), {}, { names: top.slice(1), sub: memo.slice(1).map(() => "") }));
  for (const [l, r, x] of adds) add(top, memo, 1, 0, n, l, r, x);
  return query(top, memo, 1, 0, n, ask[0], ask[1]);
}

export const card: Card = {
  id: "lazy-segment-tree",
  name: "遅延セグメント木",
  category: "データ構造",
  sub: "区間・累積クエリ構造",
  cost: "O(log n)",
  summary: "区間への足し算を途中の点にためておき、必要になったときだけ下へ伝える。",
  about: [
    "セグメント木で区間全体に足すと、葉を全部直すことになって遅い。区間をちょうど覆う点に「ここから下は全部 +3」とメモだけ残し、下を見る用事ができたときに 2 つの子へ渡せばよい。後回しにできる仕事は後回しにする、という考え。",
  ],
  steps: [
    "区間をちょうど覆う点で止まり、値を直してメモを残す",
    "その下を見るときは、先にメモを子へ渡す",
    "質問も、同じようにメモを渡しながら下りる",
  ],
  traits: [
    "計算量: 更新も質問も O(log n)",
    "応用: 足し算・上書き・掛け算など、まとめられる操作なら使える",
    "メモの順番: 複数の操作をためるときは、合わせ方の順に注意する",
  ],
  legend: { c: "更新した点", p: "メモが残っている点", d: "質問で使った点" },
  input: () => [[2, 1, 3, 4, 0, 5, 1, 2], [[0, 5, 3], [2, 7, 1]], [3, 6]],
  main: rangeAddMax,
  check: (out: int, a: int[], adds: int[][], ask: int[]) => out === (() => { const b = [...a]; for (const [l, r, v] of adds) for (let i = l; i < r; i++) b[i] += v; return Math.max(...b.slice(ask[0], ask[1])); })(),
};
