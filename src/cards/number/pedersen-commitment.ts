import { $, Table, type Card, type int } from "../kit.ts";

function pedersen(p: int, g: int, h: int, order: int, m: int[], r: int[]): int {
  const seal: int[] = [];
  const $t: (string | number)[][] = [["1 つ目", m[0], r[0], ""], ["2 つ目", m[1], r[1], ""], ["合わせた物", "", "", ""]], $see = (say: string, c: number[][], q: number[][], d: number[][] = []) => $(say, Table("封筒", $t, { c, p: q, d }, undefined, ["", "値 m", "混ぜる数 r", "封筒 C"]), { 公開: `p = ${p}, g = ${g}, h = ${h}` });
  $see(`値と混ぜる数を決める。どちらもまだ秘密。`, [], [[0, 1], [0, 2], [1, 1], [1, 2]]);
  for (let i = 0; i < 2; i++) {
    let c = 1;
    for (let k = 0; k < m[i]; k++) c = (c * g) % p;
    const $a = c;
    for (let k = 0; k < r[i]; k++) c = (c * h) % p;
    seal.push(c);
    $t[i][3] = c;
    $see(`${g}^${m[i]} = ${$a} に ${h}^${r[i]} を掛けて、${p} で割った余り ${c} を渡す。`, [[i, 3]], [[i, 1], [i, 2]]);
  }
  const both = (seal[0] * seal[1]) % p, ms = (m[0] + m[1]) % order, rs = (r[0] + r[1]) % order;
  $t[2][3] = both;
  $see(`開けないまま、封筒どうしを掛ける。${seal[0]} × ${seal[1]} → ${both}。`, [[2, 3]], [[0, 3], [1, 3]]);
  $t[2][1] = ms;
  $t[2][2] = rs;
  $see(`値の合計 ${ms} と、混ぜた数の合計 ${rs} だけを見せる。`, [[2, 1], [2, 2]], [[2, 3]]);
  let c = 1;
  for (let k = 0; k < ms; k++) c = (c * g) % p;
  for (let k = 0; k < rs; k++) c = (c * h) % p;
  $see(`相手が計算し直すと ${c}。封筒の積と${c === both ? "同じ。それぞれの値を見せずに、合計だけを証明できた。" : "違う。"}`, [], [], [[2, 1], [2, 2], [2, 3]]);
  return c === both ? 1 : 0;
}

export const card: Card = {
  id: "pedersen-commitment",
  name: "ペダーセンの約束(コミットメント)",
  category: "数論・暗号",
  sub: "暗号・鍵交換",
  cost: "O(log q) 回のかけ算",
  summary: "値を封筒に入れて先に渡し、後で開けて見せる仕組み。中身は見えず、後から変えることもできない。",
  about: [
    "電話でじゃんけんをすると、後から言う方が有利になる。先に手を決めた証拠を、中身を見せずに渡せればよい。1991 年、ペダーセンは、でたらめの数を混ぜて、相手がどれだけ計算しても中身が分からない約束の作り方を示した。封筒どうしをかけると、中身の足し算になるのも便利。",
  ],
  steps: [
    "2 つの数 g と h を公開する(h が g の何乗かは、だれも知らない)",
    "値 m と、でたらめの r を選ぶ",
    "C = g^m × h^r を渡す",
    "後で m と r を見せ、相手が計算し直して確かめる",
  ],
  traits: [
    "隠せる理由: どの m にも、つじつまの合う r がある",
    "変えられない理由: 別の m と r を探すのは、離散対数を解くのと同じ難しさ",
  ],
  legend: { c: "いま計算した数", p: "使った数", d: "確かめた結果" },
  input: () => [23, 4, 9, 11, [3, 5], [7, 2]],
  main: pedersen,
  check: (out: int) => out === 1,
};
