import { $, Cells, fill, range, sum, type Card, type int } from "../kit.ts";

function divisibleSegment(data: int[]): int[] {
  const n = data.length, first = fill(n, -1);
  const $r = [0];
  let s = 0;
  first[0] = 0;
  $(`${n} 個の数。先頭からの合計の余りは、0〜${n - 1} の ${n} 種類しかない。`, Cells("数の列", data), Cells("余りの箱(初めて出た場所)", first.map((v) => (v < 0 ? "" : v)), { c: 0 }));
  for (let i = 0; i < n; i++) {
    s = (s + data[i]) % n;
    $r.push(s);
    if (first[s] >= 0) {
      $(`${i + 1} 個目までの余りも ${s}。${first[s]} 個目と同じなので、その間の合計は ${n} の倍数。`, Cells("数の列", data, { d: range(first[s], i + 1) }), Cells("余りの箱(初めて出た場所)", first.map((v) => (v < 0 ? "" : v)), { p: s }), { 合計: sum(data.slice(first[s], i + 1)) });
      return [first[s], i + 1];
    }
    first[s] = i + 1;
    $(`${i + 1} 個目までの合計を ${n} で割った余りは ${s}。箱に書く。`, Cells("数の列", data, { c: i }), Cells("余りの箱(初めて出た場所)", first.map((v) => (v < 0 ? "" : v)), { c: s }));
  }
  return [];
}

export const card: Card = {
  id: "pigeonhole-subset-divisible",
  name: "鳩の巣原理で倍数の区間を見つける",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(n)",
  summary: "n 個の整数の中には、合計が n の倍数になる連続した区間が必ずある。累積和の余りの重なりから見つける。",
  about: [
    "「9 個の穴に 10 羽の鳩を入れれば、どこかに 2 羽いる」という当たり前の事実が、驚くほど強い証明になる。先頭からの合計は 0 個目を含めて n+1 個あるのに、余りは n 種類しかない。同じ余りが 2 つあれば、その間の合計は n の倍数になる。",
  ],
  steps: [
    "先頭からの合計を、n で割った余りで記録する",
    "同じ余りが前にもあれば、その間の区間が答え",
    "遅くとも n 個目までに、必ず見つかる",
  ],
  traits: [
    "計算量: O(n)。必ず答えがある",
    "歴史: ディリクレが 1834 年に使ったことから、引き出し論法とも呼ばれる",
  ],
  legend: { c: "いまの余り", p: "同じ余りがあった所", d: "見つけた区間" },
  input: () => [[4, 9, 2, 8, 5, 7]],
  main: divisibleSegment,
  check: (out: int[], data: int[]) => sum(data.slice(out[0], out[1])) % data.length === 0,
};
