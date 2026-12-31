import { $, Cells, INF, Tree, eq, f, fill, range, sorted, type Card, type int, type Marks } from "../kit.ts";

function tournament(a: int[]): int[] {
  const n = a.length, win = fill(2 * n, INF), out: int[] = [];
  for (let i = 0; i < n; i++) win[n + i] = a[i];
  for (let v = n - 1; v > 0; v--) win[v] = Math.min(win[2 * v], win[2 * v + 1]);
  const $see = (m: Marks) => Tree("勝ち抜き表", range(2 * n - 1).map((v) => (v ? Math.floor((v + 1) / 2) - 1 : -1)), m, { names: win.slice(1).map((x) => f(x)) });
  $(`2 つずつ比べた。根の ${win[1]} が最小。`, $see({ d: 0 }), Cells("取り出した値", out));
  for (let t = 0; t < 4; t++) {
    out.push(win[1]);
    let v = 1;
    while (v < n) v = win[2 * v] === win[1] ? 2 * v : 2 * v + 1;
    const $path = [v - 1];
    win[v] = INF;
    v = Math.floor(v / 2);
    while (v > 0) {
      win[v] = Math.min(win[2 * v], win[2 * v + 1]);
      $path.push(v - 1);
      v = Math.floor(v / 2);
    }
    $(`${out.at(-1)} を取り出し、その葉から根までを比べ直した。次の最小は ${win[1]}。`, $see({ c: $path.slice(0, -1), d: 0 }), Cells("取り出した値", out, { d: range(out.length) }));
  }
  return out;
}

export const card: Card = {
  id: "tournament-tree",
  name: "トーナメント木",
  category: "データ構造",
  sub: "木構造",
  cost: "作成 O(n)、更新 O(log n)",
  summary: "勝ち抜き戦の表のように、2 つずつ比べた結果を上に積み上げる木。",
  about: [
    "優勝者が抜けた後の 2 位を決めるとき、全部やり直す必要はない。優勝者が戦った道だけをやり直せばよい。たくさんの列を同時に合わせる外部ソートで、次に小さいものを選ぶ道具として使われてきた。",
  ],
  steps: [
    "葉に値を並べ、2 つずつ比べて小さい方を上へ送る",
    "根がいちばん小さい値",
    "取り出したら葉を無限大にし、その葉から根までだけを比べ直す",
  ],
  traits: [
    "計算量: 作るのに n − 1 回、取り出しごとに log n 回の比較",
    "負けた方を残す形: 比べる相手を探す手間が半分になる(敗者木)",
  ],
  legend: { c: "比べ直した道", d: "いちばん小さい値" },
  input: () => [[6, 3, 8, 5, 9, 1, 7, 4]],
  main: tournament,
  check: (out: int[], a: int[]) => eq(out, sorted(a).slice(0, 4)),
};
