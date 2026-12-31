import { $, Graph, Table, eq, fill, layerXY, range, str, type Card, type int, type CellMarks } from "../kit.ts";

function basicBlocks(code: str[], jump: int[]): int[] {
  const n = code.length, lead = fill(n, false), out: int[] = [];
  lead[0] = true;
  const $see = (m: CellMarks) => Table("命令", code.map((c, i) => [c, lead[i] ? "先頭" : ""]), m, range(n).map(String));
  $("最初の命令は、必ず先頭。", $see({ c: [[0, 1]] }));
  for (let i = 0; i < n; i++) {
    if (jump[i] < 0) continue;
    lead[jump[i]] = true;
    if (i + 1 < n) lead[i + 1] = true;
    $(`${i} 番は飛ぶ命令。飛び先の ${jump[i]} 番と、次の ${i + 1} 番が先頭になる。`, $see({ p: [[i, 0]], c: [[jump[i], 1], [i + 1, 1]] }));
  }
  for (let i = 0; i < n; i++) {
    if (lead[i]) out.push(i);
  }
  const $end = (k: number) => (k + 1 < out.length ? out[k + 1] : n), $e: [number, number][] = [];
  for (const $k of range(out.length)) {
    const $l = $end($k) - 1;
    if (jump[$l] >= 0) $e.push([$k, out.indexOf(jump[$l])]);
    if ($k + 1 < out.length && !code[$l].startsWith("goto")) $e.push([$k, $k + 1]);
    $(`${$l === out[$k] ? $l : `${out[$k]}〜${$l}`} 番を、まとまり B${$k} とする。`, $see({ d: range(out[$k], $l + 1).map((i) => [i, 0]) }), Graph("流れのグラフ", out.length, $e.filter(([, v]) => v <= $k), { d: range($k + 1) }, {}, { dir: true, names: out.map((_, i) => `B${i}`), xy: layerXY([[0], [1], [2, 3]]) }));
  }
  $("飛び先と続きで、まとまりをつないだ。", $see({}), Graph("流れのグラフ", out.length, $e, { d: range(out.length) }, {}, { dir: true, names: out.map((_, i) => `B${i}`), xy: layerXY([[0], [1], [2, 3]]) }));
  return out;
}

export const card: Card = {
  id: "basic-block-partition",
  name: "基本ブロックへの分割",
  category: "コンパイラ・構文解析",
  sub: "コード生成・最適化",
  cost: "O(命令の数)",
  summary: "命令の列を、途中で出入りのないまとまりに切り分け、流れのグラフを作る。",
  about: [
    "プログラムを良くするには、どの命令が必ず続けて実行されるかを知る必要がある。飛んでくる先と飛ぶ命令の直後で切れば、各まとまりの中は必ず上から下へ進む。1970 年にフランシス・アレンがまとめた流れの解析は、ここから始まる。",
  ],
  steps: [
    "最初の命令、飛び先、飛ぶ命令の次を「先頭」とする",
    "先頭から次の先頭の前までを、1 つのまとまりにする",
    "まとまりどうしを、飛び先と続きでつなぐ",
  ],
  traits: [
    "計算量: 命令の数に比例",
    "使いどころ: ほとんどすべての最適化の前準備",
  ],
  legend: { c: "先頭と分かった命令", p: "飛ぶ命令", d: "できたまとまり" },
  input: () => [["a = 0", "if a > 9 goto 5", "b = a * 2", "a = a + 1", "goto 1", "print b", "return"], [-1, 5, -1, -1, 1, -1, -1]],
  main: basicBlocks,
  check: (out: int[]) => eq(out, [0, 1, 2, 5]),
};
