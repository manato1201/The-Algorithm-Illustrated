import { $, Cells, eq, fill, range, sum, type Card, type int, type Marks } from "../kit.ts";

function bufferedSum(data: int[], ops: int[][], size: int): int[] {
  const a = [...data], n = a.length, pre = fill(n + 1, 0), out: int[] = [];
  let late: int[][] = [];
  for (let i = 0; i < n; i++) pre[i + 1] = pre[i] + a[i];
  const $see = (m: Marks) => [Cells("累積和の表", pre, m), Cells("ためた変更", late.map(([i, v]) => `${i} 番に +${v}`), { p: range(late.length) })];
  $("初めに、累積和の表を作る。", ...$see({ d: range(n + 1) }));
  for (const [kind, x, y] of ops) {
    if (kind === 0) {
      a[x] += y;
      late.push([x, y]);
      $(`${x} 番に ${y} を足す。表は変えず、ためておく。`, ...$see({}));
      if (late.length === size) {
        for (let i = 0; i < n; i++) pre[i + 1] = pre[i] + a[i];
        late = [];
        $(`${size} 個たまったので、表を作り直して空にする。`, ...$see({ c: range(n + 1) }));
      }
    } else {
      let s = pre[y] - pre[x];
      for (const [i, v] of late) {
        if (x <= i && i < y) s += v;
      }
      out.push(s);
      $(`${x}〜${y - 1} の合計は、表から ${pre[y] - pre[x]}、ためた分が ${s - pre[y] + pre[x]} で、合わせて ${s}。`, ...$see({ d: [x, y] }));
    }
  }
  return out;
}

export const card: Card = {
  id: "sqrt-query-rebuild",
  name: "質問の平方分割(ためて作り直す)",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "1 回が O(√n)",
  summary: "変更をしばらくためておき、√ 個たまったら表を作り直すことで、変更と質問の両方をほどよく速くする。",
  about: [
    "累積和は質問が速いが、1 か所変えるだけで作り直しになる。毎回作り直すのも、変更を全部ためるのも遅い。間を取って「少しだけためる」のが平方分割の考え方。難しい木を書かなくても、たいていのデータ構造を「変更できる」ものに変えられる。",
  ],
  steps: [
    "変更は、すぐに表へ入れず、ためておく",
    "質問には、表の答えに、ためた変更の分を足して答える",
    "√ 個たまったら、表を作り直して空にする",
  ],
  traits: [
    "計算量: 作り直し n を √ 回に 1 度、ためた分の確認が √",
    "使いどころ: 木の質問や、動かせない構造に変更を加えたいとき",
  ],
  legend: { c: "変えた場所", p: "ためた変更", d: "質問の範囲" },
  input: () => [[3, 1, 4, 1, 5, 9, 2, 6], [[0, 2, 5], [1, 0, 4], [0, 6, 1], [1, 3, 8], [0, 1, 2], [0, 7, 3], [1, 0, 8], [1, 5, 8]], 3],
  main: bufferedSum,
  check: (out: int[], data: int[], ops: int[][]) => eq(out, (() => { const a = [...data], r: number[] = []; for (const [t, x, y] of ops) if (t) r.push(sum(a.slice(x, y))); else a[x] += y; return r; })()),
};
