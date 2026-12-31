import { $, Heat, Table, grid, minOf, pairs, type Card, type int } from "../kit.ts";

function voidCluster(n: int, many: int, seed: int): int[][] {
  const rank = grid(n, n, -1), heat = grid(n, n, 0.0);
  let r = Math.floor(seed / n) % n, c = seed % n;
  for (let k = 0; k < many; k++) {
    rank[r][c] = k;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        let dy = Math.abs(y - r), dx = Math.abs(x - c);
        dy = Math.min(dy, n - dy);
        dx = Math.min(dx, n - dx);
        heat[y][x] += Math.exp(-(dx * dx + dy * dy) / 4.5);
      }
    }
    if (k < 8 || k % 4 === 3) $(`${k} 番の点を、まわりがいちばん空いているマスに置いた。`, Table("置いた順番", rank.map((q) => q.map((v) => (v < 0 ? "" : v))), { c: [[r, c]], p: rank.flatMap((q, y) => q.flatMap((v, x) => (v >= 0 && v < k ? [[y, x]] : []))) }), Heat("詰まり具合", heat.map((q) => q.map((v) => +v.toFixed(1))), { c: [[r, c]] }));
    let best = -1;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        if (rank[y][x] < 0 && (best < 0 || heat[y][x] < heat[Math.floor(best / n)][best % n] - 1e-9)) best = y * n + x;
      }
    }
    r = Math.floor(best / n);
    c = best % n;
  }
  return rank;
}

export const card: Card = {
  id: "blue-noise-void-and-cluster",
  name: "ブルーノイズのしきい値の表",
  category: "CG・3Dレンダリング",
  sub: "ライティング・シェーディング",
  cost: "O(マスの数²)",
  summary: "点の詰まった所から取り、空いた所に足すことをくり返して順位を付け、つぶつぶが目立たないしきい値の表を作る。",
  about: [
    "少ない色で濃淡を出すとき、規則正しい表では格子の模様が、ただのくじでは固まったむらが見えてしまう。1993 年、ウリチニーは、点どうしがほどよく離れる「青い雑音」のような順番を、詰まり具合の計算だけで作る方法を示した。いまは、少ない光の筋で描くゲームの映像のノイズを散らすのにも使われる。",
  ],
  steps: [
    "点のまわりに、ぼけた山を置いて合計を取る(端はつなげる)",
    "合計がいちばん低い、空いたマスに次の点を置く",
    "置いた順番を、そのマスの順位にする",
    "全部埋まれば、順位の表がしきい値になる",
  ],
  traits: [
    "使い方: 画素の明るさが、表の順位より高ければ白にする",
  ],
  legend: { c: "いま置いたマス", p: "置いたマス" },
  input: () => [8, 40, 11],
  main: voidCluster,
  check: (out: int[][]) => new Set(out.flat().filter((v) => v >= 0)).size === 40 && minOf(pairs(8).map(([i, j]) => { const at = (k: number) => { const r = out.findIndex((q) => q.includes(k)); return [r, out[r].indexOf(k)]; }, a = at(i), b = at(j), w = (x: number) => Math.min(Math.abs(x), 8 - Math.abs(x)); return Math.hypot(w(a[0] - b[0]), w(a[1] - b[1])); })) >= 2,
};
