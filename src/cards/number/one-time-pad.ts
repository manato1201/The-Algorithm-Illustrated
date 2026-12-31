import { $, Table, eq, range, type Card, type int } from "../kit.ts";

function oneTimePad(plain: int[], pad: int[]): int[][] {
  const sent: int[] = [], back: int[] = [];
  const $b = (v: number | undefined) => (v === undefined ? null : v.toString(2).padStart(8, "0"));
  const $see = (i: number, j: number) => Table("2 進数", range(plain.length).map((k) => [$b(plain[k]), $b(pad[k]), $b(sent[k]), $b(back[k])]), { c: i < 0 ? [] : [[i, 2]], d: range(j + 1).map((k) => [k, 3]) }, plain.map((v) => String.fromCharCode(v)), ["文", "鍵", "暗号文", "戻した文"]);
  $("左が送る文、右が使い捨ての鍵。", $see(-1, -1));
  for (let i = 0; i < plain.length; i++) {
    sent.push(plain[i] ^ pad[i]);
    $("ビットが同じなら 0、違えば 1 にする。", $see(i, -1));
  }
  for (let i = 0; i < sent.length; i++) back.push(sent[i] ^ pad[i]);
  $("受け取った側が同じ鍵を重ねると、もとの文に戻る。", $see(-1, plain.length - 1));
  return [sent, back];
}

export const card: Card = {
  id: "one-time-pad",
  name: "ワンタイムパッド",
  category: "数論・暗号",
  sub: "暗号・鍵交換",
  cost: "O(n)",
  summary: "文と同じ長さの、使い捨ての乱数を重ねる、理論上解けない暗号。",
  about: [
    "どんなに計算しても解けない暗号はあるのか。1949 年にシャノンが、これがそうだと証明した。どの文も、それになる鍵がちょうど 1 つずつあるので、暗号文だけでは文を絞り込めない。代わりに、文と同じ長さの鍵を先に渡しておく必要がある。",
  ],
  steps: [
    "文のビットと鍵のビットを、排他的論理和で重ねる",
    "同じ鍵をもう一度重ねると、もとに戻る",
    "使った鍵は捨てる",
  ],
  traits: [
    "条件: 鍵が本当の乱数・文と同じ長さ・一度しか使わない",
    "使い回すと: 2 つの暗号文を重ねるだけで鍵が消え、文どうしの重なりが出る",
    "いまの代用: 短い鍵から長い乱数を作るのがストリーム暗号",
  ],
  legend: { c: "いまの場所", d: "戻せた" },
  input: () => [[72, 69, 76, 76, 79], [23, 201, 88, 7, 140]],
  main: oneTimePad,
  check: (out: int[][], plain: int[]) => eq(out[1], plain) && !eq(out[0], plain),
};
