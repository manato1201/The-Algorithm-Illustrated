import { $, Table, f, range, type Card, type int } from "../kit.ts";

function wiener(e: int, n: int): int {
  let a = e, b = n, h0 = 0, h1 = 1, k0 = 1, k1 = 0;
  const $r: (string | number)[][] = [];
  while (b > 0) {
    const q = Math.floor(a / b), t = a - q * b, h = q * h1 + h0, k = q * k1 + k0;
    a = b;
    b = t;
    h0 = h1;
    h1 = h;
    k0 = k1;
    k1 = k;
    let found = false;
    let $why = "使えない";
    if (h > 0 && (e * k - 1) % h === 0) {
      const phi = Math.floor((e * k - 1) / h), s = n - phi + 1, dd = s * s - 4 * n;
      $why = "整数にならない";
      if (dd >= 0) {
        const r = Math.floor(Math.sqrt(dd) + 0.5);
        if (r * r === dd && (s + r) % 2 === 0) {
          found = true;
          $why = `${(s + r) / 2} × ${(s - r) / 2}`;
        }
      }
    } else if (h > 0) $why = "割り切れない";
    const $q = $r.push([q, `${h}/${k}`, f(h / k, 5), $why]);
    $(`連分数の次の項は ${q}。分数 ${h}/${k} を試す。${found ? `n = ${$why} と分解できた。秘密の鍵は ${k}。` : $why === "整数にならない" ? "2 次方程式の答えが整数にならない。" : `${$why}。`}`, Table("連分数の途中の分数", $r, { [found ? "d" : "c"]: range(4).map((i) => [$r.length - 1, i]), s: range($r.length - 1).map((i) => [i, 3]) }, undefined, ["項", "k/d", "値", "結果"]), { "e ÷ n": f(e / n, 5) });
    if (found) return k;
  }
  return -1;
}

export const card: Card = {
  id: "wiener-attack",
  name: "ウィーナーの攻撃(短すぎる秘密の鍵)",
  category: "数論・暗号",
  sub: "暗号・鍵交換",
  cost: "O(log n)",
  summary: "RSA の秘密の鍵が小さすぎると、公開された 2 つの数の割り算を連分数にするだけで、鍵が見つかってしまう。",
  about: [
    "復号を速くするために、秘密の鍵を小さくしたくなる。1990 年、ウィーナーは、鍵が n の 4 乗根の 3 分の 1 より小さいと、公開の数 e ÷ n が「k ÷ d」にとても近くなり、連分数の途中の分数に必ず現れることを示した。速さのための手抜きが、どれほど危ないかを教える有名な例。",
  ],
  steps: [
    "e ÷ n を連分数に開く",
    "途中で出てくる分数 k/d を、順に試す",
    "(e × d − 1) ÷ k が割り切れるか調べる",
    "そこから p + q を出し、2 次方程式で p と q が整数になれば当たり",
  ],
  traits: [
    "防ぎ方: 秘密の鍵を、十分に大きくする",
    "いまの RSA: 計算を分ける別の方法で、安全に速くしている",
  ],
  legend: { c: "いま試す分数", s: "外れ", d: "見つかった鍵" },
  model: "学習用の小さな数で示している。",
  big: true,
  input: () => [774943, 2004767],
  main: wiener,
  check: (out: int, e: int, n: int) => out === 31 && 1399 * 1433 === n && (e * out) % (1398 * 1432) === 1,
};
