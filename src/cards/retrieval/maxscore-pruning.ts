import { $, Table, eq, fill, range, sortBy, sum, type Card, type int, type CellMarks } from "../kit.ts";

function maxScore(score: int[][], k: int): int[] {
  const words = score.length, docs = score[0].length, top = fill(words, 0), best: int[] = [], point: int[] = [];
  for (let w = 0; w < words; w++) {
    for (const v of score[w]) top[w] = Math.max(top[w], v);
  }
  let skipped = 0;
  const $m: CellMarks = { c: [], s: [] };
  for (let d = 0; d < docs; d++) {
    const bar = best.length < k ? -1 : point[point.length - 1];
    let total = 0, rest = 0, alive = true;
    for (const t of top) rest += t;
    // 上限の大きい語から調べる
    for (let w = words - 1; w >= 0; w--) {
      if (total + rest <= bar) alive = false;
      if (!alive) {
        skipped++;
        const $a = ($m.s as number[][]).push([w, d]);
        continue;
      }
      total += score[w][d];
      rest -= top[w];
      const $a = ($m.c as number[][]).push([w, d]);
    }
    if (alive && total > bar) {
      best.push(d);
      point.push(total);
      let i = best.length - 1;
      while (i > 0 && point[i - 1] < point[i]) {
        const t = point[i], q = best[i];
        point[i] = point[i - 1];
        best[i] = best[i - 1];
        point[i - 1] = t;
        best[i - 1] = q;
        i--;
      }
      if (best.length > k) {
        best.pop();
        point.pop();
      }
    }
    $(alive ? `文書 ${d}。全部の語を足して ${total} 点。いまの ${k} 位は ${point[point.length - 1]} 点。` : `文書 ${d}。残りを全部足しても、${k} 位の ${bar} 点を超えない。途中でやめる。`, Table("語(行)と文書(列)の点", score, { c: ($m.c as number[][]).slice(), s: ($m.s as number[][]).slice() }, top.map((v) => `上限 ${v}`), range(docs).map(String)), Table("いまの上位", range(k).map((i) => [`${i + 1} 位`, best[i] ?? "", point[i] ?? ""]), { d: range(best.length).map((i) => [i, 1]), p: point.length === k ? [[k - 1, 2]] : [] }, undefined, ["", "文書", "点"]), { 省いた計算: skipped });
  }
  return best;
}

export const card: Card = {
  id: "maxscore-pruning",
  name: "マックススコア(足りない文書を飛ばす)",
  category: "情報検索・ランキング",
  sub: "スコアリング",
  cost: "全部を計算するより大幅に少ない",
  summary: "語ごとの点数の上限を先に知っておき、残りを全部足しても上位に入れない文書は、途中で計算をやめる。",
  about: [
    "検索では、上位 10 件だけが見たいのに、語を 1 つでも含む文書の全部に点を付けるのは無駄が多い。1995 年、タートルとフラッドは、語ごとの最大の点を使えば、結果を少しも変えずに多くの計算を省けることを示した。いまの検索の道具にも、この考えを進めた方法が入っている。",
  ],
  steps: [
    "語を、点の上限の小さい順に並べる",
    "上限を足しても、いまの k 位に届かない語の集まりを決める",
    "その語だけの文書は、見なくてよい",
    "残りの語を含む文書だけに点を付け、途中で届かなくなったらやめる",
  ],
  traits: [
    "結果: 上位 k 件は、全部計算したときと必ず同じ",
  ],
  legend: { c: "計算したマス", s: "省いたマス", d: "いまの上位", p: "k 位の点" },
  input: () => [[[1, 0, 2, 0, 1, 2, 0, 1], [0, 3, 0, 2, 3, 0, 1, 0], [0, 6, 0, 0, 5, 7, 0, 2]], 2],
  main: maxScore,
  check: (out: int[], score: int[][]) => eq(out, sortBy(range(8), (d) => -sum(score.map((r) => r[d])) * 100 + d).slice(0, 2)),
};
