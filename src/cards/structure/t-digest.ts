import { $, Bars, Table, f, nextRand, range, sortAsc, sorted, type Card, type int, type float } from "../kit.ts";

function tdigest(n: int, limit: int, ask: int): float {
  const v: float[] = [];
  let s = 2026;
  for (let i = 0; i < n; i++) {
    s = nextRand(s);
    v.push(((s % 100) * (s % 100)) / 100);
  }
  sortAsc(v);
  const mean: float[] = [], weight: int[] = [];
  let done = 0;
  $(`${n} 個の値。小さい方に固まり、大きい方に長く伸びている。`, Bars("並べた値", v.map((x) => Math.round(x))));
  while (done < n) {
    // q(1-q) は端で 0、真ん中で最大になる。塊の大きさの上限に使う
    const q = (done + 0.5) / n;
    const size = Math.min(n - done, 1 + Math.floor((4 * n * q * (1 - q)) / limit));
    let total = 0.0;
    for (let i = done; i < done + size; i++) total += v[i];
    mean.push(total / size);
    weight.push(size);
    done += size;
    $(`${size} 個を 1 つの塊にまとめた。平均は ${f(total / size, 1)}。`, Bars("並べた値", v.map((x) => Math.round(x)), { c: range(size).map((i) => done - size + i) }), Table("塊", [mean.map((x) => f(x, 1)), weight], { d: [[0, mean.length - 1]] }, ["平均", "個数"]));
  }
  let left = (n * ask) / 100, k = 0;
  while (left > weight[k]) {
    left -= weight[k];
    k++;
  }
  $(`小さい方から ${ask}% の場所は、${k} 番の塊の中。見積もりは ${f(mean[k], 1)}。`, Table("塊", [mean.map((x) => f(x, 1)), weight], { c: [[0, k], [1, k]] }, ["平均", "個数"]));
  return mean[k];
}

export const card: Card = {
  id: "t-digest",
  name: "t-digest",
  category: "データ構造",
  sub: "確率的・キャッシュ構造",
  cost: "O(n log k)",
  summary: "流れてくる値を、両端ほど細かい塊にまとめ、99% の値などを小さい場所で見積もる。",
  about: [
    "「応答時間の 99% は何ミリ秒以下か」を知りたいが、全部の値は残せない。平均だけ持つ塊にまとめるとき、真ん中は大きく、両端は小さくすれば、知りたい端の方がよく当たる。2013 年ごろに作られ、監視の道具に広く使われている。",
  ],
  steps: [
    "値を並べ、左から塊にまとめる",
    "塊の大きさの上限を、端では小さく、真ん中では大きくする",
    "聞かれた割合の場所を、塊の重さを足しながら探す",
  ],
  traits: [
    "精度: 端に近いほど正確",
    "合わせる: 別々の計算機で作った塊を、あとで 1 つにできる",
  ],
  legend: { d: "塊の平均", c: "答えの塊" },
  big: true,
  input: () => [60, 5, 90],
  main: tdigest,
  check: (out: float) => Math.abs(out - (() => { let s = 2026; const v = range(60).map(() => { s = (s * 16807) % 2147483647; return ((s % 100) * (s % 100)) / 100; }); return sorted(v)[53]; })()) < 10,
};
