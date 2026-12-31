import { $, Cells, eq, range, type Card, type int } from "../kit.ts";

function pushdown(events: int[]): int[] {
  // 0 = 終わった、1 = 続ける、10 以上 = 割りこみ
  const stack = [0], out: int[] = [], $n = ["見回り", "", "追う", "よける", "扉を開ける"];
  for (const e of events) {
    if (e >= 10) stack.push(e - 10);
    if (e === 0 && stack.length > 1) stack.pop();
    const now = stack[stack.length - 1];
    out.push(now);
    $(e >= 10 ? `「${$n[now]}」が割りこんだ。いまの行動の上に積む。` : e === 0 ? `行動が終わった。取り除いて「${$n[now]}」の続きをする。` : `「${$n[now]}」を続ける。`, Cells("行動のスタック(右がいまの行動)", stack.map((s) => $n[s]), { [e === 0 ? "d" : "c"]: stack.length - 1, p: range(stack.length - 1) }), Cells("した行動", out.map((s) => $n[s][0])));
  }
  return out;
}

export const card: Card = {
  id: "pushdown-automaton-ai",
  name: "プッシュダウン式の状態機械",
  category: "キャラクターAI・空間AI",
  sub: "ビヘイビア制御",
  cost: "1 回が O(1)",
  summary: "割りこみの行動をスタックに積み、終わったら 1 つ下の行動へ自動で戻る。",
  about: [
    "ふつうの状態機械は「前に何をしていたか」を覚えていない。見回り中に扉を開けた敵が、開け終わったら見回りに戻るには、行動の組ごとに矢印を書く必要があり、数がどんどん増える。行動を積み重ねるようにすれば、「終わったら 1 つ取り除く」だけで元に戻れる。",
  ],
  steps: [
    "いちばん上の行動だけを行う",
    "割りこみが来たら、上に新しい行動を積む",
    "行動が終わったら取り除き、下の行動の続きをする",
  ],
  traits: [
    "長所: 戻り先の矢印を書かなくてよい",
    "使いどころ: メニューの重なり、会話、よけて戻る動き",
  ],
  legend: { c: "いまの行動", p: "待っている行動", d: "続きをする" },
  input: () => [[1, 1, 12, 1, 13, 1, 0, 1, 0, 14, 0, 1]],
  main: pushdown,
  check: (out: int[]) => eq(out, [0, 0, 2, 2, 3, 3, 2, 2, 0, 4, 0, 0]),
};
