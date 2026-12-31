import { $, Cells, Table, eq, range, type Card, type int } from "../kit.ts";

function spiral(a: int[][]): int[] {
  let top = 0, bottom = a.length - 1, left = 0, right = a[0].length - 1;
  const out: int[] = [];
  const $done: number[][] = [];
  const $say = (s: string, now: number[][]) => { $(s, Table("表", a, { d: $done, c: now }), Cells("読んだ順", out, { c: range(out.length - now.length, out.length) })); $done.push(...now); };
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) out.push(a[top][c]);
    $say("上の辺を、左から右へ。", range(left, right + 1).map((c) => [top, c]));
    top++;
    for (let r = top; r <= bottom; r++) out.push(a[r][right]);
    if (top <= bottom) $say("右の辺を、上から下へ。", range(top, bottom + 1).map((r) => [r, right]));
    right--;
    if (top <= bottom) {
      for (let c = right; c >= left; c--) out.push(a[bottom][c]);
      if (left <= right) $say("下の辺を、右から左へ。", range(left, right + 1).map((c) => [bottom, c]));
      bottom--;
    }
    if (left <= right) {
      for (let r = bottom; r >= top; r--) out.push(a[r][left]);
      if (top <= bottom) $say("左の辺を、下から上へ。", range(top, bottom + 1).map((r) => [r, left]));
      left++;
    }
  }
  return out;
}

export const card: Card = {
  id: "spiral-matrix-traversal",
  name: "らせん状の走査",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(行 × 列)",
  summary: "上・右・下・左の壁を 1 つずつ内側へ寄せながら、表をうず巻きの順に読む。",
  about: [
    "端に着いたら向きを変える、という動きを if で書くと、すぐに複雑になって間違える。「まだ読んでいない四角い範囲」の 4 つの壁だけを覚え、1 辺読むたびに壁を寄せるとすれば、形が正方形でなくても、同じ書き方で正しく動く。",
  ],
  steps: [
    "上の壁の行を左から右へ読み、上の壁を下げる",
    "右の壁の列、下の壁の行、左の壁の列も同じように読む",
    "壁が交わったら終わり",
  ],
  traits: [
    "計算量: 1 マス 1 回だけ",
    "注意: 残りが 1 行だけのとき、同じ行を戻って読まない",
  ],
  legend: { c: "いま読んだ辺", d: "読み終わった所" },
  input: () => [[[1, 2, 3, 4, 5], [14, 15, 16, 17, 6], [13, 20, 19, 18, 7], [12, 11, 10, 9, 8]]],
  main: spiral,
  check: (out: int[]) => eq(out, range(1, 21)),
};
