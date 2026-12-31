import { $, Table, mod, type Card, type int, type bool } from "../kit.ts";

function power(a: int, e: int, n: int): int {
  let r = 1, b = a % n, k = e;
  while (k > 0) {
    if (k % 2 === 1) r = (r * b) % n;
    b = (b * b) % n;
    k = Math.floor(k / 2);
  }
  return r;
}
function jacobi(a: int, n: int): int {
  let x = a % n, m = n, sign = 1;
  while (x !== 0) {
    while (x % 2 === 0) {
      x = Math.floor(x / 2);
      if (m % 8 === 3 || m % 8 === 5) sign = -sign;
    }
    [x, m] = [m, x];
    if (x % 4 === 3 && m % 4 === 3) sign = -sign;
    x %= m;
  }
  return m === 1 ? sign : 0;
}
function solovayStrassen(n: int, bases: int[]): bool {
  const $e: (number | null)[] = bases.map(() => null), $j = [...$e];
  $(`${n} が素数かどうかを、底を替えながら調べる。`, Table("検査", [bases, $e, $j], undefined, ["底", "べき乗", "ヤコビ"]));
  for (let i = 0; i < bases.length; i++) {
    const p = power(bases[i], Math.floor((n - 1) / 2), n), j = jacobi(bases[i], n);
    $e[i] = p === n - 1 ? -1 : p;
    $(`底 ${bases[i]}: (n−1)/2 乗の余りは ${$e[i]}。`, Table("検査", [bases, $e, $j], { c: [[1, i]] }, ["底", "べき乗", "ヤコビ"]));
    $j[i] = j;
    const same = j !== 0 && mod(j, n) === p;
    $(`ヤコビ記号は ${j}。${same ? "一致したので、まだ素数かもしれない" : "食い違ったので、合成数と決まる"}。`, Table("検査", [bases, $e, $j], same ? { d: [[1, i], [2, i]] } : { s: [[1, i], [2, i]] }, ["底", "べき乗", "ヤコビ"]));
    if (!same) return false;
  }
  return true;
}

export const card: Card = {
  id: "solovay-strassen",
  name: "ソロベイ・シュトラッセン判定法",
  category: "数論・暗号",
  sub: "素数判定・素因数分解",
  cost: "O(k log³ n)",
  summary: "オイラーの基準とヤコビ記号が食い違うかを調べる、確率的な素数判定。",
  about: [
    "フェルマーの判定には、合成数なのに必ず通ってしまう数(カーマイケル数)がある。「a の (n−1)/2 乗」とヤコビ記号の両方を比べると、合成数なら底の半分以上で食い違う。1977 年、確率的な判定が実用になるきっかけになった。",
  ],
  steps: [
    "底 a を選び、a の (n−1)/2 乗を n で割った余りを求める",
    "ヤコビ記号 (a/n) を、相互法則で計算する",
    "2 つが違えば合成数。同じなら底を替えて繰り返す",
  ],
  traits: [
    "間違える確率: 1 回で 1/2 以下。20 回で約 100 万分の 1",
    "いま: 同じ手間でもっと確実なミラー・ラビン法が使われる",
    "意義: 後の公開鍵暗号で、大きな素数を探せるようになった",
  ],
  legend: { s: "食い違った底", d: "通った底" },
  input: () => [561, [50, 101, 2, 5, 7]],
  main: solovayStrassen,
  check: (out: bool) => out === false,
};
