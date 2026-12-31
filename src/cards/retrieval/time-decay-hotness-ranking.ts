import { $, Bars, Plot, f, type Card, type int } from "../kit.ts";

function hotness(posts: int[][], hours: int): int[] {
  // [出た時刻, 初めの票, 1 時間ごとに増える票(だんだん減る)]
  const out: int[] = [], $h: number[][][] = posts.map(() => []);
  for (let t = 1; t <= hours; t++) {
    let best = 0, top = -1.0;
    const $v: number[] = [], $s: number[] = [];
    for (let i = 0; i < posts.length; i++) {
      const age = t - posts[i][0];
      let votes = 0.0, score = 0.0;
      if (age > 0) {
        votes = posts[i][1] + posts[i][2] * 6 * (1 - Math.exp(-age / 6));
        score = (votes - 1) / Math.pow(age + 2, 1.8);
      }
      if (score > top) {
        top = score;
        best = i;
      }
      $v.push(Math.round(votes));
      $s.push(score);
      const $q = age > 0 ? $h[i].push([t, score]) : 0;
    }
    out.push(best);
    $(`${t} 時間目。いちばん点数が高いのは、記事 ${"ABCD"[best]}(${f(top, 1)} 点)。`, Bars("票の合計(A, B, C, D)", $v, { d: best }), Plot("点数(横は時間)", { line: { c: [$h[0]], p: [$h[1]], d: [$h[2]], s: [$h[3]], i: [[[0, 0], [hours, 0]]] } }));
  }
  return out;
}

export const card: Card = {
  id: "time-decay-hotness-ranking",
  name: "時間で薄れる人気順",
  category: "情報検索・ランキング",
  sub: "スコアリング",
  cost: "1 件が O(1)",
  summary: "票の数を「投稿からの時間」のべき乗で割り、古い人気の記事が居すわらず、新しい話題が上に来る順位を作る。",
  about: [
    "票の合計だけで並べると、昔の人気記事がいつまでも 1 位に残る。新しい順だけでは、つまらない記事が並ぶ。2000 年代のニュース共有サイトは、票を重力のような式で割って沈めていく方法を使った。式の数字 1 つで、入れ替わりの速さを調整できる。",
  ],
  steps: [
    "点数 = (票 − 1) ÷ (時間 + 2)^1.8",
    "時間がたつほど、点数が下がる",
    "点数の順に並べ直す",
  ],
  traits: [
    "指数を上げる: 入れ替わりが速くなる",
    "+2 の意味: 出たばかりで割る数が 0 に近づくのを防ぐ",
  ],
  legend: { c: "記事 A", p: "記事 B", d: "記事 C", s: "記事 D" },
  input: () => [[[0, 40, 12], [3, 8, 30], [6, 2, 45], [9, 20, 5]], 18],
  main: hotness,
  check: (out: int[]) => out.length === 18 && out[0] === 0 && out[out.length - 1] !== 0,
};
