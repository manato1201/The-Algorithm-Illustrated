import { $, Table, copy2, eq, fill, maxOf, range, type Card, type int } from "../kit.ts";

function numberGuess(secret: int[]): int[][] {
  let cand: int[][] = [];
  const out: int[][] = [];
  for (let a = 1; a <= 5; a++) {
    for (let b = 1; b <= 5; b++) {
      for (let c = 1; c <= 5; c++) {
        if (a !== b && b !== c && a !== c) cand.push([a, b, c]);
      }
    }
  }
  const all = copy2(cand);
  const $rows: string[][] = [], $eq = (x: number[], y: number[]) => x.join() === y.join(), $see = (say: string, g: number[], done: boolean) => $(say, Table("候補(60 通り)", range(6).map((r) => range(10).map((c) => all[r * 10 + c].join(""))), { [done ? "d" : "p"]: all.flatMap((x, i) => (cand.some((y) => $eq(x, y)) && !$eq(x, g) ? [[Math.floor(i / 10), i % 10]] : [])), c: all.flatMap((x, i) => ($eq(x, g) ? [[Math.floor(i / 10), i % 10]] : [])) }), Table("手と返事", range(5).map((k) => $rows[k] ?? ["", "", "", ""]), { c: $rows.length ? [[$rows.length - 1, 0]] : [] }, undefined, ["手", "場所も合う", "数だけ合う", "残り"]));
  while (true) {
    let pick = 0, least = 1000;
    for (let i = 0; i < cand.length; i++) {
      const many = fill(16, 0);
      for (const s of cand) {
        let hit = 0, blow = 0;
        for (let p = 0; p < 3; p++) {
          for (let q = 0; q < 3; q++) {
            if (cand[i][p] === s[q]) {
              if (p === q) hit++;
              else blow++;
            }
          }
        }
        many[hit * 4 + blow]++;
      }
      const worst = maxOf(many);
      if (worst < least) {
        least = worst;
        pick = i;
      }
    }
    const g = [...cand[pick]];
    out.push([...g]);
    $see(`残り ${cand.length} 通り。${g.join("")} なら、どんな返事でも残りは ${least} 通り以下。これを選ぶ。`, g, false);
    let h = 0, b = 0;
    for (let p = 0; p < 3; p++) {
      for (let q = 0; q < 3; q++) {
        if (g[p] === secret[q]) {
          if (p === q) h++;
          else b++;
        }
      }
    }
    const next: int[][] = [];
    for (const s of cand) {
      let hit = 0, blow = 0;
      for (let p = 0; p < 3; p++) {
        for (let q = 0; q < 3; q++) {
          if (g[p] === s[q]) {
            if (p === q) hit++;
            else blow++;
          }
        }
      }
      if (hit === h && blow === b) next.push([...s]);
    }
    cand = next;
    const $a = $rows.push([g.join(""), String(h), String(b), String(cand.length)]);
    $see(h === 3 ? `3 つとも場所まで合った。答えは ${g.join("")}。` : `返事は「場所も合う ${h}、数だけ合う ${b}」。同じ返事になる ${cand.length} 通りだけを残す。`, g, true);
    if (h === 3) break;
  }
  return out;
}

export const card: Card = {
  id: "bulls-and-cows-solver",
  name: "数当て(残る候補をいちばん減らす)",
  category: "ゲーム",
  sub: "ゲームAI・意思決定",
  cost: "1 手が O(候補²)",
  summary: "「場所も合う数」と「数だけ合う数」の返事から、あり得る答えをしぼる。最悪の場合に残る候補が最も少ない手を選ぶ。",
  about: [
    "紙と鉛筆で遊ぶ「ヒット・アンド・ブロー」は 100 年以上前からあり、1970 年に、色のピンを使うマスターマインドとして売り出された。1977 年、クヌースは、残る候補の最悪の数をいちばん小さくする手を選べば、必ず 5 手以内に当てられることを示した。返事の情報を使い切る、考え方の見本。",
  ],
  steps: [
    "あり得る答えを全部並べる",
    "それぞれの手について、返事ごとに残る候補の数を数える",
    "最悪の数がいちばん小さい手を選ぶ",
    "返事に合わない候補を消す",
    "候補が 1 つになるまでくり返す",
  ],
  traits: [
    "別の選び方: 平均の残りを減らす、情報量を最大にする",
    "本家: 6 色 4 本なら、最悪でも 5 手",
  ],
  legend: { c: "選んだ手", d: "残った候補", s: "消えた候補" },
  model: "数は 1〜5 から、違う 3 つを並べる小さな形。",
  input: () => [[4, 2, 5]],
  main: numberGuess,
  check: (out: int[][], secret: int[]) => eq(out[out.length - 1], secret) && out.length <= 5,
};
