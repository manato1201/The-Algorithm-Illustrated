import { $, Bars, Table, eq, fill, maxOf, range, sortBy, type Card, type int } from "../kit.ts";

function threshold(score: int[][], k: int): int[] {
  const n = score[0].length, order: int[][] = [], total = fill(n, -1);
  let best: int[] = [];
  for (const row of score) {
    const o = range(n);
    sortBy(o, (i) => -row[i] * 10 + i);
    order.push(o);
  }
  $("味と近さの表が、それぞれ点数の順に並んでいる。上から同時に読む。", Table("表(点数の順)", range(n).map((q) => order.map((o, t) => `店${"ABCDEFGH"[o[q]]} ${score[t][o[q]]}`)), {}, undefined, ["味", "近さ"]), Table("いまの上位", [["", ""]], {}, undefined, ["店", "合計"]));
  for (let r = 0; r < n; r++) {
    let limit = 0;
    for (let t = 0; t < score.length; t++) {
      const i = order[t][r];
      limit += score[t][i];
      if (total[i] < 0) {
        total[i] = 0;
        for (const row of score) total[i] += row[i];
        best.push(i);
        sortBy(best, (q) => -total[q] * 10 + q);
        if (best.length > k) best = best.slice(0, k);
      }
    }
    const done = best.length === k && total[best[k - 1]] >= limit;
    $(`${r + 1} 行目を読む。まだ見ていない店の合計は、多くても ${limit}。${done ? `上位 ${k} 件がどちらも ${limit} 以上なので、ここで終わり。` : ""}`, Table("表(点数の順)", range(n).map((q) => order.map((o, t) => `店${"ABCDEFGH"[o[q]]} ${score[t][o[q]]}`)), { c: [[r, 0], [r, 1]] }, undefined, ["味", "近さ"]), Table("いまの上位", best.map((i) => [`店${"ABCDEFGH"[i]}`, total[i]]), { d: best.flatMap((i, q) => (total[i] >= limit ? [[q, 0], [q, 1]] : [])) }, undefined, ["店", "合計"]), Bars("合計(0 は、まだ調べていない店)", total.map((v) => Math.max(0, v)), { d: best }), { しきい値: limit });
    if (done) break;
  }
  return best;
}

export const card: Card = {
  id: "fagin-threshold-algorithm",
  name: "ファギンのしきい値法",
  category: "情報検索・ランキング",
  sub: "スコアリング",
  cost: "途中で止まれる",
  summary: "点数の順に並んだいくつもの表を上から同時に読み、「これより上は、もうありえない」と分かった所でやめて、上位を決める。",
  about: [
    "料理の味・値段・近さのように、別々の点数の合計で上位を選びたい。全部の店の合計を計算してから並べるのは大変だ。2001 年、ファギンたちは、それぞれの表の「いま読んでいる行」の点数の合計が、まだ見ていない店の上限になることを使い、必要最小限の読みで済む方法を示した。",
  ],
  steps: [
    "それぞれの表を、上から 1 行ずつ読む",
    "出てきた店は、ほかの表の点数も調べて合計を出す",
    "いまの行の点数の合計を、しきい値とする",
    "上位 k 件が全部しきい値以上になったら、終わり",
  ],
  traits: [
    "長所: どんなデータでも、ほぼ最小の読みで済むことが証明されている",
    "条件: 合計が、どの点数についても増える式であること",
  ],
  legend: { c: "いま読んだ行", d: "上位の店", p: "しきい値" },
  input: () => [[[9, 8, 7, 6, 5, 4, 3, 2], [2, 3, 4, 7, 5, 8, 6, 9]], 2],
  main: threshold,
  check: (out: int[], score: int[][]) => eq(out, [3, 5]) && score[0][3] + score[1][3] === maxOf(range(8).map((i) => score[0][i] + score[1][i])),
};
