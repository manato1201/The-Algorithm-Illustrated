import { $, Cells, Tree, eq, fill, range, type Card, type int, type Marks } from "../kit.ts";

function firstFit(room: int[], needs: int[]): int[] {
  const n = room.length, top = fill(2 * n, 0), out: int[] = [];
  for (let i = 0; i < n; i++) top[n + i] = room[i];
  for (let v = n - 1; v > 0; v--) top[v] = Math.max(top[2 * v], top[2 * v + 1]);
  const $see = (m: Marks) => Tree("空きの最大", range(2 * n - 1).map((i) => (i ? Math.floor((i + 1) / 2) - 1 : -1)), m, { names: top.slice(1) });
  for (const x of needs) {
    if (top[1] < x) {
      out.push(-1);
      continue;
    }
    let v = 1;
    const $path = [0];
    while (v < n) {
      v = top[2 * v] >= x ? 2 * v : 2 * v + 1;
      $path.push(v - 1);
    }
    $(`${x} が入る、いちばん左の場所へ下りた。${v - n} 番。`, $see({ c: $path.slice(0, -1), d: v - 1 }), Cells("使う場所", out));
    out.push(v - n);
    top[v] -= x;
    while (v > 1) {
      v = Math.floor(v / 2);
      top[v] = Math.max(top[2 * v], top[2 * v + 1]);
    }
    $(`${x} だけ使ったので、根までの最大を直した。`, $see({ c: $path }), Cells("使う場所", out, { d: out.length - 1 }));
  }
  return out;
}

export const card: Card = {
  id: "segment-tree-descent",
  name: "セグメント木の二分探索",
  category: "データ構造",
  sub: "区間・累積クエリ構造",
  cost: "O(log n)",
  summary: "「x 以上が初めて現れる場所」を、木を根から下りるだけで見つける。",
  about: [
    "最大値のセグメント木と二分探索を組み合わせると O(log² n) だが、木そのものが二分探索の形をしている。左の子の最大が x 以上なら左へ、そうでなければ右へ進めば、1 回下りるだけで済む。空き部屋や空き時間を左から探すときに使う。",
  ],
  steps: [
    "根の最大が x より小さければ、見つからない",
    "左の子の最大が x 以上なら左へ、違えば右へ",
    "葉に着いたところが答え。使った分を減らして、根まで直す",
  ],
  traits: [
    "計算量: 1 回が O(log n)",
    "考え方: 木の形を、二分探索の「範囲を半分にする」ことに使う",
  ],
  legend: { c: "いまの点", d: "見つかった葉" },
  input: () => [[3, 5, 2, 8, 4, 6, 1, 7], [5, 7, 4, 7]],
  main: firstFit,
  check: (out: int[], room: int[], needs: int[]) => eq(out, (() => { const b = [...room]; return needs.map((x) => { const i = b.findIndex((v) => v >= x); b[i] -= x; return i; }); })()),
};
