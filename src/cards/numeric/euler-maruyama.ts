import { $, Plot, curve, f, nextRand, range, series, sum, type Card, type int, type float } from "../kit.ts";

function eulerMaruyama(paths: int, steps: int, dt: float, seed: int): float {
  // 0 へ引き戻されながら揺れる動き(オルンシュタイン・ウーレンベック過程)
  const all: float[][] = [];
  let s = seed;
  for (let k = 0; k < paths; k++) {
    let x = 2.0;
    const path = [x];
    for (let i = 0; i < steps; i++) {
      s = nextRand(s);
      const u = s / 2147483647;
      s = nextRand(s);
      const z = Math.sqrt(-2 * Math.log(u)) * Math.cos((2 * Math.PI * s) / 2147483647);
      x = x - x * dt + 0.5 * Math.sqrt(dt) * z;
      path.push(x);
      if (k === 0 ? i % 5 === 4 : i === steps - 1) $(k === 0 ? `${i + 1} 歩目。0 へ戻る流れに、くじの揺れ ${f(0.5 * Math.sqrt(dt) * z)} を足す。` : `${k + 1} 本目の道。始まりは同じでも、毎回違う道になる。`, Plot("道(横は時間)", { line: { i: all.map((p) => series(p, 0, dt)), c: [series(path, 0, dt)], d: [curve((t) => 2 * Math.exp(-t), 0, steps * dt, 40)], p: k > 1 ? [series(range(steps + 1).map((j) => sum(all.map((p) => p[j])) / all.length), 0, dt)] : [] } }), { 道の数: k + 1 });
    }
    all.push(path);
  }
  let mean = 0.0;
  for (const p of all) mean += p[steps] / paths;
  return mean;
}

export const card: Card = {
  id: "euler-maruyama",
  name: "オイラー・丸山法",
  category: "数値計算",
  sub: "数値積分・微分方程式",
  cost: "1 歩が O(1)",
  summary: "ゆっくりした流れと、でたらめな揺れの両方を持つ動きを、揺れだけは刻みの平方根に比例させて 1 歩ずつ進める。",
  about: [
    "株価や、水中の細かい粒の動きは、毎回違う道をたどる。ふつうの微分方程式の解き方では、この「でたらめ」を扱えない。1955 年、丸山儀四郎は、伊藤清の考えた確率の微積分に合う形で、オイラー法を広げた方法が正しく近づくことを示した。",
  ],
  steps: [
    "流れの分: 傾き × dt を足す",
    "揺れの分: 幅 × √dt × 標準正規のくじ を足す",
    "何本もの道を作り、平均や広がりを見る",
  ],
  traits: [
    "√dt の理由: でたらめな歩みの広がりは、時間の平方根に比例する",
    "精度: 1 本の道の誤差は √dt に比例する。改良したミルシュタイン法もある",
  ],
  legend: { i: "作った道", c: "いま伸ばしている道", p: "平均", d: "本当の平均" },
  big: true,
  input: () => [8, 40, 0.1, 6],
  main: eulerMaruyama,
  check: (out: float) => Math.abs(out) < 0.5,
};
