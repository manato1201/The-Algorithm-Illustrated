import { $, Cells, eq, fill, range, type Card, type int, type Marks } from "../kit.ts";

function hamming(data: int[], broken: int): int[] {
  const w = fill(8, 0);
  w[3] = data[0];
  w[5] = data[1];
  w[6] = data[2];
  w[7] = data[3];
  const $see = (m: Marks) => Cells("1〜7 番のビット", w.slice(1), m);
  $("3・5・6・7 番にデータを入れる。", $see({ p: [0, 1, 3] }));
  for (let k = 1; k < 8; k *= 2) {
    for (let i = 1; i < 8; i++) {
      if (i !== k && (i & k) !== 0) w[k] ^= w[i];
    }
    $(`検査 ${k}: ${range(8).filter((i) => i & k).join("・")} 番の 1 の数が偶数になるようにした。`, $see({ c: range(8).filter((i) => i & k && i !== k).map((i) => i - 1), p: k - 1 }));
  }
  w[broken] ^= 1;
  $(`送る途中で、${broken} 番のビットが壊れた。`, $see({ s: broken - 1 }));
  let at = 0;
  for (let k = 1; k < 8; k *= 2) {
    let odd = 0;
    for (let i = 1; i < 8; i++) {
      if ((i & k) !== 0) odd ^= w[i];
    }
    if (odd === 1) at += k;
    $(`検査 ${k} は${odd ? "合わない。番号に足す" : "合っている"}。`, $see({ c: range(8).filter((i) => i & k).map((i) => i - 1) }), { 壊れた番号: at });
  }
  if (at > 0) w[at] ^= 1;
  $(`${at} 番を反転して、もとに戻した。`, $see({ d: at - 1 }));
  return [w[3], w[5], w[6], w[7]];
}

export const card: Card = {
  id: "hamming-code",
  name: "ハミング符号",
  category: "文字列",
  sub: "回文・圧縮その他",
  cost: "O(n)",
  summary: "検査のビットを混ぜておき、1 ビットの誤りの場所まで当てて直す。",
  about: [
    "1940 年代の計算機は、誤りを見つけると止まるだけだった。週末の計算が毎回止まることに困ったハミングが、「場所を 2 進数で答える検査」を考えた。検査に落ちた番号を足すと、壊れた場所の番号になる。",
  ],
  steps: [
    "1, 2, 4 番を検査用、ほかをデータ用にする",
    "検査 k は、番号に k のビットを持つ場所の 1 の数を偶数にする",
    "受け取ったら同じ検査をし、落ちた k を足した番号のビットを反転する",
  ],
  traits: [
    "名前: 7 ビット中 4 ビットがデータなので (7, 4) 符号",
    "直せる数: 1 ビットまで。2 ビット壊れると間違って直す",
    "使いどころ: メモリの誤り訂正(1 ビット足した形)",
  ],
  legend: { p: "検査用のビット", s: "壊れたビット", c: "検査している場所", d: "直した" },
  input: () => [[1, 0, 1, 1], 6],
  main: hamming,
  check: (out: int[], data: int[]) => eq(out, data),
};
