import { $, Table, grid, pairs, range, type Card, type int } from "../kit.ts";

function cherries(a: int[][]): int {
  const n = a.length;
  let old = grid(n, n, -1);
  old[0][0] = a[0][0];
  const $from: Record<string, number[]> = {}, $m = a.map((r) => [...r]);
  $("2 人とも左上から同時に出る。", Table("さくらんぼ", $m, { c: [[0, 0]] }), Table("2 人の行ごとの最大(行 = 1 人目、列 = 2 人目)", old.map((r) => r.map((v) => (v < 0 ? "" : v))), { c: [[0, 0]] }));
  for (let t = 1; t <= 2 * n - 2; t++) {
    const now = grid(n, n, -1);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (t - i < 0 || t - i >= n || t - j < 0 || t - j >= n) continue;
        let best = -1;
        for (let di = 0; di < 2; di++) {
          for (let dj = 0; dj < 2; dj++) {
            if (i - di < 0 || j - dj < 0) continue;
            if (old[i - di][j - dj] > best) {
              best = old[i - di][j - dj];
              const $r = ($from[`${t},${i},${j}`] = [i - di, j - dj]);
            }
          }
        }
        if (best < 0) continue;
        now[i][j] = best + a[i][t - i];
        if (i !== j) now[i][j] += a[j][t - j];
      }
    }
    old = now;
    $(`${t} 歩目。2 人は、ななめに並んだマスのどこかにいる。同じマスなら 1 回だけ数える。`, Table("さくらんぼ", $m, { c: range(n).filter((i) => t - i >= 0 && t - i < n).map((i) => [i, t - i]) }), Table("2 人の行ごとの最大(行 = 1 人目、列 = 2 人目)", old.map((r) => r.map((v) => (v < 0 ? "" : v))), { c: pairs(n).flatMap(([i, j]) => [[i, j], [j, i]]).concat(range(n).map((i) => [i, i])).filter(([i, j]) => old[i][j] >= 0) }));
  }
  let $i = n - 1, $j = n - 1;
  const $p = [[$i, $i]];
  for (let $t = 2 * n - 2; $t > 0; $t--) { const $r = $from[`${$t},${$i},${$j}`]; $i = $r[0]; $j = $r[1]; $p.push([$i, $t - 1 - $i], [$j, $t - 1 - $j]); }
  $(`行きと帰りで、合わせて ${old[n - 1][n - 1]} 個拾える。`, Table("さくらんぼ", $m, { d: $p }), Table("2 人の行ごとの最大(行 = 1 人目、列 = 2 人目)", old.map((r) => r.map((v) => (v < 0 ? "" : v))), { d: [[n - 1, n - 1]] }));
  return old[n - 1][n - 1];
}

export const card: Card = {
  id: "cherry-pickup-two-paths",
  name: "さくらんぼ拾い(行きと帰り)",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(n³)",
  summary: "角から角まで行って戻る間に拾える数の最大を、「2 人が同時に行く」と読みかえて、1 回の表で求める。",
  about: [
    "行きで欲張っていちばん多い道を選ぶと、帰りに拾う物がなくなり、合計では損をすることがある。帰り道を逆向きにすれば、2 人が同時に出発して、別々の道で角まで行くのと同じだ。2 人の歩数は同じなので、覚える数は、歩数とそれぞれの行だけでよい。",
  ],
  steps: [
    "帰りを、もう 1 人の行きと読みかえる",
    "歩数 t で、2 人の行 a と b だけを覚える(列は t − 行 で決まる)",
    "同じマスにいるときは、1 回だけ数える",
    "前の 4 通りの来方から、最大を取る",
  ],
  traits: [
    "欲張りがだめな理由: 1 人ずつ決めると、もう 1 人の分を減らす",
    "広げると: 3 人でも、覚える行を 1 つ増やすだけ",
  ],
  legend: { c: "2 人の行の組", p: "来た組", d: "拾った道" },
  input: () => [[[1, 1, 0, 2], [0, 3, 1, 0], [2, 0, 1, 1], [1, 0, 2, 1]]],
  main: cherries,
  check: (out: int) => out === 14,
};
