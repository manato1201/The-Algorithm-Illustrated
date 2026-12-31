import { $, Cells, range, type Card, type int, type bool } from "../kit.ts";

function extend(chain: int[], n: int, limit: int): bool {
  const last = chain[chain.length - 1];
  if (last === n) return true;
  if (chain.length > limit) return false;
  if (last * (1 << (limit + 1 - chain.length)) < n) return false;
  $(`長さの上限 ${limit}。いまの列は ${chain.join(", ")}。`, Cells("列", chain, { c: chain.length - 1 }), { 上限: limit });
  for (let i = chain.length - 1; i >= 0; i--) {
    const next = last + chain[i];
    if (next > n) continue;
    chain.push(next);
    if (extend(chain, n, limit)) return true;
    chain.pop();
  }
  return false;
}
function shortestChain(n: int): int[] {
  for (let limit = 1; limit < 12; limit++) {
    const chain: int[] = [1];
    if (extend(chain, n, limit)) {
      $(`掛け算 ${chain.length - 1} 回で ${n} 乗が作れる。2 乗の繰り返しだと 6 回。`, Cells("列", chain, { d: range(chain.length) }));
      return chain;
    }
  }
  return [];
}

export const card: Card = {
  id: "addition-chain",
  name: "加算連鎖",
  category: "数論・暗号",
  sub: "高速演算",
  cost: "指数時間(最短を探す場合)",
  summary: "x の n 乗を、できるだけ少ない掛け算で作る順番を探す。",
  about: [
    "2 乗を繰り返す方法で x¹⁵ を作ると 6 回かかるが、x³ を作って 5 乗すれば 5 回で済む。「前にある 2 つの数を足して次を作る」列の、最も短いものを探す問題になる。同じ指数を何度も使う暗号の計算で役に立つ。",
  ],
  steps: [
    "1 から始め、前にある 2 つの数の和を次に加える",
    "目標に届くまで、長さの上限を 1 ずつ増やして探す",
    "最初に見つかった列が最短",
  ],
  traits: [
    "2 乗の繰り返し: 最短とは限らない(15、23、27 など)",
    "枝を切る: いまの最大を倍にし続けても届かないなら、やめる",
    "難しさ: 目標が 1 つでも、大きな数の最短を求めるのは難しい",
  ],
  legend: { c: "いまの列", d: "見つかった最短の列" },
  input: () => [15],
  main: shortestChain,
  check: (out: int[], n: int) => out.length === 6 && out.at(-1) === n && out.every((v, i) => i === 0 || range(i).some((x) => range(i).some((y) => out[x] + out[y] === v))),
};
