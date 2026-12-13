// zukan4 b05バッチ(20件、graph型)の独立照合。
// 入力定数(ZUKAN4_B05_INPUTS / データセット)は可視化側と共有するが、
// 計算はここで別に書き直す: 総当たり列挙・不動点方程式の別順序反復・
// 弦グラフ判定に使う分割精緻化などとの突き合わせ。
import { pathToFileURL } from "node:url";
import {
  ZUKAN4_B05_DATASETS,
  ZUKAN4_B05_INPUTS,
  ZUKAN4_B05_VISUALIZERS,
} from "../src/lib/zukan4-b05-visualizers.ts";

const IN = ZUKAN4_B05_INPUTS;
const DS = ZUKAN4_B05_DATASETS;
const VIZ = ZUKAN4_B05_VISUALIZERS;
const last = (frames) => frames[frames.length - 1];

function adjacency(ds) {
  const adj = new Map(ds.nodes.map((n) => [n.id, []]));
  for (const e of ds.edges) {
    adj.get(e.from).push({ to: e.to, w: e.weight, id: e.id });
    if (!ds.directed) adj.get(e.to).push({ to: e.from, w: e.weight, id: e.id });
  }
  return adj;
}

/** Floyd–Warshallで全点対最短距離を求める。 */
function floyd(ds) {
  const ids = ds.nodes.map((n) => n.id);
  const d = new Map(ids.map((i) => [i, new Map(ids.map((j) => [j, i === j ? 0 : Infinity]))]));
  for (const e of ds.edges) {
    if (e.weight < d.get(e.from).get(e.to)) d.get(e.from).set(e.to, e.weight);
    if (!ds.directed && e.weight < d.get(e.to).get(e.from)) d.get(e.to).set(e.from, e.weight);
  }
  for (const k of ids)
    for (const i of ids)
      for (const j of ids) {
        const via = d.get(i).get(k) + d.get(k).get(j);
        if (via < d.get(i).get(j)) d.get(i).set(j, via);
      }
  return d;
}

/** 全辺の流量を総当たりし、流量valueの最小費用を求める。 */
function bruteMinCostFlow(n, edges, source, sink, value) {
  let best = Infinity;
  const flow = new Array(edges.length).fill(0);
  const rec = (i) => {
    if (i === edges.length) {
      const balance = new Array(n).fill(0);
      let cost = 0;
      edges.forEach(([u, v, , c], j) => {
        balance[u] -= flow[j];
        balance[v] += flow[j];
        cost += flow[j] * c;
      });
      const ok = balance.every((bal, v) =>
        v === source ? bal === -value : v === sink ? bal === value : bal === 0,
      );
      if (ok && cost < best) best = cost;
      return;
    }
    for (let f = 0; f <= edges[i][2]; f++) {
      flow[i] = f;
      rec(i + 1);
    }
  };
  rec(0);
  return best;
}

/** 最終フレームの辺ラベル「流量/容量·費用」から流量列を取り出す。 */
function flowsFromLabels(ds, frame) {
  return ds.edges.map((e) => Number(frame.edgeLabels[e.id].split("/")[0]));
}

function bruteMinCut(ds) {
  const ids = ds.nodes.map((n) => n.id);
  let best = Infinity;
  for (let mask = 1; mask < (1 << ids.length) - 1; mask++) {
    if (!(mask & 1)) continue; // 補集合との重複を避ける
    const side = new Set(ids.filter((_, i) => mask & (1 << i)));
    const cut = ds.edges
      .filter((e) => side.has(e.from) !== side.has(e.to))
      .reduce((s, e) => s + e.weight, 0);
    if (cut < best) best = cut;
  }
  return best;
}

/** 彩色が正しいかと、総当たりの彩色数。 */
function chromaticNumber(ds) {
  const adj = adjacency(ds);
  const ids = ds.nodes.map((n) => n.id);
  for (let k = 1; k <= ids.length; k++) {
    const color = new Map();
    const rec = (i) => {
      if (i === ids.length) return true;
      const used = new Set(adj.get(ids[i]).map((x) => color.get(x.to)));
      for (let c = 0; c < k; c++) {
        if (used.has(c)) continue;
        color.set(ids[i], c);
        if (rec(i + 1)) return true;
        color.delete(ids[i]);
      }
      return false;
    };
    if (rec(0)) return k;
  }
  return ids.length;
}

function properColoring(ds, distances) {
  return ds.edges.every(
    (e) => distances[e.from] !== null && distances[e.from] !== distances[e.to],
  );
}

export function runZukan4B05Checks({ check, section, checkWellFormed }) {
  section("ZUKAN4-B05 (20件): 独立計算・総当たり・不変条件との照合");

  check("登録件数が20件", Object.keys(VIZ).length === 20, `${Object.keys(VIZ).length}件`);
  for (const [id, fn] of Object.entries(VIZ)) {
    const frames = fn();
    checkWellFormed(id, frames);
    const ds = DS[id];
    const nodeIds = new Set(ds.nodes.map((n) => n.id));
    const edgeIds = new Set(ds.edges.map((e) => e.id));
    const ok =
      ds.nodes.every((n) => n.x >= 0 && n.x <= 1 && n.y >= 0 && n.y <= 1) &&
      ds.nodes.every((n) => [...n.label].length <= 6) &&
      edgeIds.size === ds.edges.length &&
      ds.edges.every((e) => nodeIds.has(e.from) && nodeIds.has(e.to)) &&
      frames.length >= 5 &&
      frames.length <= 120 &&
      frames.every(
        (f) =>
          f.description.length > 0 &&
          Object.keys(f.nodeStates).length === ds.nodes.length &&
          Object.keys(f.edgeStates).length === ds.edges.length,
      ) &&
      JSON.stringify(fn()) === JSON.stringify(frames);
    check(`${id}: データセット・フレーム構造・決定性が正常`, ok, `frames=${frames.length}`);
  }

  // 目視改善4件: 全フレームで辺ラベルが流れ/距離を示す(空ラベルだけの図に戻らない)
  for (const id of ["abstract-interpretation", "k-center-approximation", "live-variable-analysis", "reaching-definitions-analysis"]) {
    const frames = VIZ[id]();
    check(
      `${id}: 全フレームに非空の辺ラベルがあり、全辺分そろっている`,
      frames.every((f) =>
        Object.keys(f.edgeLabels ?? {}).length === DS[id].edges.length &&
        Object.values(f.edgeLabels).some((v) => v !== "")),
    );
  }

  // 1. 最小費用流: 全流量の総当たり
  {
    const { n, edges, source, sink, flow } = IN.mcmf;
    const opt = bruteMinCostFlow(n, edges, source, sink, flow);
    const frame = last(VIZ["min-cost-max-flow"]());
    const flows = flowsFromLabels(DS["min-cost-max-flow"], frame);
    const cost = edges.reduce((s, e, i) => s + flows[i] * e[3], 0);
    check(
      "min-cost-max-flow: 総当たり最小費用と一致",
      cost === opt && frame.description.includes(`総費用${opt}`),
      `opt=${opt} got=${cost}`,
    );
  }

  // 2. サイクルキャンセリング: 流量2固定の総当たり
  {
    const { n, edges } = IN.cycleCanceling;
    const opt = bruteMinCostFlow(n, edges, 0, 3, 2);
    const frame = last(VIZ["cycle-canceling-algorithm"]());
    const flows = flowsFromLabels(DS["cycle-canceling-algorithm"], frame);
    const cost = edges.reduce((s, e, i) => s + flows[i] * e[3], 0);
    check(
      "cycle-canceling-algorithm: 流量を保ったまま総当たり最小費用に到達",
      cost === opt && frame.description.includes(`総費用${opt}`),
      `opt=${opt} got=${cost}`,
    );
  }

  // 3. Stoer–Wagner: 全部分集合のカット総当たり
  {
    const opt = bruteMinCut(DS["stoer-wagner-minimum-cut"]);
    const frame = last(VIZ["stoer-wagner-minimum-cut"]());
    check(
      "stoer-wagner-minimum-cut: 総当たり最小カットと一致",
      frame.description.includes(`最小カットは${opt}`),
      `opt=${opt}`,
    );
  }

  // 4. Karger: 総当たり最小カット(重み1)と、最終分割のカット値
  {
    const ds = DS["karger-minimum-cut"];
    const opt = bruteMinCut(ds);
    const frame = last(VIZ["karger-minimum-cut"]());
    const side = new Set(
      ds.nodes.filter((n) => frame.nodeStates[n.id] === "settled").map((n) => n.id),
    );
    const cut = ds.edges.filter((e) => side.has(e.from) !== side.has(e.to)).length;
    check(
      "karger-minimum-cut: 試行結果が総当たり最小カットに到達",
      cut === opt && frame.description.includes(`最小カットは${opt}`),
      `opt=${opt} got=${cut}`,
    );
  }

  // 5. König: 最大マッチングと最小頂点被覆を両方総当たり
  {
    const { left, right, edges } = IN.konig;
    let maxMatching = 0;
    for (let mask = 0; mask < 1 << edges.length; mask++) {
      const usedL = new Set();
      const usedR = new Set();
      let ok = true;
      edges.forEach(([u, v], i) => {
        if (!(mask & (1 << i))) return;
        if (usedL.has(u) || usedR.has(v)) ok = false;
        usedL.add(u);
        usedR.add(v);
      });
      if (ok) maxMatching = Math.max(maxMatching, usedL.size);
    }
    let minCover = Infinity;
    for (let mask = 0; mask < 1 << (left + right); mask++) {
      const coverL = new Set();
      const coverR = new Set();
      for (let i = 0; i < left; i++) if (mask & (1 << i)) coverL.add(i);
      for (let i = 0; i < right; i++) if (mask & (1 << (left + i))) coverR.add(i);
      if (edges.every(([u, v]) => coverL.has(u) || coverR.has(v))) {
        minCover = Math.min(minCover, coverL.size + coverR.size);
      }
    }
    const frame = last(VIZ["konig-bipartite-vertex-cover"]());
    const cover = DS["konig-bipartite-vertex-cover"].nodes
      .filter((n) => frame.nodeStates[n.id] === "settled")
      .map((n) => n.id);
    const coversAll = DS["konig-bipartite-vertex-cover"].edges.every(
      (e) => cover.includes(e.from) || cover.includes(e.to),
    );
    check(
      "konig-bipartite-vertex-cover: 被覆が全辺を覆い総当たり最小値と同数",
      coversAll && cover.length === minCover && maxMatching === minCover,
      `matching=${maxMatching} cover=${cover.length} minCover=${minCover}`,
    );
  }

  // 6. DAG最長路: 全パス総当たり
  {
    const ds = DS["dag-longest-path"];
    const adj = adjacency(ds);
    let best = -Infinity;
    const rec = (u, acc) => {
      if (u === "F") best = Math.max(best, acc);
      for (const { to, w } of adj.get(u)) rec(to, acc + w);
    };
    rec("A", 0);
    const frame = last(VIZ["dag-longest-path"]());
    check(
      "dag-longest-path: 全パス総当たりの最長値と一致",
      frame.distances.F === best && frame.description.includes(`長さ${best}`),
      `opt=${best}`,
    );
  }

  // 7. 到達定義: 方程式を逆順に反復する別実装の不動点
  {
    const { gen, kill, preds } = IN.reaching;
    const out = gen.map(() => new Set());
    for (let iter = 0; iter < 20; iter++) {
      for (let i = gen.length - 1; i >= 0; i--) {
        const inn = new Set();
        for (const p of preds[i]) for (const d of out[p]) inn.add(d);
        out[i] = new Set([...gen[i], ...[...inn].filter((d) => !kill[i].includes(d))]);
      }
    }
    const frame = last(VIZ["reaching-definitions-analysis"]());
    check(
      "reaching-definitions-analysis: OUT要素数が別順序の不動点と一致",
      out.every((s, i) => frame.distances[`B${i + 1}`] === s.size),
      `expected=${out.map((s) => s.size)}`,
    );
  }

  // 8. 生存変数: 前向き順序で反復する別実装の不動点
  {
    const { use, def, succ } = IN.live;
    const inn = use.map(() => new Set());
    for (let iter = 0; iter < 20; iter++) {
      for (let i = 0; i < use.length; i++) {
        const out = new Set();
        for (const s of succ[i]) for (const v of inn[s]) out.add(v);
        inn[i] = new Set([...use[i], ...[...out].filter((v) => !def[i].includes(v))]);
      }
    }
    const frame = last(VIZ["live-variable-analysis"]());
    check(
      "live-variable-analysis: IN要素数が別順序の不動点と一致",
      inn.every((s, i) => frame.distances[`B${i + 1}`] === s.size) &&
        frame.description.includes("IN={x,y}"),
      `expected=${inn.map((s) => s.size)}`,
    );
  }

  // 9. 利用可能式: 積集合の不動点を別順序で
  {
    const { gen, kill, preds } = IN.available;
    const all = [0, 1, 2];
    const out = gen.map(() => new Set(all));
    for (let iter = 0; iter < 20; iter++) {
      for (let i = gen.length - 1; i >= 0; i--) {
        const inn =
          preds[i].length === 0
            ? new Set()
            : new Set(all.filter((e) => preds[i].every((p) => out[p].has(e))));
        out[i] = new Set([...gen[i], ...[...inn].filter((e) => !kill[i].includes(e))]);
      }
    }
    const frame = last(VIZ["available-expressions-analysis"]());
    check(
      "available-expressions-analysis: OUT要素数が別順序の不動点と一致",
      out.every((s, i) => frame.distances[`B${i + 1}`] === s.size) &&
        frame.description.includes("IN={a+b}"),
      `expected=${out.map((s) => s.size)}`,
    );
  }

  // 10. Andersen: 包含制約を満たす最小不動点を制約の逆順反復で
  {
    const { n, constraints } = IN.pointer;
    const pts = Array.from({ length: n }, () => new Set());
    for (let iter = 0; iter < 20; iter++) {
      for (const [kind, dst, src] of [...constraints].reverse()) {
        if (kind === 0) pts[dst].add(src);
        else if (kind === 1) for (const x of pts[src]) pts[dst].add(x);
        else if (kind === 2)
          for (const x of pts[src]) for (const y of pts[x]) pts[dst].add(y);
        else for (const x of pts[dst]) for (const y of pts[src]) pts[x].add(y);
      }
    }
    const frame = last(VIZ["andersen-pointer-analysis"]());
    const names = ["p", "q", "r", "s", "a", "b"];
    check(
      "andersen-pointer-analysis: 指し先個数が最小不動点と一致",
      pts.every((s, i) => frame.distances[names[i]] === s.size) &&
        frame.description.includes("pts(s)={b}"),
      `expected=${pts.map((s) => s.size)}`,
    );
  }

  // 11. Steensgaard: 等式合併を別実装(同値類の明示的併合)で
  {
    const { n, constraints } = IN.pointer;
    let classes = Array.from({ length: n }, (_, i) => new Set([i]));
    const ptsOf = new Map(Array.from({ length: n }, (_, i) => [i, new Set()]));
    const classOf = (x) => classes.find((c) => c.has(x));
    const merge = (x, y) => {
      const cx = classOf(x);
      const cy = classOf(y);
      if (cx === cy) return;
      for (const v of cy) cx.add(v);
      classes = classes.filter((c) => c !== cy);
      const merged = new Set();
      for (const v of cx) for (const t of ptsOf.get(v)) merged.add(t);
      for (const v of cx) ptsOf.set(v, merged);
    };
    for (let iter = 0; iter < 20; iter++) {
      for (const [kind, dst, src] of constraints) {
        if (kind === 0) ptsOf.get(dst).add(src);
        else if (kind === 1) merge(dst, src);
        else if (kind === 2) for (const x of [...ptsOf.get(src)]) merge(dst, x);
        else for (const x of [...ptsOf.get(dst)]) merge(x, src);
      }
    }
    const frame = last(VIZ["steensgaard-pointer-analysis"]());
    const names = ["p", "q", "r", "s", "a", "b"];
    check(
      "steensgaard-pointer-analysis: 指し先個数が等式合併の結果と一致",
      names.every((name, i) => frame.distances[name] === ptsOf.get(i).size) &&
        frame.description.includes("pts(s)={b}"),
      `expected=${names.map((_, i) => ptsOf.get(i).size)}`,
    );
  }

  // 12. 抽象解釈: 実際の到達値を列挙し、区間がそれを含み粗すぎないか
  {
    const { start, limit, step } = IN.abstract;
    const reached = new Set();
    let x = start;
    while (x < limit) {
      reached.add(x);
      x += step;
    }
    reached.add(x);
    const frame = last(VIZ["abstract-interpretation"]());
    const m = frame.description.match(/判定点で x∈\[(\d+), (\d+)\]、終了時 x∈\[(\d+), (\d+)\]/);
    const ok =
      m !== null &&
      Number(m[1]) <= Math.min(...reached) &&
      Number(m[2]) >= Math.max(...reached) &&
      Number(m[3]) <= x &&
      Number(m[4]) >= x &&
      Number(m[4]) - Number(m[3]) <= step;
    check("abstract-interpretation: 区間が実到達値を含み幅がstep以下", ok, frame.description);
  }

  // 13. 中国人郵便配達: 奇数次数頂点の全ペアリング総当たり+路の検証
  {
    const ds = DS["chinese-postman-problem"];
    const adj = adjacency(ds);
    const odd = ds.nodes.filter((n) => adj.get(n.id).length % 2 === 1).map((n) => n.id);
    const d = floyd(ds);
    let bestPairing = Infinity;
    const rec = (rest, acc) => {
      if (rest.length === 0) {
        bestPairing = Math.min(bestPairing, acc);
        return;
      }
      for (let i = 1; i < rest.length; i++) {
        rec(
          rest.filter((_, j) => j !== 0 && j !== i),
          acc + d.get(rest[0]).get(rest[i]),
        );
      }
    };
    rec(odd, 0);
    const total = ds.edges.reduce((s, e) => s + e.weight, 0) + bestPairing;
    const frame = last(VIZ["chinese-postman-problem"]());
    const route = frame.description.match(/配達路は ([A-D](?:→[A-D])+) /)[1].split("→");
    const traversed = new Set();
    let routeCost = 0;
    for (let i = 0; i + 1 < route.length; i++) {
      const e = ds.edges.find(
        (x) =>
          (x.from === route[i] && x.to === route[i + 1]) ||
          (x.from === route[i + 1] && x.to === route[i]),
      );
      traversed.add(e.id);
      routeCost += e.weight;
    }
    check(
      "chinese-postman-problem: 全辺を通る閉路で総長が総当たり最適値と一致",
      route[0] === route[route.length - 1] &&
        traversed.size === ds.edges.length &&
        routeCost === total &&
        frame.description.includes(`総長${total}`),
      `opt=${total} route=${route.join("→")} cost=${routeCost}`,
    );
  }

  // 14. Steiner木近似: 辺部分集合の総当たり最適値との比
  {
    const ds = DS["steiner-tree-approximation"];
    const terminals = IN.steiner.terminals.map((i) => "ABCDEF"[i]);
    let opt = Infinity;
    for (let mask = 0; mask < 1 << ds.edges.length; mask++) {
      const parent = new Map(ds.nodes.map((n) => [n.id, n.id]));
      const find = (x) => {
        while (parent.get(x) !== x) {
          parent.set(x, parent.get(parent.get(x)));
          x = parent.get(x);
        }
        return x;
      };
      let cost = 0;
      ds.edges.forEach((e, i) => {
        if (mask & (1 << i)) {
          parent.set(find(e.from), find(e.to));
          cost += e.weight;
        }
      });
      if (terminals.every((t) => find(t) === find(terminals[0]))) {
        opt = Math.min(opt, cost);
      }
    }
    const frame = last(VIZ["steiner-tree-approximation"]());
    const treeCost = ds.edges
      .filter((e) => frame.edgeStates[e.id] === "tree")
      .reduce((s, e) => s + e.weight, 0);
    check(
      "steiner-tree-approximation: 費用が最適値以上・2倍以内",
      treeCost >= opt && treeCost <= 2 * opt,
      `opt=${opt} got=${treeCost}`,
    );
  }

  // 15. k-center: 中心候補の全組み合わせ総当たり
  {
    const { points, k } = IN.kCenter;
    const dist = (i, j) => Math.hypot(points[i][0] - points[j][0], points[i][1] - points[j][1]);
    let opt = Infinity;
    const rec = (start, chosen) => {
      if (chosen.length === k) {
        const radius = Math.max(
          ...points.map((_, i) => Math.min(...chosen.map((c) => dist(i, c)))),
        );
        opt = Math.min(opt, radius);
        return;
      }
      for (let i = start; i < points.length; i++) rec(i + 1, [...chosen, i]);
    };
    rec(0, []);
    const frame = last(VIZ["k-center-approximation"]());
    const radius = Number(frame.description.match(/半径は([\d.]+)/)[1]);
    check(
      "k-center-approximation: 半径が最適値以上・2倍以内",
      radius >= opt - 0.01 && radius <= 2 * opt + 0.01,
      `opt=${opt.toFixed(2)} got=${radius}`,
    );
  }

  // 16〜17. 彩色: 正当性と総当たり彩色数
  for (const id of ["dsatur-graph-coloring", "welsh-powell-graph-coloring"]) {
    const ds = DS[id];
    const frame = last(VIZ[id]());
    const used = new Set(Object.values(frame.distances)).size;
    const chi = chromaticNumber(ds);
    check(
      `${id}: 彩色が正しく色数が彩色数以上`,
      properColoring(ds, frame.distances) && used >= chi,
      `used=${used} chi=${chi}`,
    );
  }

  // 18. k-core: kごとの剥離でcore数を定義どおりに求める
  {
    const ds = DS["k-core-decomposition"];
    const adj = adjacency(ds);
    const ids = ds.nodes.map((n) => n.id);
    const coreness = Object.fromEntries(ids.map((id) => [id, 0]));
    for (let k = 1; k <= ids.length; k++) {
      const alive = new Set(ids);
      let changed = true;
      while (changed) {
        changed = false;
        for (const id of [...alive]) {
          const deg = adj.get(id).filter((x) => alive.has(x.to)).length;
          if (deg < k) {
            alive.delete(id);
            changed = true;
          }
        }
      }
      for (const id of alive) coreness[id] = k;
    }
    const frame = last(VIZ["k-core-decomposition"]());
    check(
      "k-core-decomposition: core数が定義どおりの剥離と一致",
      ids.every((id) => frame.distances[id] === coreness[id]),
      `expected=${JSON.stringify(coreness)}`,
    );
  }

  // 19. ラベル伝播: 最終ラベルが安定(もう1回更新しても不変)で橋の両端が別
  {
    const ds = DS["label-propagation-community-detection"];
    const adj = adjacency(ds);
    const ids = ds.nodes.map((n) => n.id);
    const frame = last(VIZ["label-propagation-community-detection"]());
    const labels = ids.map((id) => frame.distances[id]);
    const next = ids.map((id) => {
      const counts = new Map();
      for (const { to } of adj.get(id)) {
        const lab = labels[ids.indexOf(to)];
        counts.set(lab, (counts.get(lab) ?? 0) + 1);
      }
      return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0];
    });
    check(
      "label-propagation-community-detection: ラベルが安定し2コミュニティに分離",
      next.every((lab, i) => lab === labels[i]) &&
        new Set(labels).size === 2 &&
        labels[ids.indexOf("C")] !== labels[ids.indexOf("D")],
      `labels=${labels}`,
    );
  }

  // 20. Lex-BFS: 分割精緻化による別実装と順序を照合
  {
    const ds = DS["lexicographic-breadth-first-search"];
    const adj = adjacency(ds);
    const ids = ds.nodes.map((n) => n.id);
    const start = ids[IN.lexBfs.start];
    let cells = [[start], ids.filter((id) => id !== start)];
    const order = [];
    while (cells.length > 0) {
      const cell = cells[0];
      const v = cell.shift();
      if (cell.length === 0) cells.shift();
      order.push(v);
      const neighbors = new Set(adj.get(v).map((x) => x.to));
      const refined = [];
      for (const c of cells) {
        const inside = c.filter((id) => neighbors.has(id));
        const outside = c.filter((id) => !neighbors.has(id));
        if (inside.length > 0) refined.push(inside);
        if (outside.length > 0) refined.push(outside);
      }
      cells = refined;
    }
    const frame = last(VIZ["lexicographic-breadth-first-search"]());
    check(
      "lexicographic-breadth-first-search: 分割精緻化の順序と一致",
      order.every((id, i) => frame.distances[id] === i + 1),
      `expected=${order.join("→")}`,
    );
  }
}

// 単体実行用ランナー: node --experimental-strip-types scripts/verify-zukan4-b05.mjs
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let pass = 0;
  let fail = 0;
  const check = (name, condition, detail) => {
    if (condition) {
      pass++;
    } else {
      fail++;
      console.log(`  FAIL ${name}${detail ? `: ${detail}` : ""}`);
    }
  };
  const section = (title) => console.log(`\n=== ${title} ===`);
  const checkWellFormed = (name, frames) => {
    check(
      `${name}: 構造が正常`,
      Array.isArray(frames) &&
        frames.length > 0 &&
        typeof frames[frames.length - 1]?.description === "string" &&
        frames[frames.length - 1].description.length > 0,
    );
  };
  runZukan4B05Checks({ check, section, checkWellFormed });
  console.log(`\n${pass} passed, ${fail} failed`);
  if (fail > 0) process.exitCode = 1;
}
