import { $, Cells, INF, Plot, Table, eq, range, series, type Card, type int } from "../kit.ts";

function vectorQuantize(x: int[], book: int[][]): int[] {
  const m = book[0].length, out: int[] = [];
  const $y: number[] = [];
  $("よくある形を 4 つ、符号帳に用意しておく。", Plot("もとの音", { line: { i: [series(x)] } }), Table("符号帳", book, {}, range(book.length).map((k) => `${k} 番`)));
  for (let i = 0; i + m <= x.length; i += m) {
    let best = 0, low = INF;
    const $d: number[] = [];
    for (let k = 0; k < book.length; k++) {
      let e = 0;
      for (let j = 0; j < m; j++) e += (x[i + j] - book[k][j]) * (x[i + j] - book[k][j]);
      $d.push(e);
      if (e < low) {
        low = e;
        best = k;
      }
    }
    out.push(best);
    $y.push(...book[best]);
    $(`${i}〜${i + m - 1} 番に最も近いのは ${best} 番の形。ずれの 2 乗は ${low}。番号だけを送る。`, Plot("もとの音", { line: { i: [series(x)], d: [series($y)], c: [series(x.slice(i, i + m), i)] } }), Table("符号帳", book.map((b, k) => [...b, $d[k]]), { p: range(m).map((j) => [best, j]) }, range(book.length).map((k) => `${k} 番`), [...range(m).map(String), "ずれ"]), Cells("送る番号", out, { d: out.length - 1 }));
  }
  return out;
}

export const card: Card = {
  id: "vector-quantization-codebook",
  name: "ベクトル量子化(符号帳)",
  category: "音響・信号処理",
  sub: "オーディオ圧縮・符号化",
  cost: "O(符号帳の大きさ) ずつ",
  summary: "いくつかの値をまとめて、用意した代表の形の番号で送り、少ない情報で音の形を伝える。",
  about: [
    "1 つずつ丸めるより、まとめて「よくある形」に置きかえる方が、同じ量でずっと正確になる。1980 年、リンデ・ブゾー・グレイは、たくさんの例から代表の形を作る方法を示した。携帯電話の声の符号化で使われ、いまの音声や画像を作る AI も、内部でこの番号の列を使っている。",
  ],
  steps: [
    "音を、同じ長さのかけらに分ける",
    "符号帳の中で、いちばん近い形を探す",
    "その番号だけを送る。受け取る側は、同じ符号帳から形を取り出す",
  ],
  traits: [
    "圧縮: 4 個の値が、2 ビットの番号 1 つになる",
    "作り方: 符号帳は、たくさんの例を k 平均法で分けて作る",
  ],
  legend: { i: "もとの音", c: "調べているかけら", d: "戻した音", p: "選んだ形" },
  input: () => [[1, 5, 8, 9, 8, 6, 3, 0, 1, 1, 0, 1, 2, 6, 9, 8, 7, 5, 2, 1], [[1, 1, 1, 1], [1, 5, 8, 9], [8, 6, 3, 1], [5, 9, 5, 1]]],
  main: vectorQuantize,
  check: (out: int[]) => eq(out, [1, 2, 0, 1, 2]),
};
