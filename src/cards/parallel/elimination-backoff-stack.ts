import { $, Cells, Table, lists, nextRand, range, sortAsc, type Card, type int } from "../kit.ts";

function elimination(want: int[], room: int, seed: int): int {
  // 0 は「取る」、それ以外は「その数を積む」
  let live = range(want.length), s = seed, direct = 0;
  const stack: int[] = [9];
  $("たくさんの人が、同時に 1 つのスタックを使おうとする。", Cells("やりたいこと(+ は積む)", want.map((w) => (w ? `+${w}` : "取る"))), Cells("スタック", stack));
  while (live.length > 0) {
    const next: int[] = [], slot: int[][] = lists(room);
    const first = live[0];
    let $got = "";
    if (want[first] > 0) stack.push(want[first]);
    else if (stack.length > 0) {
      const v = stack.pop()!;
      $got = String(v);
    }
    for (let k = 1; k < live.length; k++) {
      s = nextRand(s);
      slot[Math.floor(s / 16) % room].push(live[k]);
    }
    const $pair: number[] = [];
    for (const q of slot) {
      let give = -1, take = -1;
      for (const i of q) {
        if (want[i] > 0 && give < 0) give = i;
        if (want[i] === 0 && take < 0) take = i;
      }
      const met = give >= 0 && take >= 0;
      if (met) {
        direct++;
        $pair.push(give, take);
      }
      for (const i of q) {
        if (!met || (i !== give && i !== take)) next.push(i);
      }
    }
    sortAsc(next);
    $(`${first} 番がスタックに${want[first] ? `${want[first]} を積む` : `触り、${$got} を取る`}。残りは待ち合わせ場所へ。${$pair.length ? `${$pair.length / 2} 組が出会い、直接手渡しした。` : "出会いはなかった。"}`, Cells("やりたいこと(+ は積む)", want.map((w) => (w ? `+${w}` : "取る")), { c: first, d: $pair, p: next }), Cells("スタック", stack, { c: want[first] ? stack.length - 1 : -1 }), Table("待ち合わせ場所", slot.map((q) => [q.map((i) => `${i} 番`).join("・")]), {}, range(room).map((i) => `場所 ${i}`)), { 手渡しの回数: direct });
    live = next;
  }
  return direct;
}

export const card: Card = {
  id: "elimination-backoff-stack",
  name: "消し合いによる退避",
  category: "並行処理・並列アルゴリズム",
  sub: "ロックフリー構造・分散協調",
  cost: "平均 O(1)",
  summary: "積む人と取る人が出会ったら、スタックに触らずに直接手渡しして、混雑を減らす。",
  about: [
    "みんなが 1 つのスタックの先頭を取り合うと、人数が増えるほど遅くなる。2004 年、ヘンドラーたちは「積むと取るが出会えば、打ち消し合って何もなかったのと同じ」ことに注目した。失敗した人を待ち合わせ場所へ送ると、混むほど出会いやすく、逆に速くなる。",
  ],
  steps: [
    "まず、スタックの先頭の書きかえを試す",
    "失敗したら、待ち合わせ場所の 1 つをくじで選ぶ",
    "積む人と取る人が出会えば手渡し。出会わなければやり直す",
  ],
  traits: [
    "長所: 混んでいるほど、手渡しが増える",
    "正しさ: 積んだ直後に取ったのと同じ結果になる",
  ],
  legend: { c: "スタックを書きかえた", d: "手渡しした組", p: "やり直す人" },
  model: "同じ時刻には 1 人だけがスタックを書きかえられる、としたモデルです。",
  big: true,
  input: () => [[1, 2, 0, 3, 0, 4, 0, 0, 5, 0, 6, 0], 3, 3],
  main: elimination,
  check: (out: int) => out >= 1,
};
