import { $, Table, grid, range, type Card, type int, type CellMarks } from "../kit.ts";

function delannoy(h: int, w: int): int {
  const t = grid(h + 1, w + 1, 1);
  const $on = grid(h + 1, w + 1, 0), $see = (say: string, m: CellMarks) => $(say, Table("道の数", t.map((r, y) => r.map((v, x) => ($on[y][x] || y === 0 || x === 0 ? v : ""))), m, range(h + 1).map(String), range(w + 1).map(String)));
  for (let r = 1; r <= h; r++) {
    for (let c = 1; c <= w; c++) {
      t[r][c] = t[r - 1][c] + t[r][c - 1] + t[r - 1][c - 1];
      const $a = $on[r].splice(c, 1, 1);
      $see(`(${r}, ${c}) へは、${t[r - 1][c]} + ${t[r][c - 1]} + ${t[r - 1][c - 1]} = ${t[r][c]} 通り。`, { c: [[r, c]], p: [[r - 1, c], [r, c - 1], [r - 1, c - 1]], d: range(r).filter((k) => k < r - 1).map((k) => [k, k]) });
    }
  }
  return t[h][w];
}

export const card: Card = {
  id: "delannoy-numbers",
  name: "デラノワ数(斜めも使える道の数)",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(縦 × 横)",
  summary: "右・上・斜めの 3 つの動きで、升目の角から角まで行く道の数。となり 3 つのマスを足すだけで求まる。",
  about: [
    "1895 年、フランスの軍人で数学好きのデラノワが、チェスのクイーンやキングの動く道の数として調べた。斜めが加わるだけで、組み合わせの式 1 つでは書けなくなるが、表に足していけばすぐに出る。2 つの DNA を並べる方法の数も、同じ数になる。",
  ],
  steps: [
    "左はしと下のはしは、1 通り",
    "ほかのマスは、左・下・斜め下の 3 つを足す",
    "角のマスが答え",
  ],
  traits: [
    "仲間: 地面にもぐらない道だけにすると、シュレーダー数になる",
  ],
  legend: { c: "いまのマス", p: "足した 3 つのマス", d: "対角線の数" },
  input: () => [5, 5],
  main: delannoy,
  check: (out: int) => out === 1683,
};
