import { $, Table, range, type Card, type int } from "../kit.ts";

function centipede(stop: int[][], last: int[]): int {
  const n = stop.length;
  let after = [...last], end = n;
  const $ch = range(n).map(() => "?");
  for (let i = n - 1; i >= 0; i--) {
    const who = i % 2;
    const take = stop[i][who] >= after[who];
    const $old = after;
    if (take) {
      after = stop[i];
      end = i;
    }
    $ch[i] = take ? "取る" : "続ける";
    $(`${i + 1} 番目に選ぶのは${who ? "B" : "A"}。取れば ${stop[i][who]}、続ければ ${$old[who]} になる。${take ? "取って終わる" : "続ける"}。`, Table("取って終わったときの得", [[...stop.map((v) => v[0]), last[0]], [...stop.map((v) => v[1]), last[1]], [...$ch, "終"]], { c: [[who, i]], p: [[who, take ? end === i ? n : end : end]], s: range(n).filter((k) => $ch[k] === "取る").map((k) => [2, k]), d: range(n).filter((k) => $ch[k] === "続ける").map((k) => [2, k]) }, ["A の得", "B の得", "選び方"], [...range(1, n + 1).map((k) => `${k} 番目`), "最後まで"]));
  }
  $(`先を読むと、${end + 1} 番目の人がすぐに取る。最後まで続ければ、2 人とももっと得だったのに。`, Table("取って終わったときの得", [[...stop.map((v) => v[0]), last[0]], [...stop.map((v) => v[1]), last[1]], [...$ch, "終"]], { s: [[0, end], [1, end], [2, end]], p: [[0, n], [1, n]] }, ["A の得", "B の得", "選び方"], [...range(1, n + 1).map((k) => `${k} 番目`), "最後まで"]));
  return end;
}

export const card: Card = {
  id: "backward-induction-centipede",
  name: "後ろ向き帰納法",
  category: "ゲーム",
  sub: "数理ゲーム理論",
  cost: "O(局面の数)",
  summary: "最後の人の選び方から決め、1 つずつ前へさかのぼって、全員が先を読んだときの行動を求める。",
  about: [
    "順番に選んでいくゲームでは、最後の人が何をするかは簡単に分かる。それが分かれば、1 つ前の人の選び方も決まる。1913 年のツェルメロのチェスの論文以来の考え方。1981 年のムカデゲームでは、協力すれば大きく得なのに、先を読むと初手で終わるという、直観に反する結果になる。",
  ],
  steps: [
    "最後の人が、得の多い方を選ぶ",
    "その結果を前提に、1 つ前の人が選ぶ",
    "初めまでさかのぼる",
  ],
  traits: [
    "計算量: 局面を 1 回ずつ見るだけ",
    "実験では: 人は、しばらく協力してから裏切ることが多い",
  ],
  legend: { c: "いま決めた人", s: "取って終わる", d: "続ける", p: "後で起こる結果" },
  input: () => [[[4, 1], [2, 8], [16, 4], [8, 32], [64, 16]], [32, 128]],
  main: centipede,
  check: (out: int) => out === 0,
};
