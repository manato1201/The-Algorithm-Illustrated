import { $, Table, f, fill, near, range, type Card, type int, type float } from "../kit.ts";

function gae(r: int[], v: float[], gamma: float, lambda: float): float[] {
  const n = r.length, out = fill(n, 0.0);
  let a = 0.0;
  const $d: (string | null)[] = r.map(() => null), $o: (string | null)[] = r.map(() => null);
  for (let t = n - 1; t >= 0; t--) {
    const next = t + 1 < n ? v[t + 1] : 0.0;
    const d = r[t] + gamma * next - v[t];
    const $a = a;
    $d[t] = f(d);
    $(`時刻 ${t}。ずれは ${r[t]} + ${gamma} × ${next} − ${v[t]} = ${f(d)}。`, Table("時刻ごと", [r, v, $d, $o], { c: [[0, t], [1, t], [2, t]], ...(t + 1 < n ? { p: [[1, t + 1]] } : {}) }, ["得", "価値の予想", "ずれ δ", "よさ A"], range(n).map((i) => `${i}`)));
    a = d + gamma * lambda * a;
    out[t] = a;
    $o[t] = f(a);
    $(`よさ = ${f(d)} + ${f(gamma * lambda)} × ${f($a)} = ${f(a)}。${a > 0 ? "この行動は増やす。" : "この行動は減らす。"}`, Table("時刻ごと", [r, v, $d, $o], { d: [[3, t]], ...(t + 1 < n ? { p: [[3, t + 1]] } : {}), c: [[2, t]] }, ["得", "価値の予想", "ずれ δ", "よさ A"], range(n).map((i) => `${i}`)));
  }
  return out;
}

export const card: Card = {
  id: "generalized-advantage-estimation",
  name: "GAE(一般化アドバンテージ推定)",
  category: "強化学習",
  sub: "方策勾配法",
  cost: "O(歩数)",
  summary: "後ろから 1 回たどるだけで、1 歩先の予想から最後までの合計まで、すべての見方を重み付きで混ぜる。",
  about: [
    "行動のよさを「1 歩先の予想」で測るとかたより、「最後までの合計」で測ると揺れが大きい。2015 年、シュルマンたちは、すべての歩数の見方を λ の割合で混ぜれば、後ろから足していくだけで計算できると示した。いまの方策勾配法の多くが、この計算を使っている。",
  ],
  steps: [
    "各時刻の「ずれ」 δ = r + γV(次) − V(いま) を求める",
    "後ろから A = δ + γλA(次) と計算する",
    "A が正なら、その行動を増やす",
  ],
  traits: [
    "λ = 0: 1 歩先だけを見る(かたよるが、揺れない)",
    "λ = 1: 最後まで全部を足す(かたよらないが、揺れる)",
  ],
  legend: { c: "いまの時刻", p: "後ろから来た分", d: "求まったよさ" },
  input: () => [[0, 1, 0, 0, 2, 0, 5], [1, 1.5, 1, 1.5, 3, 3, 4], 0.9, 0.8],
  main: gae,
  check: (out: float[]) => near(out[6], 1, 1e-9) && near(out[5], 0 + 0.9 * 4 - 3 + 0.72 * out[6], 1e-9),
};
