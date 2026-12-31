import { $, Table, Tree, fill, pairs, sortBy, type Card, type int } from "../kit.ts";

function fpGrowth(baskets: int[][], least: int): int[][] {
  const times = fill(6, 0);
  for (const b of baskets) {
    for (const v of b) times[v]++;
  }
  const item = [0], many = [0], parent = [-1], $n = ["", "卵", "牛乳", "パン", "茶", "ジャム"];
  const $see = (say: string, m: object, o: (string | number)[][]) => $(say, Tree("買い物の木", parent, m, { names: item.map((v) => (v ? $n[v] : "根")), sub: many.map((v, i) => (i ? `${v}` : "")) }), Table("よく一緒に買われる組", o.length ? o : [["", ""]], {}, undefined, ["組", "回数"]));
  for (const b of baskets) {
    const row: int[] = [];
    for (const v of b) {
      if (times[v] >= least) row.push(v);
    }
    sortBy(row, (v) => -times[v] * 10 + v);
    let at = 0;
    const $p: number[] = [];
    for (const v of row) {
      let next = -1;
      for (let i = 1; i < item.length; i++) {
        if (parent[i] === at && item[i] === v) next = i;
      }
      if (next < 0) {
        next = item.length;
        item.push(v);
        many.push(0);
        parent.push(at);
      }
      many[next]++;
      at = next;
      $p.push(at);
    }
    $see(`「${row.map((v) => $n[v]).join("・")}」を、多い順に並べて木に入れる。`, { c: $p }, []);
  }
  const out: int[][] = [];
  for (let v = 1; v < 6; v++) {
    if (times[v] < least) continue;
    const with_ = fill(6, 0);
    const $at: number[] = [], $up: number[] = [];
    for (let i = 1; i < item.length; i++) {
      if (item[i] !== v) continue;
      $at.push(i);
      let up = parent[i];
      while (up > 0) {
        with_[item[up]] += many[i];
        $up.push(up);
        up = parent[up];
      }
    }
    for (let w = 1; w < 6; w++) {
      if (with_[w] >= least) out.push([Math.min(v, w), Math.max(v, w), with_[w]]);
    }
    $see(`「${$n[v]}」の枝から根までの道を集め、一緒に買われた品を数える。`, { d: $at, p: $up.filter((q, i) => $up.indexOf(q) === i) }, out.map(([a, b, c]) => [`${$n[a]}と${$n[b]}`, c]));
  }
  return out;
}

export const card: Card = {
  id: "fp-growth",
  name: "FP 成長(よく一緒に買われる組)",
  category: "機械学習",
  sub: "教師なし学習",
  cost: "データを 2 回読む",
  summary: "買い物の記録を、よくある品から順に重ねて 1 本の木に押しこみ、候補を作らずに「よく一緒に買われる組」を取り出す。",
  about: [
    "アプリオリは、候補の組を作っては数え直すので、何度も記録を読む。2000 年、ハンたちは、記録を木に縮めれば 2 回読むだけで済み、あとは木の中だけで数えられることを示した。同じ始まりの買い物は同じ枝に重なるので、大きな記録でも小さな木になる。",
  ],
  steps: [
    "品ごとに数え、少ない品を捨てる",
    "買い物ごとに、多い順に並べて木に入れる(同じ枝は数を 1 増やす)",
    "品ごとに、根までの道を集めて数える",
  ],
  traits: [
    "長所: 候補の組を作らないので速い",
    "弱点: 買い物の中身がばらばらだと、木が大きくなる",
  ],
  legend: { c: "いま入れた枝", d: "数えた品", p: "根までの道" },
  input: () => [[[1, 2, 5], [2, 4], [2, 3], [1, 2, 4], [1, 3], [2, 3], [1, 3], [1, 2, 3, 5], [1, 2, 3]], 2],
  main: fpGrowth,
  check: (out: int[][], baskets: int[][]) => out.every(([a, b, c]) => baskets.filter((q) => q.includes(a) && q.includes(b)).length === c) && out.length === pairs(6).filter(([a, b]) => baskets.filter((q) => q.includes(a) && q.includes(b)).length >= 2).length,
};
