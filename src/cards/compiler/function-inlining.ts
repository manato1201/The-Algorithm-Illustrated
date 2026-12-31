import { $, Graph, Table, type Card, type int } from "../kit.ts";

function inlining(size: int[], calls: int[][], small: int, limit: int): int[] {
  // size は命令の数。calls は [呼ぶ関数, 呼ばれる関数]。呼び出しは 1 命令
  const now = [...size], n = size.length;
  const $n = ["足す", "二乗", "再帰", "長さ", "本体"], $did: number[][] = [], $no: number[] = [], $e = calls.map(([u, v]) => [u, v] as [number, number]).filter(([u, v]) => u !== v), $see = (say: string, k: number) => $(say, Graph("呼び出し(下は命令の数)", n, $e, { c: k >= 0 ? calls[k][1] : [], d: k < 0 ? 4 : [] }, { d: $e.flatMap((e, i) => ($did.some((q) => q[0] === e[0] && q[1] === e[1]) ? [i] : [])), s: $e.flatMap((e, i) => ($no.some((q) => calls[q][0] === e[0] && calls[q][1] === e[1]) ? [i] : [])) }, { dir: true, names: $n, sub: now.map(String), xy: [[0.15, 0.85], [0.42, 0.85], [0.85, 0.45], [0.2, 0.45], [0.5, 0.1]] }), Table("判断", calls.map(([u, v], i) => [`${$n[u]} → ${$n[v]}`, now[v], $did.some((q) => q[2] === i) ? "埋め込む" : $no.includes(i) ? "呼び出す" : ""]), { c: k >= 0 ? [[k, 0]] : [], d: $did.map((q) => [q[2], 2]), s: $no.map((q) => [q, 2]) }, undefined, ["呼び出し", "中身の大きさ", "判断"]));
  // 内側の呼び出しから順に決める
  const order = [2, 0, 1, 4, 3, 5];
  for (const k of order) {
    const u = calls[k][0], v = calls[k][1];
    const ok = u !== v && now[v] <= small && now[u] + now[v] - 1 <= limit;
    if (ok) {
      now[u] += now[v] - 1;
      const $a = $did.push([u, v, k]);
    } else {
      const $a = $no.push(k);
    }
    $see(ok ? `「${$n[u]}」の中の「${$n[v]}」は ${now[v]} 命令と小さい。中身に置きかえる。` : u === v ? `「${$n[u]}」は自分自身を呼ぶ。置きかえてもまた呼び出しが残るので、やめる。` : `「${$n[v]}」は ${now[v]} 命令と大きい。命令が増えすぎるので、呼び出しのまま。`, k);
  }
  $see(`本体は ${size[4]} 命令から ${now[4]} 命令に増えたが、呼び出しは ${$did.filter((q) => q[0] === 4).length} 回減った。`, -1);
  return now;
}

export const card: Card = {
  id: "function-inlining",
  name: "関数の埋め込み(インライン展開)",
  category: "コンパイラ・構文解析",
  sub: "コード生成・最適化",
  cost: "O(呼び出しの数)",
  summary: "小さな関数の呼び出しを、中身そのものに置きかえる。呼び出しの手間が消え、その場でさらに計算をまとめられる。",
  about: [
    "関数に分けると読みやすいが、呼ぶたびに引数を渡して戻る手間がかかる。小さい関数では、中身よりその手間の方が大きい。そこで 1950 年代の Fortran の時代から、呼び出しを中身に置きかえる工夫が使われてきた。やりすぎると命令が増えて、かえって遅くなるので、大きさで判断する。",
  ],
  steps: [
    "呼び出しごとに、中身の大きさと、呼び出しの手間を比べる",
    "得なら、呼び出しを中身に置きかえる",
    "自分自身を呼ぶ関数は、置きかえない",
    "増えすぎる前に止める",
  ],
  traits: [
    "おまけの効果: 引数が決まった数なら、その場で計算を終えられる",
  ],
  legend: { c: "いま調べる呼び出し", d: "埋め込んだ関数", s: "埋め込まない関数" },
  input: () => [[2, 3, 12, 6, 30], [[4, 1], [4, 0], [3, 0], [4, 2], [2, 2], [4, 3]], 5, 45],
  main: inlining,
  check: (out: int[]) => out[4] === 33 && out[3] === 7,
};
