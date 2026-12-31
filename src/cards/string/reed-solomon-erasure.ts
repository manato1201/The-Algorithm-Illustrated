import { $, Cells, eq, mod, range, type Card, type int } from "../kit.ts";

function inverse(a: int, p: int): int {
  let r = 1;
  for (let i = 0; i < p - 2; i++) r = (r * a) % p;
  return r;
}
function valueAt(xs: int[], ys: int[], x: int, p: int): int {
  let total = 0;
  for (let i = 0; i < xs.length; i++) {
    let up = ys[i], down = 1;
    for (let j = 0; j < xs.length; j++) {
      if (j === i) continue;
      up = (up * mod(x - xs[j], p)) % p;
      down = (down * mod(xs[i] - xs[j], p)) % p;
    }
    total = (total + up * inverse(down, p)) % p;
  }
  return total;
}
function reedSolomon(data: int[], n: int, p: int, lost: int[]): int[] {
  const k = data.length, sent = [...data];
  $("データの 4 個を、曲線の上の点と見る。", Cells("送る値", sent, { d: range(k) }));
  for (let x = k; x < n; x++) {
    sent.push(valueAt(range(k), data, x, p));
    $(`同じ曲線の ${x} 番の値 ${sent[x]} を足した。`, Cells("送る値", sent, { d: range(k), p: range(x + 1).filter((i) => i >= k) }));
  }
  const xs: int[] = [], ys: int[] = [];
  for (let x = 0; x < n; x++) {
    if (!lost.includes(x)) {
      xs.push(x);
      ys.push(sent[x]);
    }
  }
  $(`${lost.join("・")} 番が欠けた。残りは ${xs.length} 個で、ちょうど曲線が決まる。`, Cells("届いた値", sent.map((v, i) => (lost.includes(i) ? "?" : v)), { s: lost }));
  const out: int[] = [];
  for (let x = 0; x < k; x++) {
    out.push(valueAt(xs, ys, x, p));
    $(`残った点の曲線から、${x} 番の値 ${out[x]} を計算した。`, Cells("戻したデータ", out, { d: range(x + 1) }));
  }
  return out;
}

export const card: Card = {
  id: "reed-solomon-erasure",
  name: "リード・ソロモン符号",
  category: "文字列",
  sub: "回文・圧縮その他",
  cost: "O(k²)",
  summary: "データを多項式の値として余分に送り、いくつか欠けても残りから戻す。",
  about: [
    "CD に傷があっても音が出て、QR コードが汚れても読めるのは、この符号のおかげ。k 個の点を通る k − 1 次の曲線は 1 本に決まる。だから曲線の上の点を多めに送っておけば、どれが欠けても、残った k 個から曲線を作り直せる。",
  ],
  steps: [
    "データ k 個を、曲線の上の k 個の点と見る",
    "同じ曲線の上の点を、余分に計算して足す",
    "欠けたら、残った k 個の点から曲線を求め、欠けた場所の値を計算する",
  ],
  traits: [
    "余りの世界で計算: 小数の誤差が出ない",
    "欠けた場所が分かるとき: 余分な点の数だけ直せる。分からないときはその半分",
    "使いどころ: QR コード、CD、衛星通信、ディスクの RAID6",
  ],
  legend: { d: "データ", p: "余分に足した点", s: "欠けた点" },
  input: () => [[3, 1, 4, 1], 7, 101, [1, 3, 6]],
  main: reedSolomon,
  check: (out: int[], data: int[]) => eq(out, data),
};
