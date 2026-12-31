import { $, Bars, Cells, eq, fill, range, type Card, type int } from "../kit.ts";

function find(boss: int[], v: int): int {
  while (boss[v] !== v) {
    boss[v] = boss[boss[v]];
    v = boss[v];
  }
  return v;
}
function offlineMin(a: int[], asks: int[][]): int[] {
  const n = a.length, boss = range(n), out = fill(asks.length, 0), stack: int[] = [];
  const $ok = new Set<number>();
  for (let r = 0; r < n; r++) {
    const $in: number[] = [];
    while (stack.length > 0 && a[stack[stack.length - 1]] >= a[r]) {
      const v = stack.pop()!;
      boss[v] = r;
      $in.push(v);
    }
    stack.push(r);
    $(`右端を ${r} 番(${a[r]})へ。${$in.length ? `${$in.join("・")} 番のグループは ${a[r]} 以上なので、まとめてもらう。` : "まとめる相手はいない。"}`, Bars("数の列", a, { c: r, p: $in }), Cells("代表の場所", range(r + 1).map((v) => { let u = v; while (boss[u] !== u) u = boss[u]; return u; })));
    for (let q = 0; q < asks.length; q++) {
      if (asks[q][1] !== r) continue;
      out[q] = a[find(boss, asks[q][0])];
      $ok.add(q);
      $(`質問 [${asks[q].join(", ")}]: ${asks[q][0]} 番の代表の値は ${out[q]}。`, Bars("数の列", a, { d: a.indexOf(out[q]) }), Cells("答え", out.map((v, i) => ($ok.has(i) ? v : "")), { d: q }));
    }
  }
  return out;
}

export const card: Card = {
  id: "union-find-offline-rmq",
  name: "区間最小の一括処理",
  category: "データ構造",
  sub: "区間・累積クエリ構造",
  cost: "ほぼ O(n + q)",
  summary: "質問を右端の順に並べておき、Union-Find だけで区間の最小値に答える。",
  about: [
    "質問が先に全部分かっているなら、表も木もいらない。右端を 1 つずつ進めながら「自分より小さい値が右に来たら、そこにまとめてもらう」と、どの場所の代表も「そこから右端までの最小の場所」になる。タージャンが 1979 年に示した、先読みできる場合の技。",
  ],
  steps: [
    "右端 r を 1 つずつ進める",
    "値 r 以上の前の場所を、r のグループにまとめる",
    "右端が r の質問 [l, r] の答えは、l の代表の値",
  ],
  traits: [
    "計算量: ほとんど線形",
    "条件: 質問を先に全部もらえること(オフライン)",
  ],
  legend: { c: "新しい右端", p: "まとめられた場所", d: "答え" },
  input: () => [[5, 3, 8, 2, 7, 4, 9], [[0, 2], [2, 4], [1, 5], [4, 6]]],
  main: offlineMin,
  check: (out: int[], a: int[], asks: int[][]) => eq(out, asks.map(([l, r]) => Math.min(...a.slice(l, r + 1)))),
};
