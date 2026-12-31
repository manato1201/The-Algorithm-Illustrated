import { $, Bars, Plot, curve, f, nextRand, type Card, type int, type float, type Pt } from "../kit.ts";

function gillespie(steps: int, make: float, lose: float, seed: int): float {
  let s = seed, t = 0.0, n = 0, area = 0.0;
  const $p: Pt[] = [[0, 0]];
  for (let k = 0; k < steps * 10; k++) {
    const a = make, b = lose * n, all = a + b;
    s = nextRand(nextRand(s));
    const wait = -Math.log(s / 2147483647) / all;
    s = nextRand(s);
    const born = (s / 2147483647) * all < a;
    area += n * wait;
    t += wait;
    const $n = n;
    n += born ? 1 : -1;
    const $a = $p.push([t, $n]), $b = $p.push([t, n]);
    if (k < 8 || k % 8 === 0) $(`${f(wait)} 秒待って、${born ? "1 つ作られた" : "1 つこわれた"}。いまは ${n} 個。`, Plot("分子の数(横は時間)", { line: { p: [$p.slice()], i: [curve((x) => (make / lose) * (1 - Math.exp(-lose * x)), 0, 60, 40)] }, pt: { c: [[t, n]] }, box: [0, 0, 60, 18] }), Bars("起こりやすさ(作る・こわす、10 倍)", [Math.round(a * 10), Math.round(b * 10)], { c: born ? 0 : 1 }), { 時間: f(t, 1) });
  }
  return area / t;
}

export const card: Card = {
  id: "gillespie-stochastic-simulation",
  name: "ギレスピー法(反応を 1 回ずつ起こす)",
  category: "バイオインフォマティクス",
  sub: "構造予測",
  cost: "O(反応の回数)",
  summary: "分子の数が少ない反応を、「次に起こるまでの時間」と「どの反応か」の 2 つのくじで、1 回ずつ正確に進める。",
  about: [
    "濃度の式は、分子がたくさんあるときの平均でしかない。細胞の中では、ある分子が数個しかないこともあり、偶然の揺れが結果を変える。1977 年、ギレスピーは、短い時間に刻まず、次の反応へ直接とぶことで、偶然も含めて正しく計算する方法を示した。",
  ],
  steps: [
    "反応ごとの起こりやすさ(速さ)を、いまの個数から出す",
    "合計から、次に起こるまでの時間をくじで決める",
    "速さに比例して、どの反応かをくじで選ぶ",
    "個数を変えてくり返す",
  ],
  traits: [
    "多いとき: 1 回ずつでは遅い。まとめて進める近似を使う",
  ],
  legend: { c: "いま起きた反応", p: "分子の数の道", i: "平均の式の道" },
  big: true,
  input: () => [10, 1, 0.1, 5],
  main: gillespie,
  check: (out: float) => out > 2 && out < 20,
};
