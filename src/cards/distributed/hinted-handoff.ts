import { $, Table, eq, fill, grid, range, sum, type Card, type int } from "../kit.ts";

function hintedHandoff(n: int, copies: int, ops: int[][]): int[][] {
  // 台ごとの最後の値(キー 0 / キー 1 / キー 4)
  const up = fill(n, 1), data = grid(n, n, 0), hint = grid(n, n, 0);
  const $k = range(n).map((i) => `キー${i}`), $m = range(n).map((i) => `台 ${"ABCDE"[i]}`);
  const $see = (say: string, d: number[][], p: number[][], c: number[][] = []) => $(say, Table("それぞれの台の中身(0 = なし)", data, { s: range(n * n).map((i) => [Math.floor(i / n), i % n]).filter(([y]) => !up[y]), d, c }, $m, $k), Table("預かりメモ(列 = 本当の持ち主)", hint, { p }, $m, $m));
  for (const [a, b] of ops) {
    if (a === -1) {
      up[b] = 0;
      $see(`${$m[b]} が止まった。`, [], []);
      continue;
    }
    if (a === -2) {
      up[b] = 1;
      for (let k = 0; k < n; k++) {
        if (hint[k][b] === 0) continue;
        const key = Math.floor(hint[k][b] / 10), v = hint[k][b] % 10;
        data[b][key] = v;
        hint[k][b] = 0;
        $see(`${$m[b]} が戻った。${$m[k]} が預かっていた「キー${key} = ${v}」を届け、メモを消す。`, [], [], [[b, key]]);
      }
      continue;
    }
    // 持ち主は、キーの番号から時計回りに copies 台
    let spare = a + copies;
    const $d: number[][] = [], $p: number[][] = [];
    for (let j = 0; j < copies; j++) {
      const own = (a + j) % n;
      if (up[own] === 1) {
        data[own][a] = b;
        const $q = $d.push([own, a]);
        continue;
      }
      const other = spare % n;
      spare++;
      hint[other][own] = a * 10 + b;
      const $q = $p.push([other, own]);
    }
    $see($p.length ? `キー${a} = ${b} を書く。止まっている台の分は、${$m[$p[0][0]]} がメモと一緒に預かる。` : `キー${a} = ${b} を、決まった ${copies} 台に書く。`, $d, $p);
  }
  const out: int[][] = [];
  for (let i = 0; i < n; i++) out.push([data[i][0], data[i][1]]);
  const rest: int[] = [];
  for (const r of hint) rest.push(sum(r));
  out.push(rest);
  return out;
}

export const card: Card = {
  id: "hinted-handoff",
  name: "ヒンテッドハンドオフ(預かりメモ)",
  category: "分散システム",
  sub: "データ分散・整合性",
  cost: "書きこみに O(複製の数)",
  summary: "止まっている台の分の書きこみを、別の台がメモ付きで預かり、復帰したら届けて穴を埋める。",
  about: [
    "3 台に写しを置く決まりなのに 1 台が止まっていたら、書きこみを断るべきだろうか。2007 年に発表されたアマゾンの Dynamo は、断らずに、次の台が「本当は B の分」と書いたメモと一緒に預かることにした。短い故障なら、お客さんは気付かないまま元に戻る。",
  ],
  steps: [
    "置き場所の台が止まっていたら、輪の次の台を使う",
    "預かった台は「だれの分か」のメモを一緒に残す",
    "復帰に気付いたら、メモの分を届けて消す",
  ],
  traits: [
    "長所: 短い故障の間も、書きこみを断らない",
    "弱点: 預かった台も壊れると失われる。長い故障は別の方法で直す",
  ],
  legend: { s: "止まっている台", d: "書かれた所", p: "預かりメモ", c: "届けた所" },
  input: () => [5, 3, [[0, 7], [1, 8], [-1, 1], [0, 9], [4, 5], [1, 6], [-2, 1]]],
  main: hintedHandoff,
  check: (out: int[][]) => eq(out[1], [9, 6]) && sum(out[5]) === 0,
};
