import { $, Seq, type Card, type int, type bool } from "../kit.ts";

function powMod(a: int, e: int, p: int): int {
  let r = 1;
  for (let i = 0; i < e; i++) r = (r * a) % p;
  return r;
}
function schnorr(p: int, q: int, g: int, secret: int, k: int, message: int): bool {
  const y = powMod(g, secret, p);
  $(`署名する人は、秘密 ${secret} から公開の値 ${y} を作って配る。`, Seq("やりとり", ["署名する人", "確かめる人"], [[0, 1, `公開の値 ${y}`, "c"]]), { p: p, q: q, g: g });
  const r = powMod(g, k, p);
  $(`使い捨ての乱数 ${k} から R = ${r} を作る。`, { R: r });
  const e = (message * 5 + r) % q;
  $(`文と R をハッシュ関数に入れて、問い e = ${e} を作る。`, { e: e });
  const s = (k + e * secret) % q;
  $(`s = ${k} + ${e} × ${secret} を ${q} で割った余りの ${s}。(R, s) が署名。`, Seq("やりとり", ["署名する人", "確かめる人"], [[0, 1, `公開の値 ${y}`, "i"], [0, 1, `文 ${message}、R=${r}、s=${s}`, "c"]]), { s: s });
  const left = powMod(g, s, p), right = (r * powMod(y, e, p)) % p;
  $(`gˢ = ${left}、R × yᵉ = ${right}。等しいので、秘密を知る人の署名だと分かる。`, Seq("やりとり", ["署名する人", "確かめる人"], [[0, 1, `公開の値 ${y}`, "i"], [0, 1, `文 ${message}、R=${r}、s=${s}`, "i"], [1, 1, `${left} = ${right}`, "d"]]));
  return left === right;
}

export const card: Card = {
  id: "schnorr-signature",
  name: "シュノア署名",
  category: "数論・暗号",
  sub: "暗号・鍵交換",
  cost: "O(log q)",
  summary: "秘密の数を見せずに、それを知っていることを文と結び付けて示す電子署名。",
  about: [
    "「秘密を知っている」と示したいが、秘密は見せたくない。乱数で覆い隠した式を相手の問いに合わせて返せば、答えが合うかだけを確かめられる。問いを文のハッシュ値にすると署名になる。短くて、足し合わせられるのが特長。",
  ],
  steps: [
    "秘密 x に対し、公開の値 y = gˣ を配っておく",
    "使い捨ての乱数 k で R = gᵏ を作る",
    "文と R のハッシュ値 e を求め、s = k + ex を計算する",
    "確かめる側は gˢ と R·yᵉ が等しいかを見る",
  ],
  traits: [
    "安全さ: 離散対数が難しいことによる",
    "注意: k を 2 回使うと、秘密が計算できてしまう",
    "足し合わせ: 何人分もの署名を 1 つにまとめられる",
  ],
  legend: { c: "いま計算した値", d: "確かめて等しい" },
  model: "動きを追えるように、小さい数と簡単なハッシュ関数を使っている。",
  input: () => [23, 11, 4, 7, 5, 9],
  main: schnorr,
  check: (out: bool) => out === true,
};
