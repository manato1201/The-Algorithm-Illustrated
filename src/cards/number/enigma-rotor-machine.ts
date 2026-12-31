import { $, Cells, Plane, eq, range, type Card, type int, type Pt } from "../kit.ts";

function enigma(msg: int[], rotor: int[][], mirror: int[]): int[] {
  const out: int[] = [], turn = [0, 0];
  const $l = "ABCDEFGH";
  for (const x of msg) {
    turn[0] = (turn[0] + 1) % 8;
    if (turn[0] === 0) turn[1] = (turn[1] + 1) % 8;
    let v = x;
    const $way = [v];
    for (let r = 0; r < 2; r++) {
      v = (rotor[r][(v + turn[r]) % 8] - turn[r] + 8) % 8;
      const $a = $way.push(v);
    }
    v = mirror[v];
    const $b = $way.push(v);
    for (let r = 1; r >= 0; r--) {
      let k = 0;
      while (rotor[r][k] !== (v + turn[r]) % 8) k++;
      v = (k - turn[r] + 8) % 8;
      const $a = $way.push(v);
    }
    out.push(v);
    const $x = [3, 2, 1, 1, 2, 3], $pt = $way.map((q, i) => [$x[i], q + (i > 2 ? 0.25 : 0)] as Pt);
    $(`円盤を 1 つ回して「${$l[x]}」を打つ。${$way.map((q) => $l[q]).join(" → ")} と進み、「${$l[v]}」が光る。`, Plane("電気の道(右の列から入り、反射板で折り返す)", { box: [0, -0.6, 3.6, 7.8], line: { i: [1, 2, 3].map((a) => [[a, 0], [a, 7.2]] as Pt[]), p: [[...$pt.slice(0, 3), [0.5, $pt[2][1]], [0.5, $pt[3][1]], ...$pt.slice(3)]] }, pt: { c: [$pt[0]], d: [$pt[5]] }, text: range(8).map((k) => [3.25, k, $l[k]] as [number, number, string]) }), Cells("打った文字", msg.map((q) => $l[q]), { c: out.length - 1 }), Cells("出た文字", msg.map((_, k) => (k < out.length ? $l[out[k]] : "")), { d: range(out.length) }), { 円盤の向き: turn.join("・") });
  }
  return out;
}

export const card: Card = {
  id: "enigma-rotor-machine",
  name: "エニグマ(回る円盤の暗号機)",
  category: "数論・暗号",
  sub: "暗号・鍵交換",
  cost: "O(文字数)",
  summary: "円盤の配線で文字を入れ替え、1 文字ごとに円盤を回すので、同じ文字でも毎回違う文字になる。反射板のおかげで、同じ設定で打つと元に戻る。",
  about: [
    "1918 年にシェルビウスが発明し、第二次大戦でドイツ軍が使った。設定の数はとても多かったが、反射板のせいで「文字が自分自身になることはない」という弱点があった。ポーランドのレイェフスキや、イギリスのチューリングたちがそこを突いて破り、戦争を縮めたと言われる。",
  ],
  steps: [
    "文字を打つたびに、右の円盤を 1 つ回す",
    "円盤を右から左へ通り、反射板で折り返す",
    "同じ円盤を、左から右へ戻る",
    "出た文字を書く。同じ設定で打ち直すと元に戻る",
  ],
  traits: [
    "弱点: 文字は、決して自分自身にならない",
  ],
  legend: { c: "打った文字", p: "通った道", d: "出た文字" },
  model: "文字を 8 つ、円盤を 2 枚にした小さな形。",
  input: () => [[0, 0, 0, 1, 2, 3, 7, 0], [[3, 5, 0, 6, 1, 7, 2, 4], [6, 2, 5, 0, 7, 4, 1, 3]], [4, 6, 5, 7, 0, 2, 1, 3]],
  main: enigma,
  check: (out: int[], msg: int[], rotor: int[][], mirror: int[]) => out.every((v, i) => v !== msg[i]) && eq(enigma(out, rotor, mirror), msg),
};
