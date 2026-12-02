// 新しい図の型 4 つ(plot・hash・field・arraytree。設計書 2026-12-01 §1.5)と、見本 8 件の検証。verify-visualizations.mjs から呼ばれる。
// どのチェックも、可視化コードそのものを信頼せず、このファイルで独立に書いた参照計算(別に書いた乱数・ハッシュ・定義式)と
// フレームを突き合わせる。型ごとの構造チェック(レジストリ・メタ情報・座標の範囲・決定性)も全件に適用する。

import * as PLOT from "../src/lib/plot-visualizers.ts";
import * as HASH from "../src/lib/hash-visualizers.ts";
import * as FIELD from "../src/lib/field-visualizers.ts";
import * as ATREE from "../src/lib/arraytree-visualizers.ts";
import * as VK from "../src/lib/visual-kind.ts";
import { runPlotMigrationChecks } from "./verify-plot-migration.mjs";
import { runBatch3Checks } from "./verify-batch3-migration.mjs";
import { runBatch4Checks } from "./verify-batch4-migration.mjs";
import { SORT_VISUALIZERS } from "../src/lib/sort-visualizers.ts";
import { PATHFINDING_VISUALIZERS } from "../src/lib/pathfinding-visualizers.ts";
import { DP_VISUALIZERS } from "../src/lib/dp-visualizers.ts";
import { GRAPH_VISUALIZERS } from "../src/lib/graph-visualizers.ts";
import { SEARCH_VISUALIZERS } from "../src/lib/search-visualizers.ts";
import { BAR_VISUALIZERS } from "../src/lib/bar-visualizers.ts";
import { TREE_VISUALIZERS } from "../src/lib/tree-visualizers.ts";
import { STRING_VISUALIZERS } from "../src/lib/string-visualizers.ts";
import { TRIE_VISUALIZERS } from "../src/lib/trie-visualizer.ts";
import { GEOMETRY_VISUALIZERS } from "../src/lib/geometry-visualizers.ts";
import { LANE_VISUALIZERS } from "../src/lib/lane-visualizers.ts";
import { SIGNAL_VISUALIZERS } from "../src/lib/signal-visualizers.ts";
import { SCENE3D_VISUALIZERS } from "../src/lib/scene3d-visualizers.ts";
import {
  buildStepKinds,
  plotEntities,
  hashEntities,
  fieldEntities,
  arrayTreeEntities,
} from "../src/components/visualizer/step-timeline.ts";

export const FIG = { PLOT, HASH, FIELD, ATREE };

const STATES = new Set(["idle", "comparing", "swapping", "pivot", "settled"]);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sortedNum = (a) => [...a].sort((x, y) => x - y);

/** 別に書いた乱数(Numerical Recipes の LCG)。ライブラリは Math.imul、こちらは BigInt で計算する。 */
function refLcg(seed) {
  let s = BigInt(seed >>> 0);
  return () => {
    s = (1664525n * s + 1013904223n) % 4294967296n;
    return Number(s) / 4294967296;
  };
}

/** 別に書いた FNV-1a(32 ビット)。BigInt で掛け算する。 */
function refFnv(text, basis = 0x811c9dc5) {
  let h = BigInt(basis >>> 0);
  for (const ch of text) {
    h ^= BigInt(ch.codePointAt(0));
    h = (h * 16777619n) % 4294967296n;
  }
  return Number(h);
}

export function runFigureKindChecks({ check, section, checkWellFormed }) {
  const KINDS = [
    { kind: "plot", registry: PLOT.PLOT_VISUALIZERS, meta: PLOT.PLOT_META, entities: plotEntities },
    { kind: "hash", registry: HASH.HASH_VISUALIZERS, meta: HASH.HASH_META, entities: hashEntities },
    { kind: "field", registry: FIELD.FIELD_VISUALIZERS, meta: FIELD.FIELD_META, entities: fieldEntities },
    { kind: "arraytree", registry: ATREE.ARRAYTREE_VISUALIZERS, meta: ATREE.ARRAYTREE_META, entities: arrayTreeEntities },
  ];
  const OTHER = [
    SORT_VISUALIZERS, PATHFINDING_VISUALIZERS, DP_VISUALIZERS, GRAPH_VISUALIZERS, SEARCH_VISUALIZERS, BAR_VISUALIZERS,
    TREE_VISUALIZERS, STRING_VISUALIZERS, TRIE_VISUALIZERS, GEOMETRY_VISUALIZERS, LANE_VISUALIZERS, SIGNAL_VISUALIZERS, SCENE3D_VISUALIZERS,
  ];

  // =========================================================================
  section("新しい図の型: レジストリ・メタ情報・構造(plot・hash・field・arraytree)");
  // =========================================================================
  const allNew = KINDS.flatMap((k) => Object.keys(k.registry));
  check("新しい型: 4 つのレジストリの間で id が重複しない", new Set(allNew).size === allNew.length);
  check(
    "新しい型: どの id も既存のレジストリ(棒グラフを含む)と重複しない(古い棒グラフ版を消してある)",
    allNew.every((id) => !OTHER.some((r) => id in r)),
    allNew.filter((id) => OTHER.some((r) => id in r)).join(","),
  );
  for (const { kind, registry, meta, entities } of KINDS) {
    const ids = Object.keys(registry);
    check(`${kind}: レジストリとメタ情報の id が一致`, same(ids.slice().sort(), Object.keys(meta).sort()));
    for (const id of ids) {
      const frames = registry[id]();
      checkWellFormed(id, frames);
      check(`${id}: 種類の判定(visualKindOf)が ${kind}`, VK.visualKindOf(id) === kind);
      check(`${id}: 2回生成しても同一(決定的)`, JSON.stringify(registry[id]()) === JSON.stringify(frames));
      check(`${id}: 全フレームに説明がある`, frames.every((f) => typeof f.description === "string" && f.description.length > 5));
      check(`${id}: 数値の読み取りの各行にラベルと値がある`, frames.every((f) => f.readout.every((r) => r.label.length > 0 && r.value.length > 0)));
      const kinds = buildStepKinds(frames, entities);
      check(`${id}: 状態種別のアダプタが全フレームで状態の語彙を返す`, kinds.length === frames.length && kinds.every((k) => STATES.has(k)));
      // 最後のフレーム(結果)が HUD・タイムラインで「待機」にならないこと(添えた行だけが確定のときも数える)
      check(`${id}: 最後のフレームの状態種別が「待機」でない(実際は ${kinds.at(-1)})`, kinds.at(-1) !== "idle");
      check(`${id}: 凡例が状態の語彙で、重複なし`, meta[id].legend.every((l) => STATES.has(l.key)) && new Set(meta[id].legend.map((l) => l.key)).size === meta[id].legend.length);
      check(`${id}: 条件のチップがある`, meta[id].chips.length > 0 && meta[id].chips.every((c) => c.length > 0));
    }
  }

  // ---- plot: 点が固定の軸の範囲内・推移のパネルの長さ ----
  for (const [id, fn] of Object.entries(PLOT.PLOT_VISUALIZERS)) {
    const frames = fn();
    const m = PLOT.PLOT_META[id];
    const inX = (x) => x >= m.x.min - 1e-9 && x <= m.x.max + 1e-9;
    check(`${id}: 点・目印の x が固定の軸の範囲内、座標が有限`, frames.every((f) => f.points.every((p) => inX(p.x) && Number.isFinite(p.y) && STATES.has(p.state)) && f.markers.every((mk) => inX(mk.x))));
    check(`${id}: 曲線の標本の x が増加し、軸の範囲に収まる`, frames.every((f) => f.curves.every((c) => c.points.every(([x], i) => inX(x) && (i === 0 || x > c.points[i - 1][0])))));
    check(
      `${id}: 推移のパネルが、メタ情報のパネルと同じ id・長さ(反復の数)で、今の位置が範囲内`,
      frames.every((f) => same(f.panels.map((p) => p.id), m.panels.map((p) => p.id)) && f.panels.every((p, k) => p.current >= 0 && p.current < m.panels[k].count && p.series.every((s) => s.values.length === m.panels[k].count))),
    );
    check(`${id}: 推移の値は、今の位置までだけが埋まっている(先の値を見せない)`, frames.every((f) => f.panels.every((p) => p.series.every((s) => s.values.every((v, i) => (i <= p.current) === (v !== null))))));
  }

  // ---- hash: 行の形が全フレームで同じ・矢印の行き先が実在 ----
  for (const [id, fn] of Object.entries(HASH.HASH_VISUALIZERS)) {
    const frames = fn();
    const shape = (f) => f.rows.map((r) => `${r.id}:${r.slots.length}`).join();
    check(`${id}: 全フレームで行の id とマスの数が同じ`, frames.every((f) => shape(f) === shape(frames[0])));
    const valid = (f, t) => {
      const row = f.rows.find((r) => r.id === t.row);
      return !!row && t.index >= 0 && t.index < row.slots.length;
    };
    check(`${id}: キーからの矢印・マス同士の矢印の行き先が、実在する行と添字`, frames.every((f) => f.keys.every((k) => (k.targets ?? []).every((t) => valid(f, t))) && f.links.every((l) => valid(f, l.from) && valid(f, l.to))));
    check(`${id}: キーの id が重複しない・状態が語彙`, frames.every((f) => new Set(f.keys.map((k) => k.id)).size === f.keys.length && f.keys.every((k) => STATES.has(k.state)) && f.rows.every((r) => r.slots.every((s) => STATES.has(s.state)))));
  }

  // ---- field: 格子の大きさが一定・値が固定の範囲内・枠が格子の内側 ----
  for (const [id, fn] of Object.entries(FIELD.FIELD_VISUALIZERS)) {
    const frames = fn();
    const m = FIELD.FIELD_META[id];
    const rows = frames[0].values.length;
    const cols = frames[0].values[0].length;
    check(`${id}: 全フレームで格子が ${rows}×${cols}`, frames.every((f) => f.values.length === rows && f.values.every((r) => r.length === cols)));
    check(`${id}: マスの値が固定の範囲 [${m.range.min.toFixed(3)}, ${m.range.max.toFixed(3)}] に収まる`, frames.every((f) => f.values.every((r) => r.every((v) => v === null || (v >= m.range.min - 1e-12 && v <= m.range.max + 1e-12)))));
    // 1 マスずつ確定する図は、一度書いた値を変えない。Z バッファのように値を上書きする図(meta.overwrites)は、消えないことだけを確かめる(深度が増えないことは図ごとの検証)
    check(
      `${id}: 一度書いたマスの値は、後のフレームで消えない${m.overwrites ? "" : "・変わらない(1 マスずつ確定する)"}`,
      frames.every((f, k) => k === 0 || f.values.every((r, ri) => r.every((v, ci) => frames[k - 1].values[ri][ci] === null || (m.overwrites ? v !== null : frames[k - 1].values[ri][ci] === v)))),
    );
    check(`${id}: マス左下の文字(tags)は、あるなら格子と同じ大きさ・1 文字以内`, frames.every((f) => !f.tags || (f.tags.length === rows && f.tags.every((r) => r.length === cols && r.every((t) => t === null || t.length === 1)))));
    check(`${id}: 枠・点・矢印の座標が格子の内側`, frames.every((f) => f.outlines.every((o) => o.r >= 0 && o.r < rows && o.c >= 0 && o.c < cols) && f.points.every((p) => p.x >= 0 && p.x <= cols && p.y >= 0 && p.y <= rows) && f.arrows.every((a) => a.x >= 0 && a.x <= cols && a.y >= 0 && a.y <= rows)));
    if (m.xLabels) check(`${id}: 目盛りの数が格子と同じ`, m.xLabels.length === cols && (!m.yLabels || m.yLabels.length === rows));
  }

  // ---- arraytree: 配列の長さが一定・添字が範囲内・ヒープの線が親子 ----
  for (const [id, fn] of Object.entries(ATREE.ARRAYTREE_VISUALIZERS)) {
    const frames = fn();
    const n = frames[0].values.length;
    const layout = ATREE.ARRAYTREE_META[id].layout;
    check(`${id}: 全フレームで配列の長さが ${n}・添える行も同じ長さ`, frames.every((f) => f.values.length === n && f.rows.every((r) => r.values.length === n)));
    check(`${id}: 状態の添字・辿った添字が範囲内`, frames.every((f) => Object.keys(f.states).every((k) => Number(k) >= 0 && Number(k) < n) && f.path.every((p) => p >= 0 && p < n)));
    if (layout === "heap") check(`${id}: 強調した線はどれも親子(親 = ⌊(子−1)/2⌋)`, frames.every((f) => f.edges.every((e) => e.parent === (e.child - 1) >> 1)));
  }

  // =========================================================================
  section("見本 8 件: 独立に計算した正解との照合");
  // =========================================================================

  // ---- ニュートン法 ----
  {
    const { frames, iterates } = PLOT.newtonRun();
    const ref = [3];
    for (let k = 0; k < 50; k++) {
      const x = ref[k];
      const next = x - (x * x - 2) / (2 * x);
      ref.push(next);
      if (Math.abs(next - x) < 1e-12) break;
    }
    check(`newton-method: 反復の列(${iterates.length - 1} 回)が、別に書いた xₖ₊₁ = xₖ − (xₖ²−2)/(2xₖ) のループと完全に一致`, same(iterates, ref), `${iterates} vs ${ref}`);
    const root = iterates.at(-1);
    check(`newton-method: √2 に 1e-10 以内で収束(誤差 ${Math.abs(root - Math.SQRT2)})`, Math.abs(root - Math.SQRT2) < 1e-10);
    const e = iterates.map((x) => Math.abs(x - Math.SQRT2));
    check("newton-method: 2 次収束(誤差が十分小さくなるまで、eₖ₊₁ ≦ eₖ²/(2√2)×1.01)", e.slice(0, 5).every((ek, k) => e[k + 1] <= ((ek * ek) / (2 * Math.SQRT2)) * 1.01 + 1e-15));
    const last = frames.at(-1);
    const errPanel = last.panels.find((p) => p.id === "error").series[0].values;
    check("newton-method: 最後のフレームの誤差のパネルが |xₖ − √2|(下限 1e-16 で止める)と一致", errPanel.every((v, k) => v === Math.max(e[k], PLOT.NEWTON_ERROR_FLOOR)));
    check("newton-method: 各反復で、接線(extend)が点 (xₖ, f(xₖ)) から (xₖ₊₁, 0) へ引かれている", frames.filter((f) => f.segments.some((s) => s.extend)).every((f, k) => {
      const tan = f.segments.find((s) => s.extend);
      const x = iterates[k];
      return Math.abs(tan.from[0] - x) < 1e-15 && Math.abs(tan.from[1] - (x * x - 2)) < 1e-12 && tan.to[0] === iterates[k + 1] && tan.to[1] === 0;
    }) && frames.filter((f) => f.segments.some((s) => s.extend)).length === iterates.length - 1);
    check(`newton-method: 止めた理由の説明が、実際の止まり方(更新幅 ${Math.abs(root - iterates.at(-2))})と一致`, Math.abs(root - iterates.at(-2)) < PLOT.NEWTON_TOLERANCE ? last.description.includes("未満になったので止める") : last.description.includes("上限"));
    check("newton-method: 推移のパネルの長さ(メタ情報)が反復の列の長さと一致", PLOT.PLOT_META["newton-method"].panels[0].count === iterates.length);
    check("newton-method: 最後の点が確定(settled)で、√2 の目印がある", last.points.some((p) => p.state === "settled" && p.x === root) && last.markers.some((mk) => Math.abs(mk.x - Math.SQRT2) < 1e-15));
  }

  // ---- 焼きなまし法 ----
  {
    const { frames, moves, best } = PLOT.annealingRun();
    const f = (x) => 1.6 * Math.sin(1.9 * x) + 1.0 * Math.sin(4.3 * x + 1) + 0.28 * x;
    const rng = refLcg(PLOT.ANNEALING_SEED);
    let x = PLOT.ANNEALING_X0;
    let b = x;
    let T = PLOT.ANNEALING_T0;
    const ref = [];
    for (let i = 0; i < PLOT.ANNEALING_ITERATIONS; i++) {
      const c = Math.min(10, Math.max(0, x + (2 * rng() - 1) * PLOT.ANNEALING_STEP));
      const d = f(c) - f(x);
      const u = rng();
      const ok = d >= 0 || u < Math.exp(d / T);
      ref.push({ c, ok, T });
      if (ok) {
        x = c;
        if (f(x) > f(b)) b = x;
      }
      T *= PLOT.ANNEALING_COOLING;
    }
    check(`simulated-annealing: ${moves.length} 回の候補と受理/却下が、別に書いた乱数(BigInt の LCG・シード ${PLOT.ANNEALING_SEED})と受理の規則 exp(Δ/T) で再現できる`, moves.length === ref.length && moves.every((m, i) => m.candidate === ref[i].c && m.accepted === ref[i].ok && Math.abs(m.temperature - ref[i].T) < 1e-12));
    check(`simulated-annealing: 最良の f(x)=${f(best).toFixed(3)} が開始の f(x₀)=${f(PLOT.ANNEALING_X0).toFixed(3)} 以上`, f(best) >= f(PLOT.ANNEALING_X0) && best === b);
    const visited = [PLOT.ANNEALING_X0, ...moves.filter((m) => m.accepted).map((m) => m.candidate)];
    check("simulated-annealing: 最良は、受理した位置の中で f が最大のもの", f(best) === Math.max(...visited.map(f)));
    check("simulated-annealing: 悪くなる移動を受理した反復が少なくとも 1 回ある(山登り法との違い)・却下もある", moves.some((m) => m.accepted && m.delta < 0) && moves.some((m) => !m.accepted));
    let dense = -Infinity;
    for (let i = 0; i <= 100000; i++) dense = Math.max(dense, f(i / 10000));
    check(`simulated-annealing: この固定シードでは大域最大(格子で ${dense.toFixed(3)})の山に届く(差 0.1 未満)`, dense - f(best) < 0.1);
    check("simulated-annealing: 1 反復 2 フレーム(候補・判定)+最初と最後", frames.length === 2 * PLOT.ANNEALING_ITERATIONS + 2);
  }

  // ---- ブルームフィルタ ----
  {
    const { frames, bits, verdicts } = HASH.bloomRun();
    const m = HASH.BLOOM_M;
    const pos = (key) => {
      const h1 = refFnv(key) % m;
      const h2 = (refFnv(key, HASH.BLOOM_BASIS_2) % (m - 1)) + 1;
      return [0, 1, 2].map((i) => (h1 + i * h2) % m);
    };
    check("bloom-filter: ハッシュ位置が、別に書いた FNV-1a(BigInt)の二重ハッシュと一致", [...HASH.BLOOM_INSERT, ...HASH.BLOOM_QUERIES].every((k) => same(HASH.bloomPositions(k), pos(k))));
    const ref = Array(m).fill(0);
    for (const k of HASH.BLOOM_INSERT) for (const p of pos(k)) ref[p] = 1;
    check("bloom-filter: 最終のビット列が、追加したキーの位置の OR と一致", same(bits, ref) && same(frames.at(-1).rows[0].slots.map((s) => s.value), ref));
    check("bloom-filter: 追加したどのキーも、全部の位置のビットが 1(偽陰性が起きない)", HASH.BLOOM_INSERT.every((k) => pos(k).every((p) => ref[p] === 1)));
    check("bloom-filter: 問い合わせの判定が、ビットの検査(全部 1 か)と一致", verdicts.length === HASH.BLOOM_QUERIES.length && verdicts.every((v) => v.maybe === pos(v.key).every((p) => ref[p] === 1) && v.inserted === HASH.BLOOM_INSERT.includes(v.key)));
    const verdictFrames = frames.filter((fr) => /^「[^」]+」: /.test(fr.description));
    check("bloom-filter: 判定の説明が、真陽性・確実になし・偽陽性を正しく言い分けている", verdictFrames.length === verdicts.length && verdicts.every((v, i) => {
      const d = verdictFrames[i].description;
      if (!v.maybe) return d.includes("確実に入っていない");
      return v.inserted ? d.includes("真陽性") && !d.includes("偽陽性") : d.includes("偽陽性");
    }));
    check("bloom-filter: 見本に、全部 1 のビットに当たる問い合わせ(偽陽性)が含まれる", verdicts.some((v) => v.maybe && !v.inserted));
    // キーからビットへの矢印の色は、指すビットのマスの色と同じ(1 だったビットへ「0 だった」色の矢印を引かない)
    check("bloom-filter: キーからの矢印の状態が、どのフレームでも指すビットのマスの状態と一致", frames.every((fr) => fr.keys.every((k) => (k.targets ?? []).every((t) => fr.rows[0].slots[t.index].state === t.state))));
    // 「新しく立てた」の数は、そのフレームで 0→1 にしたビットの数(重複する位置は 1 回)
    const setFrames = frames.filter((fr) => fr.readout.some((r) => r.label === "新しく立てた"));
    check("bloom-filter: 「新しく立てた」の数が、そのフレームで 0→1 にしたマスの数と一致", setFrames.length === HASH.BLOOM_INSERT.length && setFrames.every((fr) => Number(fr.readout.find((r) => r.label === "新しく立てた").value) === fr.rows[0].slots.filter((sl) => sl.note === "0→1").length));
  }

  // ---- カッコウハッシュ ----
  {
    const { frames, tables, chains } = HASH.cuckooRun();
    const N = HASH.CUCKOO_SIZE;
    const h = [(k) => k % N, (k) => Math.floor(k / N) % N];
    const T = [Array(N).fill(null), Array(N).fill(null)];
    const refChains = [];
    for (const key of HASH.CUCKOO_KEYS) {
      let cur = key;
      let t = 0;
      let kicks = 0;
      for (;;) {
        const i = h[t](cur);
        const old = T[t][i];
        T[t][i] = cur;
        if (old === null) break;
        cur = old;
        t = 1 - t;
        kicks++;
        if (kicks > 50) throw new Error("cuckoo: 参照実装が循環した");
      }
      refChains.push(kicks);
    }
    check("cuckoo-hashing: 最終の 2 つの表と、キーごとの追い出しの回数が、別に書いた挿入と一致", same(tables, T) && same(chains, refChains), `${chains} vs ${refChains}`);
    const placed = tables.flat().filter((v) => v !== null);
    check("cuckoo-hashing: どのキーも、ちょうど 1 回だけ、表1[h1(k)] か 表2[h2(k)] にある", HASH.CUCKOO_KEYS.every((k) => placed.filter((v) => v === k).length === 1 && (tables[0][h[0](k)] === k || tables[1][h[1](k)] === k)) && placed.length === HASH.CUCKOO_KEYS.length);
    check(`cuckoo-hashing: 追い出しの連鎖が 2 回以上続く挿入がある(最長 ${Math.max(...chains)} 回)`, Math.max(...chains) >= 2);
    const lastRows = frames.at(-1).rows.map((r) => r.slots.map((s) => s.value));
    check("cuckoo-hashing: 最後のフレームの表が、最終の表と一致", same(lastRows, tables));
    check("cuckoo-hashing: 連鎖の矢印の数が、その挿入の追い出しの回数と一致(各挿入の最後のフレーム)", (() => {
      let k = 0;
      return frames.every((f) => {
        if (!/を置く$|連鎖が終わる/.test(f.description)) return true;
        return f.links.length === chains[k++];
      }) && k === HASH.CUCKOO_KEYS.length;
    })());
  }

  // ---- パーリンノイズ ----
  {
    const { frames, values, gradients } = FIELD.perlinRun();
    const rng = refLcg(FIELD.PERLIN_SEED);
    const G = Array.from({ length: FIELD.PERLIN_CELLS_Y + 1 }, () => Array.from({ length: FIELD.PERLIN_CELLS_X + 1 }, () => {
      const a = rng() * 2 * Math.PI;
      return [Math.cos(a), Math.sin(a)];
    }));
    check("perlin-noise: 格子点の勾配が、別に書いた乱数で作った単位ベクトルと一致", same(gradients, G) && G.flat().every(([gx, gy]) => Math.abs(Math.hypot(gx, gy) - 1) < 1e-12));
    const fade = (t) => 6 * t ** 5 - 15 * t ** 4 + 10 * t ** 3;
    const noise = (px, py) => {
      const i = Math.min(Math.floor(px), FIELD.PERLIN_CELLS_X - 1);
      const j = Math.min(Math.floor(py), FIELD.PERLIN_CELLS_Y - 1);
      const dot = (ci, cj) => G[cj][ci][0] * (px - ci) + G[cj][ci][1] * (py - cj);
      const u = fade(px - i);
      const v = fade(py - j);
      const top = dot(i, j) * (1 - u) + dot(i + 1, j) * u;
      const bottom = dot(i, j + 1) * (1 - u) + dot(i + 1, j + 1) * u;
      return top * (1 - v) + bottom * v;
    };
    const S = FIELD.PERLIN_SAMPLES;
    check(`perlin-noise: 全 ${values.length * values[0].length} マスの値が、別に書いた参照実装(内積・fade・双線形補間)と一致`, values.every((row, r) => row.every((val, c) => Math.abs(val - noise((c + 0.5) / S, (r + 0.5) / S)) < 1e-12)));
    check("perlin-noise: 値が ±√2/2 に収まる", values.flat().every((v) => Math.abs(v) <= Math.SQRT1_2 + 1e-12));
    check("perlin-noise: 格子点ちょうどの位置では値が 0", G.every((row, j) => row.every((_, i) => Math.abs(FIELD.perlinAt(gradients, i, j).value) < 1e-12)));
    check("perlin-noise: 最後のフレームのマスがすべて埋まり、値が一致", same(frames.at(-1).values, values));
    check("perlin-noise: 区画ごとに 2 フレーム(勾配の確認・値の書き込み)で、少しずつ埋まる", frames.length === 3 + 2 * FIELD.PERLIN_CELLS_X * FIELD.PERLIN_CELLS_Y && frames.slice(1).every((f, k) => f.values.flat().filter((v) => v !== null).length >= frames[k].values.flat().filter((v) => v !== null).length));
    check("perlin-noise: fade が 0 で 0・1 で 1・中央で 0.5、参照式と一致", [0, 0.2, 0.5, 0.9, 1].every((t) => Math.abs(FIELD.perlinFade(t) - fade(t)) < 1e-15) && FIELD.perlinFade(0) === 0 && FIELD.perlinFade(1) === 1);
  }

  // ---- ブレゼンハム ----
  {
    const { frames, pixels, errors } = FIELD.bresenhamRun();
    const [x0, y0] = FIELD.BRESENHAM_FROM;
    const [x1, y1] = FIELD.BRESENHAM_TO;
    // 教科書どおりの形(plot してから D を見て y を進める)で、別に書く
    const dx = x1 - x0;
    const dy = y1 - y0;
    let D = 2 * dy - dx;
    let y = y0;
    const ref = [];
    const refD = [];
    for (let x = x0; x <= x1; x++) {
      ref.push([x, y]);
      if (x < x1) refD.push(D);
      if (D > 0) {
        y++;
        D -= 2 * dx;
      }
      D += 2 * dy;
    }
    check(`bresenham-line-algorithm: 選んだ ${pixels.length} マスが、別に書いたブレゼンハムと一致`, same(pixels, ref), `${pixels.join(" ")} vs ${ref.join(" ")}`);
    check("bresenham-line-algorithm: 各列の判断に使った誤差項 D の列が参照と一致", same(errors, refD));
    check("bresenham-line-algorithm: どのマスも理想の線から 0.5 以内(浮動小数点の参照)", pixels.every(([px, py]) => Math.abs(y0 + ((y1 - y0) / (x1 - x0)) * (px - x0) - py) <= 0.5 + 1e-12));
    const rowOf = (yy) => FIELD.BRESENHAM_ROWS - 1 - yy;
    const lastSet = frames.at(-1).outlines.filter((o) => o.state === "settled").map((o) => `${o.r},${o.c}`).sort();
    check("bresenham-line-algorithm: 最後のフレームで確定の枠が付いたマスが、選んだマスと一致", same(lastSet, pixels.map(([px, py]) => `${rowOf(py)},${px}`).sort()));
    check("bresenham-line-algorithm: 列ごとの D の注記が、判断に使った D と一致", frames.at(-1).columnNotes.slice(x0 + 1, x1 + 1).every((n, k) => n === String(refD[k])));
  }

  // ---- 二分ヒープ ----
  {
    const { frames, stable, extracted } = ATREE.binaryHeapRun();
    const input = ATREE.HEAP_INPUT;
    const heapOk = stable.every((idx) => {
      const f = frames[idx];
      const a = f.values;
      for (let i = 1; i < f.heapSize; i++) if (a[(i - 1) >> 1] > a[i]) return false;
      return true;
    });
    check(`binary-heap: 各操作(追加 ${input.length} 回・取り出し ${input.length} 回)の直後に、最小ヒープの条件(親 ≦ 子)が成り立つ`, heapOk && stable.length === input.length * 2);
    check(`binary-heap: 取り出した順(${extracted})が、入力を並べ替えたものと一致(小さい順)`, same(extracted, sortedNum(input)));
    let pushed = 0;
    const multisetOk = frames.every((f) => {
      const inHeap = f.values.slice(0, f.heapSize).filter((v) => v !== null);
      const out = f.rows[0].values.filter((v) => v !== null);
      const total = inHeap.length + out.length;
      pushed = Math.max(pushed, total);
      return same(sortedNum([...inHeap, ...out]), sortedNum(input.slice(0, total))) && f.values.slice(f.heapSize).every((v) => v === null);
    });
    check("binary-heap: どのフレームでも、木の中の値+取り出した値が、入れた値と同じ多重集合(値が消えない・増えない)", multisetOk && pushed === input.length);
    // 入れ替え 1 回ごとのフレームが、親子の入れ替えになっている
    const swapOk = frames.every((f, k) => {
      const sw = f.edges.filter((e) => e.state === "swapping");
      if (sw.length === 0) return true;
      const e = sw[0];
      const prev = frames[k - 1].values;
      return sw.length === 1 && f.values[e.parent] === prev[e.child] && f.values[e.child] === prev[e.parent];
    });
    check("binary-heap: 入れ替えのフレームは、強調した親子の値をちょうど入れ替えている", swapOk);
  }

  // ---- Fenwick 木 ----
  {
    const { frames, tree, data, prefix, rangeSum } = ATREE.fenwickRun();
    const a = [...ATREE.FENWICK_DATA];
    a[ATREE.FENWICK_UPDATE.index - 1] += ATREE.FENWICK_UPDATE.delta;
    check("fenwick-tree: 元のデータ(更新後)が、別に計算した配列と一致", same(data, a));
    const naive = (l, r) => a.slice(l - 1, r).reduce((s, v) => s + v, 0);
    check("fenwick-tree: どの T[i] も、受け持ちの区間 (i − lowbit(i), i] の和(素朴な合計)と一致", tree.every((v, k) => v === naive(k + 1 - ((k + 1) & -(k + 1)) + 1, k + 1)));
    check(`fenwick-tree: 累積和(${prefix.map((p) => p.upTo).join("・")})が、素朴な合計と一致`, prefix.every((p) => p.sum === naive(1, p.upTo)));
    const { l, r } = ATREE.FENWICK_RANGE;
    check(`fenwick-tree: 区間 [${l}, ${r}] の和(${rangeSum})が素朴な合計と一致`, rangeSum === naive(l, r));
    // 辿った添字の列: 更新は i += lowbit(i)、問い合わせは i -= lowbit(i)
    const pathsOk = frames.every((f) => f.path.every((p, k) => {
      if (k === 0) return true;
      const i = f.path[k - 1] + 1;
      const j = p + 1;
      return j === i + (i & -i) || j === i - (i & -i);
    }));
    check("fenwick-tree: どのフレームでも、辿った添字の列が i ± lowbit(i) で進む", pathsOk);
    const bound = Math.floor(Math.log2(a.length)) + 1;
    check(`fenwick-tree: 辿る添字の数が高々 ⌊log₂n⌋+1 = ${bound} 個で、最後の説明の数と一致`, frames.every((f) => f.path.length <= bound) && frames.at(-1).description.includes(`= ${bound} 個`));
    const lowbit = (i) => i & -i;
    const naiveTree = Array.from({ length: a.length }, (_, k) => naive(k + 2 - lowbit(k + 1), k + 1));
    check("fenwick-tree: 最後のフレームの T の行が、素朴に作った木と一致", same(frames.at(-1).values, naiveTree));
  }

  // plot へ移した 12 件(第 2 弾。verify-plot-migration.mjs)
  runPlotMigrationChecks({ check, section });

  // hash・field・arraytree へ移した 8 件(第 3 弾。verify-batch3-migration.mjs)
  runBatch3Checks({ check, section });

  // geometry・scene3d・dp の表・signal へ移した最後の 12 件(第 4 弾。verify-batch4-migration.mjs)
  runBatch4Checks({ check, section });
}
