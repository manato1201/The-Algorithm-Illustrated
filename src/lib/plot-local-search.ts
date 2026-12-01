import type { StateColorKey } from "./design-tokens.ts";
import { fmt } from "./figure-common.ts";
import { ANNEALING_F, ANNEALING_RANGE, LANDSCAPE_Y } from "./plot-landscape.ts";
import { plotFrame, sampleCurve, type PlotCurve, type PlotFrame, type PlotMarker, type PlotMeta, type PlotPoint } from "./plot.ts";

/**
 * 関数のグラフの型(plot)のうち、局所探索の 2 件: 山登り法・タブーサーチ。
 * 焼きなまし法と同じ地形(plot-landscape.ts)・同じ開始点・同じ近傍で動かし、3 つのページを見比べられるようにする。
 * 位置は刻み LOCAL_STEP の格子の上(番号 k、x = k·LOCAL_STEP)で扱い、浮動小数の足し算のずれを出さない。
 * ※ 相対importに拡張子(.ts)を付けているのは、Node の型除去実行(scripts/*.mjs)からも直接読めるようにするため。
 */

export const LOCAL_STEP = 0.25;
/** 近傍: 今の位置から ±1・±2 目盛り(±0.25・±0.5)。 */
export const LOCAL_OFFSETS = [-2, -1, 1, 2];
export const LOCAL_START = 2.5;
export const TABU_TENURE = 4;
export const TABU_ITERATIONS = 16;

const K_MAX = Math.round((ANNEALING_RANGE[1] - ANNEALING_RANGE[0]) / LOCAL_STEP);
const K_START = Math.round(LOCAL_START / LOCAL_STEP);
const xOf = (k: number) => ANNEALING_RANGE[0] + k * LOCAL_STEP;
const fk = (k: number) => ANNEALING_F(xOf(k));
const neighbors = (k: number) => LOCAL_OFFSETS.map((d) => k + d).filter((v) => v >= 0 && v <= K_MAX);
/** 最大の f を持つもの(同点は先に出た方)。 */
const argmax = (ks: number[]) => ks.reduce((a, v) => (fk(v) > fk(a) ? v : a));

const landscape = (): PlotCurve => ({ id: "f", label: "地形 f(x)", points: sampleCurve(ANNEALING_F, ANNEALING_RANGE[0], ANNEALING_RANGE[1], 240) });
const at = (id: string, k: number, state: StateColorKey, label?: string): PlotPoint => ({ id, x: xOf(k), y: fk(k), state, label });

/** 地形の大域最大(細かい格子で調べる。目印用)。 */
export function landscapeGlobalMax(): number {
  let best = ANNEALING_RANGE[0];
  for (let i = 0; i <= 10000; i++) {
    const x = ANNEALING_RANGE[0] + ((ANNEALING_RANGE[1] - ANNEALING_RANGE[0]) * i) / 10000;
    if (ANNEALING_F(x) > ANNEALING_F(best)) best = x;
  }
  return best;
}

// ---------------------------------------------------------------------------
// 山登り法
// ---------------------------------------------------------------------------

export type HillRound = { from: number; candidates: number[]; best: number; moved: boolean };
export type HillRun = { frames: PlotFrame[]; rounds: HillRound[]; end: number };

export function hillRounds(): HillRound[] {
  let k = K_START;
  const rounds: HillRound[] = [];
  for (;;) {
    const candidates = neighbors(k);
    const best = argmax(candidates);
    const moved = fk(best) > fk(k);
    rounds.push({ from: k, candidates, best, moved });
    if (!moved) break;
    k = best;
  }
  return rounds;
}

export function hillRun(): HillRun {
  const curve = landscape();
  const rounds = hillRounds();
  const count = TABU_ITERATIONS + 1;
  const scores = [fk(K_START), ...rounds.map((r) => fk(r.moved ? r.best : r.from))];
  const panel = (k: number) => ({
    id: "score",
    current: k,
    series: [{ id: "current", label: "今の f(x)", state: "pivot" as StateColorKey, values: Array.from({ length: count }, (_, i) => (i <= k ? scores[i] : null)) }],
  });
  const global = landscapeGlobalMax();

  const frames: PlotFrame[] = [
    plotFrame({
      description: `x = ${LOCAL_START} から始める(焼きなまし法・タブーサーチと同じ地形)。近傍(±${LOCAL_STEP}・±${LOCAL_STEP * 2})の中で最も高い所へ、今より高いときだけ移る`,
      curves: [curve],
      points: [at("cur", K_START, "pivot", "今")],
      panels: [panel(0)],
      readout: [
        { label: "今の x", value: String(LOCAL_START) },
        { label: "f(x)", value: fmt(fk(K_START), 4) },
        { label: "近傍", value: `±${LOCAL_STEP}・±${LOCAL_STEP * 2}` },
      ],
    }),
  ];

  rounds.forEach((r, i) => {
    const tag = `[反復${i + 1}]`;
    frames.push(
      plotFrame({
        description: `${tag} x = ${fmt(xOf(r.from), 3)}(f = ${fmt(fk(r.from), 3)})の近傍 ${r.candidates.length} か所を調べる: ${r.candidates.map((c) => `${fmt(xOf(c), 3)}→${fmt(fk(c), 3)}`).join("、")}`,
        curves: [curve],
        points: [at("cur", r.from, "pivot", "今"), ...r.candidates.map((c) => at(`n${c}`, c, "comparing", c === r.best ? "近傍の最良" : undefined))],
        panels: [panel(i)],
        readout: [
          { label: "今の f(x)", value: fmt(fk(r.from), 4) },
          { label: "近傍の最良", value: `x = ${fmt(xOf(r.best), 3)}、f = ${fmt(fk(r.best), 4)}` },
          { label: "差", value: fmt(fk(r.best) - fk(r.from), 4) },
        ],
      }),
    );
    frames.push(
      plotFrame({
        description: r.moved
          ? `${tag} 近傍の最良 x = ${fmt(xOf(r.best), 3)} は今より ${fmt(fk(r.best) - fk(r.from), 3)} 高いので移る`
          : `${tag} どの近傍も今(f = ${fmt(fk(r.from), 3)})より低い → これ以上登れないので止まる(局所最大)`,
        curves: [curve],
        points: r.moved ? [at("cur", r.best, "pivot", "今")] : [at("cur", r.from, "settled", "止まった所"), ...r.candidates.map((c) => at(`n${c}`, c, "swapping"))],
        segments: r.moved ? [{ id: "move", from: [xOf(r.from), fk(r.from)], to: [xOf(r.best), fk(r.best)], state: "pivot" }] : [],
        panels: [panel(i + 1)],
        readout: [
          { label: "判定", value: r.moved ? "移る" : "止まる" },
          { label: "今の x", value: fmt(xOf(r.moved ? r.best : r.from), 3) },
          { label: "今の f(x)", value: fmt(fk(r.moved ? r.best : r.from), 4) },
        ],
      }),
    );
  });

  const end = rounds[rounds.length - 1].from;
  frames.push(
    plotFrame({
      description: `${rounds.length - 1} 回移って x = ${fmt(xOf(end), 3)}(f = ${fmt(fk(end), 4)})の小さな山で止まった。地形の最大は x ≈ ${fmt(global, 3)}(f ≈ ${fmt(ANNEALING_F(global), 4)})だが、谷を越えないと届かない。焼きなまし法・タブーサーチは悪くなる移動も許して谷を越える`,
      curves: [curve],
      points: [at("end", end, "settled", "局所最大")],
      markers: [{ id: "global", x: global, state: "idle", label: `大域最大 x≈${fmt(global, 2)}` }],
      panels: [panel(rounds.length)],
      readout: [
        { label: "止まった x", value: fmt(xOf(end), 3) },
        { label: "f(x)", value: fmt(fk(end), 4) },
        { label: "大域最大の f", value: fmt(ANNEALING_F(global), 4) },
      ],
    }),
  );
  return { frames, rounds, end };
}

// ---------------------------------------------------------------------------
// タブーサーチ
// ---------------------------------------------------------------------------

export type TabuMove = { iteration: number; from: number; candidates: number[]; tabu: number[]; next: number; best: number };
export type TabuRun = { frames: PlotFrame[]; moves: TabuMove[]; best: number };

/** 各反復: タブーでない近傍の中で最も高い所へ必ず移る(悪くなっても)。移る前の位置をタブーに足し、古いものから TABU_TENURE 件だけ残す。 */
export function tabuMoves(): TabuMove[] {
  let k = K_START;
  let best = k;
  const tabu: number[] = [];
  const moves: TabuMove[] = [];
  for (let i = 1; i <= TABU_ITERATIONS; i++) {
    const candidates = neighbors(k).filter((v) => !tabu.includes(v));
    if (candidates.length === 0) break;
    const next = argmax(candidates);
    const tabuBefore = [...tabu];
    tabu.push(k);
    if (tabu.length > TABU_TENURE) tabu.shift();
    if (fk(next) > fk(best)) best = next;
    moves.push({ iteration: i, from: k, candidates, tabu: tabuBefore, next, best });
    k = next;
  }
  return moves;
}

export function tabuRun(): TabuRun {
  const curve = landscape();
  const moves = tabuMoves();
  const count = TABU_ITERATIONS + 1;
  const currents = [K_START, ...moves.map((m) => m.next)];
  const bests = [K_START, ...moves.map((m) => m.best)];
  const panel = (k: number) => ({
    id: "score",
    current: k,
    series: [
      { id: "current", label: "今の f(x)", state: "pivot" as StateColorKey, values: Array.from({ length: count }, (_, i) => (i <= k && i < currents.length ? fk(currents[i]) : null)) },
      { id: "best", label: "最良の f(x)", state: "settled" as StateColorKey, values: Array.from({ length: count }, (_, i) => (i <= k && i < bests.length ? fk(bests[i]) : null)) },
    ],
  });
  const tabuPoints = (list: number[]) => list.map((t) => at(`t${t}`, t, "swapping", "禁"));
  const bestMarker = (k: number): PlotMarker => ({ id: "best", x: xOf(k), state: "settled", label: `最良 x=${fmt(xOf(k), 2)}` });
  const list = (l: number[]) => (l.length ? l.map((t) => fmt(xOf(t), 3)).join(", ") : "なし");

  const frames: PlotFrame[] = [
    plotFrame({
      description: `x = ${LOCAL_START} から始める(山登り法と同じ地形・開始点・近傍)。タブーでない近傍の中で最も高い所へ、悪くなっても必ず移る。直近 ${TABU_TENURE} か所はタブー(戻るのを禁止)`,
      curves: [curve],
      points: [at("cur", K_START, "pivot", "今")],
      markers: [bestMarker(K_START)],
      panels: [panel(0)],
      readout: [
        { label: "今の x", value: String(LOCAL_START) },
        { label: "f(x)", value: fmt(fk(K_START), 4) },
        { label: "タブーの長さ", value: String(TABU_TENURE) },
      ],
    }),
  ];

  let bestBefore = K_START;
  for (const m of moves) {
    const tag = `[反復${m.iteration}]`;
    const blocked = neighbors(m.from).filter((v) => m.tabu.includes(v));
    const delta = fk(m.next) - fk(m.from);
    frames.push(
      plotFrame({
        description: `${tag} x = ${fmt(xOf(m.from), 3)} の近傍のうち${blocked.length ? ` ${blocked.map((b) => fmt(xOf(b), 3)).join("・")} はタブー。残りの` : ""} ${m.candidates.length} か所で最も高いのは x = ${fmt(xOf(m.next), 3)}(差 ${fmt(delta, 3)})`,
        curves: [curve],
        points: [
          ...tabuPoints(m.tabu),
          at("cur", m.from, "pivot", "今"),
          ...m.candidates.map((c) => at(`n${c}`, c, "comparing", c === m.next ? "次" : undefined)),
        ],
        markers: [bestMarker(bestBefore)],
        panels: [panel(m.iteration - 1)],
        readout: [
          { label: "タブー", value: list(m.tabu) },
          { label: "選ぶ近傍", value: `x = ${fmt(xOf(m.next), 3)}` },
          { label: "差", value: fmt(delta, 4) },
        ],
      }),
    );
    const after = [...m.tabu, m.from].slice(-TABU_TENURE);
    frames.push(
      plotFrame({
        description: `${tag} x = ${fmt(xOf(m.next), 3)} へ移る${delta < 0 ? "(悪くなるが、戻り道はタブーなので谷を下って進む)" : ""}。元の位置をタブーに足す。${m.best !== bestBefore ? `最良を x = ${fmt(xOf(m.best), 3)} に更新` : `最良は x = ${fmt(xOf(m.best), 3)} のまま`}`,
        curves: [curve],
        points: [...tabuPoints(after), at("cur", m.next, "pivot", "今")],
        segments: [{ id: "move", from: [xOf(m.from), fk(m.from)], to: [xOf(m.next), fk(m.next)], state: "pivot" }],
        markers: [bestMarker(m.best)],
        panels: [panel(m.iteration)],
        readout: [
          { label: "今の f(x)", value: fmt(fk(m.next), 4) },
          { label: "タブー", value: list(after) },
          { label: "最良の f(x)", value: fmt(fk(m.best), 4) },
        ],
      }),
    );
    bestBefore = m.best;
  }

  const best = moves[moves.length - 1].best;
  const worse = moves.filter((m) => fk(m.next) < fk(m.from)).length;
  frames.push(
    plotFrame({
      description: `${moves.length} 回で終了。悪くなる移動は ${worse} 回あったが、タブーのおかげで同じ山へ戻らず、x = ${fmt(xOf(best), 3)}(f = ${fmt(fk(best), 4)})の大きな山に届いた。山登り法は同じ開始点から x = ${fmt(xOf(hillRounds().at(-1)!.from), 3)} の小さな山で止まる`,
      curves: [curve],
      points: [at("best", best, "settled", "最良")],
      markers: [bestMarker(best)],
      panels: [panel(moves.length)],
      readout: [
        { label: "最良の x", value: fmt(xOf(best), 3) },
        { label: "最良の f(x)", value: fmt(fk(best), 4) },
        { label: "悪くなる移動", value: `${worse} 回` },
      ],
    }),
  );
  return { frames, moves, best };
}

// ---------------------------------------------------------------------------

export const LOCAL_SEARCH_PLOTS: Record<string, () => PlotFrame[]> = {
  "hill-climbing": () => hillRun().frames,
  "tabu-search": () => tabuRun().frames,
};

const scorePanelY = { min: LANDSCAPE_Y[0], max: LANDSCAPE_Y[1], label: "f(x)" };

export const LOCAL_SEARCH_PLOT_META: Record<string, PlotMeta> = {
  "hill-climbing": {
    chips: ["最大化", "焼きなまし法と同じ地形", `開始 x = ${LOCAL_START}`, `近傍 ±${LOCAL_STEP}・±${LOCAL_STEP * 2}`, "良くなるときだけ移る"],
    x: { min: ANNEALING_RANGE[0], max: ANNEALING_RANGE[1], label: "x" },
    y: { min: LANDSCAPE_Y[0], max: LANDSCAPE_Y[1], label: "f(x)" },
    panels: [{ id: "score", title: `今の f(x)(タブーサーチと同じ ${TABU_ITERATIONS} 回の目盛り)`, count: TABU_ITERATIONS + 1, xLabel: "反復", y: scorePanelY }],
    legend: [
      { key: "idle", label: "参考: 大域最大の位置" },
      { key: "comparing", label: "調べる近傍" },
      { key: "pivot", label: "今の位置・移動" },
      { key: "swapping", label: "どれも低かった近傍" },
      { key: "settled", label: "止まった局所最大" },
    ],
  },
  "tabu-search": {
    chips: ["最大化", "焼きなまし法と同じ地形", `開始 x = ${LOCAL_START}`, `近傍 ±${LOCAL_STEP}・±${LOCAL_STEP * 2}`, `タブー ${TABU_TENURE} 件`, `${TABU_ITERATIONS} 回`],
    x: { min: ANNEALING_RANGE[0], max: ANNEALING_RANGE[1], label: "x" },
    y: { min: LANDSCAPE_Y[0], max: LANDSCAPE_Y[1], label: "f(x)" },
    panels: [{ id: "score", title: "スコア f(x)(今・最良)", count: TABU_ITERATIONS + 1, xLabel: "反復", y: scorePanelY }],
    legend: [
      { key: "comparing", label: "選べる近傍" },
      { key: "pivot", label: "今の位置・移動" },
      { key: "swapping", label: "タブー(戻るのを禁止)" },
      { key: "settled", label: "これまでの最良" },
    ],
  },
};
