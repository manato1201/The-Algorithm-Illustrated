import { $, Heat, f, grid, maxOf, nextRand, sum, type Card, type int, type float } from "../kit.ts";

function lenia(n: int, steps: int, seed: int): float[][] {
  let a = grid(n, n, 0.0), s = seed;
  for (let r = 4; r < 12; r++) {
    for (let c = 4; c < 12; c++) {
      s = nextRand(nextRand(s));
      a[r][c] = (s % 1000) / 1000;
    }
  }
  const ring = grid(7, 7, 0.0);
  let all = 0.0;
  for (let y = 0; y < 7; y++) {
    for (let x = 0; x < 7; x++) {
      const d = Math.hypot(y - 3, x - 3) / 3.5;
      if (d > 0 && d < 1) ring[y][x] = Math.exp(-Math.pow(d - 0.5, 2) / 0.045);
      all += ring[y][x];
    }
  }
  for (let t = 0; t <= steps; t++) {
    const $m = Math.max(...a.flat());
    if (t % 2 === 0) $(t === 0 ? "真ん中に、でたらめな濃さを置く。" : `${t} 歩目。近所の平均が 0.3 に近い所だけが育つ。濃さの合計は ${f(sum(a.flat()), 1)}。`, Heat("濃さ", a.map((r) => r.map((v) => +v.toFixed(2))), { c: $m > 0 ? a.flatMap((r, y) => r.flatMap((v, x) => (v > $m * 0.97 ? [[y, x]] : []))).slice(0, 6) : [] }, 0, 1), { 歩: t });
    const next = grid(n, n, 0.0);
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        let u = 0.0;
        for (let y = 0; y < 7; y++) {
          for (let x = 0; x < 7; x++) u += ring[y][x] * a[(r + y - 3 + n) % n][(c + x - 3 + n) % n];
        }
        const g = 2 * Math.exp(-Math.pow(u / all - 0.3, 2) / 0.0128) - 1;
        next[r][c] = Math.max(0, Math.min(1, a[r][c] + 0.2 * g));
      }
    }
    a = next;
  }
  return a;
}

export const card: Card = {
  id: "lenia-continuous-life",
  name: "レニア(なめらかなライフゲーム)",
  category: "シミュレーション・群知能",
  sub: "セルオートマトン",
  cost: "1 歩が O(マス × 近所)",
  summary: "生き死にを 0〜1 のなめらかな値に、近所の数え方を輪の形の重みに替えた、生き物のような模様が動き出す仕組み。",
  about: [
    "ライフゲームは、マスも時間も生き死にも、とびとびの世界。2018 年、チャンは、それを全部なめらかにした「レニア」を発表し、泳いだり回ったりする、顕微鏡の中の生き物のような形を何百種類も見つけた。簡単な決まりから、生き物らしさがどこまで生まれるかを探る研究になっている。",
  ],
  steps: [
    "マスごとに、輪の形の重みで近所の値を平均する",
    "平均が「ちょうどよい値」に近ければ増やし、外れれば減らす",
    "その変化を少しだけ足し、0〜1 に収める",
    "くり返す",
  ],
  traits: [
    "ライフゲームとの関係: 値を 0 と 1、輪を周り 8 マスにすると元に戻る",
  ],
  legend: { c: "いちばん濃いマス" },
  big: true,
  input: () => [16, 24, 5],
  main: lenia,
  check: (out: float[][]) => maxOf(out.flat()) <= 1 && sum(out.flat()) > 3,
};
