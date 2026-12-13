import type {
  GraphDataset,
  GraphEdge,
  GraphEdgeState,
  GraphFrame,
  GraphNode,
  GraphNodeState,
} from "./graph-visualizers.ts";

/**
 * zukan4 b05バッチ(20件、graph型)。各可視化は固定の小さい入力に対して
 * 実際の計算を行い、その過程をフレーム化する。入力定数は
 * ZUKAN4_B05_INPUTS と各データセットに明記し、verify側と共有するのは
 * 入力だけ(計算はverify側で独立に書き直す)。
 * 辺ラベルは重み・流量が意味を持つ図だけ表示し、無重み図では空文字で消す。
 * 円内ラベルは短く保ち、集合や数値はdescriptionとdistancesで示す。
 */

const nd = (id: string, label: string, x: number, y: number): GraphNode => ({ id, label, x, y });
const ed = (id: string, from: string, to: string, weight = 1): GraphEdge => ({ id, from, to, weight });

type Opt = {
  v?: string[];
  s?: string[];
  e?: Record<string, GraphEdgeState>;
  d?: Record<string, number | null>;
  l?: Record<string, string>;
};

/** フレーム生成の共通部。全ノード/全辺の状態を毎フレーム持つことを保証する。 */
class B {
  frames: GraphFrame[] = [];
  ds: GraphDataset;
  weighted: boolean;
  constructor(ds: GraphDataset, weighted = false) {
    this.ds = ds;
    this.weighted = weighted;
  }
  push(description: string, o: Opt = {}): void {
    const nodeStates: Record<string, GraphNodeState> = {};
    for (const n of this.ds.nodes) nodeStates[n.id] = "idle";
    for (const id of o.v ?? []) nodeStates[id] = "visited";
    for (const id of o.s ?? []) nodeStates[id] = "settled";
    const edgeStates: Record<string, GraphEdgeState> = {};
    for (const e of this.ds.edges) edgeStates[e.id] = "idle";
    for (const [id, st] of Object.entries(o.e ?? {})) edgeStates[id] = st;
    const edgeLabels: Record<string, string> = {};
    if (!this.weighted) for (const e of this.ds.edges) edgeLabels[e.id] = "";
    Object.assign(edgeLabels, o.l ?? {});
    this.frames.push({
      nodeStates,
      edgeStates,
      distances: o.d ?? {},
      edgeLabels,
      description,
    });
  }
}

const LETTERS = "ABCDEFGH";

function adjacency(ds: GraphDataset): Map<string, { to: string; w: number; id: string }[]> {
  const adj = new Map<string, { to: string; w: number; id: string }[]>(
    ds.nodes.map((n) => [n.id, []]),
  );
  for (const e of ds.edges) {
    adj.get(e.from)!.push({ to: e.to, w: e.weight, id: e.id });
    if (!ds.directed) adj.get(e.to)!.push({ to: e.from, w: e.weight, id: e.id });
  }
  return adj;
}

function edgeIdBetween(ds: GraphDataset, a: string, b: string): string {
  const e = ds.edges.find(
    (x) => (x.from === a && x.to === b) || (!ds.directed && x.from === b && x.to === a),
  );
  return e ? e.id : "";
}

function pathEdgeStates(
  ds: GraphDataset,
  path: string[],
  state: GraphEdgeState,
): Record<string, GraphEdgeState> {
  const out: Record<string, GraphEdgeState> = {};
  for (let i = 0; i + 1 < path.length; i++) {
    const id = edgeIdBetween(ds, path[i], path[i + 1]);
    if (id) out[id] = state;
  }
  return out;
}

/** 素朴なダイクストラ(頂点数が小さいので線形走査)。 */
function dijkstra(
  ds: GraphDataset,
  start: string,
): { dist: Map<string, number>; prev: Map<string, string> } {
  const adj = adjacency(ds);
  const dist = new Map<string, number>(ds.nodes.map((n) => [n.id, Infinity]));
  const prev = new Map<string, string>();
  dist.set(start, 0);
  const done = new Set<string>();
  for (;;) {
    let u: string | null = null;
    let best = Infinity;
    for (const n of ds.nodes) {
      if (done.has(n.id)) continue;
      const d = dist.get(n.id)!;
      if (d < best) {
        best = d;
        u = n.id;
      }
    }
    if (u === null || best === Infinity) break;
    done.add(u);
    for (const { to, w } of adj.get(u)!) {
      if (best + w < dist.get(to)!) {
        dist.set(to, best + w);
        prev.set(to, u);
      }
    }
  }
  return { dist, prev };
}

function pathOf(prev: Map<string, string>, start: string, goal: string): string[] {
  const path = [goal];
  let cur = goal;
  while (cur !== start) {
    const p = prev.get(cur);
    if (p === undefined) return [];
    path.unshift(p);
    cur = p;
  }
  return path;
}

// ===========================================================================
// 入力定数(verifyと共有するのはここまで。計算は共有しない)
// 頂点は記事の実装例と同じく0始まりの番号で書く。
// ===========================================================================
export const ZUKAN4_B05_INPUTS = {
  // [from, to, capacity, cost]
  mcmf: {
    n: 4,
    edges: [
      [0, 1, 2, 1],
      [0, 2, 2, 3],
      [1, 2, 1, 1],
      [1, 3, 2, 2],
      [2, 3, 2, 1],
    ] as [number, number, number, number][],
    source: 0,
    sink: 3,
    flow: 3,
  },
  cycleCanceling: {
    n: 4,
    edges: [
      [0, 1, 2, 1],
      [0, 2, 2, 2],
      [1, 2, 1, 1],
      [1, 3, 2, 5],
      [2, 3, 2, 1],
    ] as [number, number, number, number][],
    initialFlow: [2, 0, 1, 1, 1],
  },
  karger: { seed: 42, trials: 50 },
  konig: {
    left: 4,
    right: 4,
    edges: [
      [0, 0],
      [0, 1],
      [1, 0],
      [2, 1],
      [2, 2],
      [3, 2],
    ] as [number, number][],
  },
  // 定義番号: 0:x@B1, 1:y@B1, 2:x@B2, 3:z@B3
  reaching: {
    gen: [[0, 1], [2], [3], []] as number[][],
    kill: [[], [0], [], []] as number[][],
    preds: [[], [0], [0], [1, 2]] as number[][],
  },
  // 変数番号: 0:x, 1:y, 2:z
  live: {
    use: [[], [0], [2], [1, 2]] as number[][],
    def: [[0], [2], [1], []] as number[][],
    succ: [[1], [2, 3], [1], []] as number[][],
  },
  // 式番号: 0:a+b, 1:c*d, 2:a-b
  available: {
    gen: [[0, 1], [2], [0], []] as number[][],
    kill: [[], [1], [2], []] as number[][],
    preds: [[], [0], [0], [1, 2]] as number[][],
  },
  // 場所番号: 0:p, 1:q, 2:r, 3:s, 4:a, 5:b
  // 制約 [種別, dst, src] 種別0:dst=&src 1:dst=src 2:dst=*src 3:*dst=src
  pointer: {
    n: 6,
    constraints: [
      [0, 0, 4],
      [0, 1, 5],
      [1, 2, 0],
      [3, 2, 1],
      [2, 3, 0],
    ] as [number, number, number][],
  },
  abstract: { start: 0, limit: 10, step: 2 },
  steiner: { terminals: [0, 2, 5] },
  kCenter: {
    points: [
      [0, 0],
      [2, 1],
      [3, 0],
      [10, 0],
      [12, 1],
      [11, 3],
    ] as [number, number][],
    k: 2,
  },
  lexBfs: { start: 0 },
};

// ===========================================================================
// 1. 最小費用流(min-cost-max-flow)
// ===========================================================================
const MCMF_DS: GraphDataset = {
  directed: true,
  nodes: [nd("S", "S", 0.06, 0.5), nd("A", "A", 0.48, 0.12), nd("B", "B", 0.48, 0.88), nd("T", "T", 0.94, 0.5)],
  edges: [
    ed("sa", "S", "A", 1),
    ed("sb", "S", "B", 3),
    ed("ab", "A", "B", 1),
    ed("at", "A", "T", 2),
    ed("bt", "B", "T", 1),
  ],
};

type ResidualEdge = { to: number; rev: number; cap: number; cost: number; orig: number };

function mcmfSteps(): GraphFrame[] {
  const { n, edges, source, sink, flow: want } = ZUKAN4_B05_INPUTS.mcmf;
  const ids = ["S", "A", "B", "T"];
  const graph: ResidualEdge[][] = Array.from({ length: n }, () => []);
  edges.forEach(([u, v, cap, cost], i) => {
    graph[u].push({ to: v, rev: graph[v].length, cap, cost, orig: i });
    graph[v].push({ to: u, rev: graph[u].length - 1, cap: 0, cost: -cost, orig: -1 });
  });
  const flowOn = edges.map(() => 0);
  const labels = (): Record<string, string> =>
    Object.fromEntries(
      MCMF_DS.edges.map((e, i) => [e.id, `${flowOn[i]}/${edges[i][2]}·${edges[i][3]}`]),
    );
  const b = new B(MCMF_DS, true);
  b.push(
    `初期状態: 辺ラベルは「流量/容量·単位費用」。SからTへ流量${want}を最小費用で送る。残余グラフで最安の増加路を繰り返し探す`,
    { v: ["S", "T"], l: labels() },
  );
  let sent = 0;
  let totalCost = 0;
  while (sent < want) {
    // 残余グラフ上のベルマン・フォード(負の逆辺があるため)
    const dist = new Array<number>(n).fill(Infinity);
    const prevV = new Array<number>(n).fill(-1);
    const prevE = new Array<number>(n).fill(-1);
    dist[source] = 0;
    for (let iter = 0; iter < n; iter++) {
      let updated = false;
      for (let u = 0; u < n; u++) {
        if (dist[u] === Infinity) continue;
        graph[u].forEach((e, i) => {
          if (e.cap > 0 && dist[u] + e.cost < dist[e.to]) {
            dist[e.to] = dist[u] + e.cost;
            prevV[e.to] = u;
            prevE[e.to] = i;
            updated = true;
          }
        });
      }
      if (!updated) break;
    }
    if (dist[sink] === Infinity) break;
    let add = want - sent;
    for (let v = sink; v !== source; v = prevV[v]) {
      add = Math.min(add, graph[prevV[v]][prevE[v]].cap);
    }
    const path: string[] = [];
    for (let v = sink; ; v = prevV[v]) {
      path.unshift(ids[v]);
      if (v === source) break;
    }
    b.push(
      `最安の増加路 ${path.join("→")} は単位費用${dist[sink]}。ボトルネック容量は${add}なので${add}単位流せる`,
      { v: path, e: pathEdgeStates(MCMF_DS, path, "checking"), l: labels() },
    );
    for (let v = sink; v !== source; v = prevV[v]) {
      const e = graph[prevV[v]][prevE[v]];
      e.cap -= add;
      graph[v][e.rev].cap += add;
      if (e.orig >= 0) flowOn[e.orig] += add;
      else {
        const rev = graph[v][e.rev];
        if (rev.orig >= 0) flowOn[rev.orig] -= add;
      }
    }
    sent += add;
    totalCost += add * dist[sink];
    b.push(
      `${add}単位を流した。累計流量${sent}/${want}、累計費用${totalCost}`,
      { v: path, e: pathEdgeStates(MCMF_DS, path, "relaxed"), l: labels() },
    );
  }
  const used = MCMF_DS.edges.filter((_, i) => flowOn[i] > 0).map((e) => e.id);
  b.push(
    `結論: 流量${sent}を総費用${totalCost}で送れた。各増加路がその時点の最安だったため、この費用が最小である`,
    {
      s: ids,
      e: Object.fromEntries(used.map((id) => [id, "tree" as GraphEdgeState])),
      l: labels(),
    },
  );
  return b.frames;
}

// ===========================================================================
// 2. サイクルキャンセリング(cycle-canceling-algorithm)
// ===========================================================================
const CYCLE_DS: GraphDataset = {
  directed: true,
  nodes: MCMF_DS.nodes,
  edges: [
    ed("sa", "S", "A", 1),
    ed("sb", "S", "B", 2),
    ed("ab", "A", "B", 1),
    ed("at", "A", "T", 5),
    ed("bt", "B", "T", 1),
  ],
};

function cycleCancelingSteps(): GraphFrame[] {
  const { n, edges, initialFlow } = ZUKAN4_B05_INPUTS.cycleCanceling;
  const ids = ["S", "A", "B", "T"];
  const flowOn = [...initialFlow];
  const cost = (): number => edges.reduce((sum, e, i) => sum + flowOn[i] * e[3], 0);
  const labels = (): Record<string, string> =>
    Object.fromEntries(
      CYCLE_DS.edges.map((e, i) => [e.id, `${flowOn[i]}/${edges[i][2]}·${edges[i][3]}`]),
    );
  const b = new B(CYCLE_DS, true);
  b.push(
    `初期状態: 流量2の実行可能流が既にある(総費用${cost()})。辺ラベルは「流量/容量·単位費用」。流量は変えず、残余グラフの負閉路だけを探す`,
    { v: ["S", "T"], l: labels() },
  );
  b.push(
    "流量保存を確認: Aでは流入2=流出2、Bでは流入1=流出1。あとは費用だけを下げればよい",
    { v: ["A", "B"], l: labels() },
  );
  for (;;) {
    // 残余辺: 順方向(空き容量, +費用)と逆方向(流量分, -費用)
    type RE = { from: number; to: number; cap: number; cost: number; orig: number; dir: number };
    const residual: RE[] = [];
    edges.forEach(([u, v, cap, c], i) => {
      if (flowOn[i] < cap) residual.push({ from: u, to: v, cap: cap - flowOn[i], cost: c, orig: i, dir: 1 });
      if (flowOn[i] > 0) residual.push({ from: v, to: u, cap: flowOn[i], cost: -c, orig: i, dir: -1 });
    });
    // 全頂点距離0からベルマン・フォードし、n回目に更新された頂点から閉路を復元
    const dist = new Array<number>(n).fill(0);
    const prev = new Array<RE | null>(n).fill(null);
    let x = -1;
    for (let iter = 0; iter < n; iter++) {
      x = -1;
      for (const e of residual) {
        if (dist[e.from] + e.cost < dist[e.to]) {
          dist[e.to] = dist[e.from] + e.cost;
          prev[e.to] = e;
          x = e.to;
        }
      }
    }
    if (x === -1) break;
    let y = x;
    for (let i = 0; i < n; i++) y = prev[y]!.from;
    const cycle: RE[] = [];
    let cur = y;
    do {
      const e = prev[cur]!;
      cycle.push(e);
      cur = e.from;
    } while (cur !== y);
    cycle.reverse();
    const cycleCost = cycle.reduce((s, e) => s + e.cost, 0);
    const add = Math.min(...cycle.map((e) => e.cap));
    const names = cycle.map((e) => ids[e.from]);
    const edgeStates: Record<string, GraphEdgeState> = {};
    for (const e of cycle) edgeStates[CYCLE_DS.edges[e.orig].id] = "checking";
    b.push(
      `負閉路 ${[...names, names[0]].join("→")} を発見(1単位あたり費用${cycleCost})。この向きに流し替えると総費用が下がる`,
      { v: names, e: edgeStates, l: labels() },
    );
    for (const e of cycle) flowOn[e.orig] += e.dir * add;
    const relaxed: Record<string, GraphEdgeState> = {};
    for (const e of cycle) relaxed[CYCLE_DS.edges[e.orig].id] = "relaxed";
    b.push(
      `ボトルネック${add}単位を閉路に沿って流し替えた。流量2は保たれたまま総費用は${cost()}になった`,
      { v: names, e: relaxed, l: labels() },
    );
  }
  const used = CYCLE_DS.edges.filter((_, i) => flowOn[i] > 0).map((e) => e.id);
  b.push(
    `結論: 残余グラフに負閉路が無くなった。流量2のまま総費用${cost()}が最小である`,
    {
      s: ids,
      e: Object.fromEntries(used.map((id) => [id, "tree" as GraphEdgeState])),
      l: labels(),
    },
  );
  return b.frames;
}

// ===========================================================================
// 3. Stoer–Wagner法(stoer-wagner-minimum-cut)
// ===========================================================================
const STOER_DS: GraphDataset = {
  directed: false,
  nodes: [
    nd("A", "A", 0.08, 0.15),
    nd("B", "B", 0.08, 0.85),
    nd("C", "C", 0.36, 0.5),
    nd("D", "D", 0.64, 0.5),
    nd("E", "E", 0.92, 0.15),
    nd("F", "F", 0.92, 0.85),
  ],
  edges: [
    ed("ab", "A", "B", 3),
    ed("ac", "A", "C", 2),
    ed("bc", "B", "C", 3),
    ed("cd", "C", "D", 1),
    ed("be", "B", "E", 1),
    ed("de", "D", "E", 3),
    ed("df", "D", "F", 2),
    ed("ef", "E", "F", 3),
  ],
};

function stoerWagnerSteps(): GraphFrame[] {
  const ds = STOER_DS;
  const b = new B(ds, true);
  // 超頂点: members と、他の超頂点への辺重みの合計
  type Super = { members: string[]; w: Map<string, number> };
  const key = (members: string[]): string => members.join("");
  let supers: Super[] = ds.nodes.map((n) => ({ members: [n.id], w: new Map() }));
  const byKey = (): Map<string, Super> => new Map(supers.map((s) => [key(s.members), s]));
  for (const e of ds.edges) {
    byKey().get(e.from)!.w.set(e.to, e.weight);
    byKey().get(e.to)!.w.set(e.from, e.weight);
  }
  b.push(
    "初期状態: 辺ラベルは重み。始点・終点を指定しない全体の最小カットを求める。各フェーズで「最後に追加された超頂点側を切り離すカット」を調べ、最後の2超頂点を併合する",
    { v: ["C", "D"] },
  );
  let bestCut = Infinity;
  let bestSide: string[] = [];
  let phase = 0;
  while (supers.length > 1) {
    phase++;
    const added: Super[] = [];
    const conn = new Map<string, number>(supers.map((s) => [key(s.members), 0]));
    const remaining = new Set(supers.map((s) => key(s.members)));
    while (remaining.size > 0) {
      let pick: Super | null = null;
      let pickConn = -1;
      for (const s of supers) {
        const k = key(s.members);
        if (!remaining.has(k)) continue;
        const c = conn.get(k)!;
        if (c > pickConn) {
          pickConn = c;
          pick = s;
        }
      }
      const chosen = pick!;
      remaining.delete(key(chosen.members));
      added.push(chosen);
      for (const [other, w] of chosen.w) {
        if (remaining.has(other)) conn.set(other, conn.get(other)! + w);
      }
      if (added.length > 1 && remaining.size > 0) {
        b.push(
          `[フェーズ${phase}] 追加済み集合への接続重みが最大の ${key(chosen.members)} を追加(接続重み${pickConn})。順序: ${added.map((s) => key(s.members)).join("→")}`,
          { v: added.flatMap((s) => s.members) },
        );
      }
    }
    const last = added[added.length - 1];
    const second = added[added.length - 2];
    const cut = [...last.w.values()].reduce((s, w) => s + w, 0);
    if (cut < bestCut) {
      bestCut = cut;
      bestSide = [...last.members];
    }
    b.push(
      `[フェーズ${phase}] 最後の ${key(last.members)} を切り離すカットは${cut}(現在の最小候補${bestCut})。最後の2つ ${key(second.members)} と ${key(last.members)} を併合する`,
      { v: second.members, s: last.members },
    );
    // 併合: second と last を1つの超頂点にする
    const mergedMembers = [...second.members, ...last.members].sort();
    const merged: Super = { members: mergedMembers, w: new Map() };
    const rest = supers.filter((s) => s !== second && s !== last);
    for (const s of rest) {
      const w =
        (second.w.get(key(s.members)) ?? 0) + (last.w.get(key(s.members)) ?? 0);
      if (w > 0) {
        merged.w.set(key(s.members), w);
        s.w.delete(key(second.members));
        s.w.delete(key(last.members));
        s.w.set(key(mergedMembers), w);
      }
    }
    supers = [...rest, merged];
  }
  const others = ds.nodes.map((n) => n.id).filter((id) => !bestSide.includes(id));
  const cutEdges = ds.edges
    .filter((e) => bestSide.includes(e.from) !== bestSide.includes(e.to))
    .map((e) => e.id);
  b.push(
    `結論: 最小カットは${bestCut}で、分割は {${bestSide.join(",")}} と {${others.join(",")}}。赤い辺がカット辺である`,
    {
      s: bestSide,
      v: others,
      e: Object.fromEntries(cutEdges.map((id) => [id, "rejected" as GraphEdgeState])),
    },
  );
  return b.frames;
}

// ===========================================================================
// 4. Karger法(karger-minimum-cut)
// ===========================================================================
const KARGER_DS: GraphDataset = {
  directed: false,
  nodes: [
    nd("A", "A", 0.06, 0.12),
    nd("B", "B", 0.34, 0.12),
    nd("C", "C", 0.34, 0.88),
    nd("D", "D", 0.06, 0.88),
    nd("E", "E", 0.66, 0.12),
    nd("F", "F", 0.66, 0.88),
    nd("G", "G", 0.94, 0.12),
    nd("H", "H", 0.94, 0.88),
  ],
  edges: [
    ed("ab", "A", "B"), ed("ac", "A", "C"), ed("ad", "A", "D"),
    ed("bc", "B", "C"), ed("bd", "B", "D"), ed("cd", "C", "D"),
    ed("ef", "E", "F"), ed("eg", "E", "G"), ed("eh", "E", "H"),
    ed("fg", "F", "G"), ed("fh", "F", "H"), ed("gh", "G", "H"),
    ed("be", "B", "E"), ed("cf", "C", "F"),
  ],
};

function kargerSteps(): GraphFrame[] {
  const ds = KARGER_DS;
  const { seed, trials } = ZUKAN4_B05_INPUTS.karger;
  const ids = ds.nodes.map((n) => n.id);
  const edgePairs = ds.edges.map((e) => [ids.indexOf(e.from), ids.indexOf(e.to)] as [number, number]);
  let state = seed;
  const rnd = (): number => {
    state = ((Math.imul(1103515245, state) + 12345) >>> 0) % 2147483648;
    return state;
  };
  type Trial = { cut: number; side: number[]; choices: number[] };
  let best: Trial | null = null;
  for (let t = 0; t < trials; t++) {
    const parent = ids.map((_, i) => i);
    const find = (x: number): number => {
      while (parent[x] !== x) {
        parent[x] = parent[parent[x]];
        x = parent[x];
      }
      return x;
    };
    let comps = ids.length;
    const choices: number[] = [];
    while (comps > 2) {
      const cand = edgePairs
        .map((e, i) => i)
        .filter((i) => find(edgePairs[i][0]) !== find(edgePairs[i][1]));
      const pick = cand[rnd() % cand.length];
      choices.push(pick);
      parent[find(edgePairs[pick][0])] = find(edgePairs[pick][1]);
      comps--;
    }
    const cut = edgePairs.filter(([a, c]) => find(a) !== find(c)).length;
    const side = ids.map((_, i) => i).filter((i) => find(i) === find(0));
    if (best === null || cut < best.cut) best = { cut, side, choices };
  }
  const winner = best!;
  const b = new B(ds);
  b.push(
    `初期状態: 左右それぞれ密な4頂点ずつが接続辺2本でつながる図。辺をランダムに選び端点を縮約していく試行を${trials}回行い、最も小さいカットを残す。以下は最良試行の再生`,
    { v: ["B", "C", "E", "F"] },
  );
  const parent = ids.map((_, i) => i);
  const find = (x: number): number => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  const contracted: Record<string, GraphEdgeState> = {};
  winner.choices.forEach((edgeIdx, step) => {
    const [u, v] = edgePairs[edgeIdx];
    parent[find(u)] = find(v);
    contracted[ds.edges[edgeIdx].id] = "tree";
    const groups = new Map<number, string[]>();
    ids.forEach((id, i) => {
      const r = find(i);
      groups.set(r, [...(groups.get(r) ?? []), id]);
    });
    b.push(
      `縮約${step + 1}: 辺 ${ids[u]}-${ids[v]} を選んで併合。超頂点は ${[...groups.values()].map((g) => `{${g.join("")}}`).join(" ")} の${groups.size}個`,
      { v: [ids[u], ids[v]], e: { ...contracted } },
    );
  });
  const sideIds = winner.side.map((i) => ids[i]);
  const others = ids.filter((id) => !sideIds.includes(id));
  const cutEdges = ds.edges
    .filter((e) => sideIds.includes(e.from) !== sideIds.includes(e.to))
    .map((e) => e.id);
  b.push(
    `結論: ${trials}回の試行で得た最小カットは${winner.cut}、分割は {${sideIds.join(",")}} と {${others.join(",")}}。試行回数を増やすほど真の最小カットを引く確率が上がる`,
    {
      s: sideIds,
      v: others,
      e: {
        ...contracted,
        ...Object.fromEntries(cutEdges.map((id) => [id, "rejected" as GraphEdgeState])),
      },
    },
  );
  return b.frames;
}

// ===========================================================================
// 5. Königの定理による最小頂点被覆(konig-bipartite-vertex-cover)
// ===========================================================================
const KONIG_DS: GraphDataset = {
  directed: false,
  nodes: [
    nd("L1", "L1", 0.12, 0.1), nd("L2", "L2", 0.12, 0.37),
    nd("L3", "L3", 0.12, 0.63), nd("L4", "L4", 0.12, 0.9),
    nd("R1", "R1", 0.88, 0.1), nd("R2", "R2", 0.88, 0.37),
    nd("R3", "R3", 0.88, 0.63), nd("R4", "R4", 0.88, 0.9),
  ],
  edges: [
    ed("l1r1", "L1", "R1"), ed("l1r2", "L1", "R2"), ed("l2r1", "L2", "R1"),
    ed("l3r2", "L3", "R2"), ed("l3r3", "L3", "R3"), ed("l4r3", "L4", "R3"),
  ],
};

function konigSteps(): GraphFrame[] {
  const { left, right, edges } = ZUKAN4_B05_INPUTS.konig;
  const adjL: number[][] = Array.from({ length: left }, () => []);
  for (const [u, v] of edges) adjL[u].push(v);
  const matchL = new Array<number>(left).fill(-1);
  const matchR = new Array<number>(right).fill(-1);
  const b = new B(KONIG_DS);
  b.push(
    `初期状態: 左${left}頂点・右${right}頂点の二部グラフ。まず最大マッチングを求め、次にKönigの構成で同じ大きさの最小頂点被覆を作る`,
    {},
  );
  const augment = (u: number, seen: boolean[]): boolean => {
    for (const v of adjL[u]) {
      if (seen[v]) continue;
      seen[v] = true;
      if (matchR[v] === -1 || augment(matchR[v], seen)) {
        matchL[u] = v;
        matchR[v] = u;
        return true;
      }
    }
    return false;
  };
  for (let u = 0; u < left; u++) {
    const ok = augment(u, new Array<boolean>(right).fill(false));
    const matched = KONIG_DS.edges.filter((e) => {
      const li = Number(e.from[1]) - 1;
      const ri = Number(e.to[1]) - 1;
      return matchL[li] === ri;
    });
    b.push(
      ok
        ? `L${u + 1} から増加路が見つかり、マッチングは${matchL.filter((x) => x >= 0).length}本になった`
        : `L${u + 1} からは増加路が無く、未マッチのまま残る`,
      {
        v: [`L${u + 1}`],
        s: matched.flatMap((e) => [e.from, e.to]),
        e: Object.fromEntries(matched.map((e) => [e.id, "tree" as GraphEdgeState])),
      },
    );
  }
  const matchingSize = matchL.filter((x) => x >= 0).length;
  // Z: 未マッチ左頂点から交互路(非マッチ辺→マッチ辺)で到達できる集合
  const inZL = new Array<boolean>(left).fill(false);
  const inZR = new Array<boolean>(right).fill(false);
  const queue: number[] = [];
  for (let u = 0; u < left; u++) {
    if (matchL[u] === -1) {
      inZL[u] = true;
      queue.push(u);
    }
  }
  const zEdges: string[] = [];
  while (queue.length > 0) {
    const u = queue.shift()!;
    for (const v of adjL[u]) {
      if (matchL[u] === v || inZR[v]) continue;
      inZR[v] = true;
      zEdges.push(`l${u + 1}r${v + 1}`);
      const w = matchR[v];
      if (w >= 0 && !inZL[w]) {
        inZL[w] = true;
        zEdges.push(`l${w + 1}r${v + 1}`);
        queue.push(w);
      }
    }
  }
  const zNames = [
    ...inZL.map((z, i) => (z ? `L${i + 1}` : "")).filter(Boolean),
    ...inZR.map((z, i) => (z ? `R${i + 1}` : "")).filter(Boolean),
  ];
  b.push(
    `未マッチの左頂点から交互路で到達できる集合Zは {${zNames.join(",")}} の${zNames.length}頂点`,
    {
      v: zNames,
      e: Object.fromEntries(zEdges.map((id) => [id, "checking" as GraphEdgeState])),
    },
  );
  const coverL = inZL.map((z, i) => (z ? -1 : i)).filter((i) => i >= 0);
  const coverR = inZR.map((z, i) => (z ? i : -1)).filter((i) => i >= 0);
  const coverNames = [
    ...coverL.map((i) => `L${i + 1}`),
    ...coverR.map((i) => `R${i + 1}`),
  ];
  b.push(
    `結論: 被覆は (左\\Z)∪(右∩Z) = {${coverNames.join(",")}} の${coverNames.length}頂点。最大マッチング${matchingSize}本と同数なので、これが最小頂点被覆である`,
    { s: coverNames },
  );
  return b.frames;
}

// ===========================================================================
// 6. DAG上の最長路(dag-longest-path)
// ===========================================================================
const DAG_DS: GraphDataset = {
  directed: true,
  nodes: [
    nd("A", "A", 0.06, 0.5),
    nd("B", "B", 0.36, 0.12),
    nd("C", "C", 0.36, 0.88),
    nd("D", "D", 0.66, 0.12),
    nd("E", "E", 0.66, 0.88),
    nd("F", "F", 0.94, 0.5),
  ],
  edges: [
    ed("ab", "A", "B", 3), ed("ac", "A", "C", 2), ed("bd", "B", "D", 4),
    ed("cd", "C", "D", 1), ed("ce", "C", "E", 5), ed("be", "B", "E", 2),
    ed("df", "D", "F", 2), ed("ef", "E", "F", 3),
  ],
};

function dagLongestSteps(): GraphFrame[] {
  const ds = DAG_DS;
  const adj = adjacency(ds);
  const indeg = new Map(ds.nodes.map((n) => [n.id, 0]));
  for (const e of ds.edges) indeg.set(e.to, indeg.get(e.to)! + 1);
  const queue = ds.nodes.filter((n) => indeg.get(n.id) === 0).map((n) => n.id);
  const topo: string[] = [];
  while (queue.length > 0) {
    const u = queue.shift()!;
    topo.push(u);
    for (const { to } of adj.get(u)!) {
      indeg.set(to, indeg.get(to)! - 1);
      if (indeg.get(to) === 0) queue.push(to);
    }
  }
  const b = new B(ds, true);
  const dist = new Map<string, number | null>(ds.nodes.map((n) => [n.id, null]));
  dist.set("A", 0);
  const prev = new Map<string, string>();
  const distObj = (): Record<string, number | null> => Object.fromEntries(dist);
  b.push(
    `初期状態: 辺ラベルは重み、頂点下の数値はAからの最長距離(未到達は∞と表示し、距離が未定義であることを表す)。閉路が無いのでトポロジカル順 ${topo.join("→")} に1回走査すればよい`,
    { v: ["A"], d: distObj() },
  );
  const done: string[] = [];
  for (const u of topo) {
    const du = dist.get(u);
    if (du === null || du === undefined) continue;
    done.push(u);
    for (const { to, w, id } of adj.get(u)!) {
      const cand = du + w;
      const cur = dist.get(to);
      if (cur === null || cur === undefined || cand > cur) {
        dist.set(to, cand);
        prev.set(to, u);
        b.push(
          `${u}(距離${du})から辺 ${u}→${to}(重み${w})を緩和: ${to} の最長距離を${cand}に更新`,
          { v: [to], s: [...done], e: { [id]: "relaxed" }, d: distObj() },
        );
      } else {
        b.push(
          `${u}から辺 ${u}→${to} 経由は${cand}で、現在の${to}の距離${cur}を超えないため更新なし`,
          { v: [u, to], s: done.filter((x) => x !== u), e: { [id]: "rejected" }, d: distObj() },
        );
      }
    }
  }
  const path = pathOf(prev, "A", "F");
  b.push(
    `結論: AからFへの最長路は ${path.join("→")} で長さ${dist.get("F")}。負の重みがあっても、閉路さえ無ければこの1回走査で正しい`,
    { s: path, e: pathEdgeStates(ds, path, "tree"), d: distObj() },
  );
  return b.frames;
}

// ===========================================================================
// 7〜9. データフロー解析(到達定義・生存変数・利用可能式)
// ===========================================================================
const DIAMOND_NODES: GraphNode[] = [
  nd("B1", "B1", 0.5, 0.08),
  nd("B2", "B2", 0.1, 0.5),
  nd("B3", "B3", 0.9, 0.5),
  nd("B4", "B4", 0.5, 0.92),
];
const DIAMOND_EDGES: GraphEdge[] = [
  ed("b12", "B1", "B2"), ed("b13", "B1", "B3"),
  ed("b24", "B2", "B4"), ed("b34", "B3", "B4"),
];
// 到達定義: 左→右へ伝播する菱形+右端に定義チップ。辺ラベルに「その辺を
// 流れるOUT集合」を出し、チップは合流点B4へ届いた定義を表す。
const REACHING_DS: GraphDataset = {
  directed: true,
  nodes: [
    nd("B1", "B1:xy定", 0.07, 0.5),
    nd("B2", "B2:x再定", 0.4, 0.14),
    nd("B3", "B3:z定義", 0.4, 0.86),
    nd("B4", "B4:合流", 0.68, 0.5),
    nd("x@B1", "x@B1", 0.93, 0.1),
    nd("y@B1", "y@B1", 0.93, 0.37),
    nd("x@B2", "x@B2", 0.93, 0.63),
    nd("z@B3", "z@B3", 0.93, 0.9),
  ],
  edges: [
    ed("b12", "B1", "B2"), ed("b13", "B1", "B3"),
    ed("b24", "B2", "B4"), ed("b34", "B3", "B4"),
    ed("d0", "B4", "x@B1"), ed("d1", "B4", "y@B1"),
    ed("d2", "B4", "x@B2"), ed("d3", "B4", "z@B3"),
  ],
};
const AVAILABLE_DS: GraphDataset = { directed: true, nodes: DIAMOND_NODES, edges: DIAMOND_EDGES };
// 生存変数: ループを持つCFG+右端に変数チップ。辺ラベルは行き先のIN集合
// (情報は制御と逆向きに流れる)。チップはループ入口B2で生存する変数。
const LIVE_DS: GraphDataset = {
  directed: true,
  nodes: [
    nd("B1", "B1:x定義", 0.07, 0.5),
    nd("B2", "B2:x使用", 0.36, 0.5),
    nd("B3", "B3:z使用", 0.64, 0.14),
    nd("B4", "B4:yz用", 0.64, 0.86),
    nd("x", "x生存?", 0.93, 0.14),
    nd("y", "y生存?", 0.93, 0.5),
    nd("z", "z生存?", 0.93, 0.86),
  ],
  edges: [
    ed("b12", "B1", "B2"), ed("b23", "B2", "B3"), ed("b32", "B3", "B2"), ed("b24", "B2", "B4"),
    ed("ux", "B2", "x"), ed("uy", "B4", "y"), ed("uz", "B4", "z"),
  ],
};

function reachingSteps(): GraphFrame[] {
  const { gen, kill, preds } = ZUKAN4_B05_INPUTS.reaching;
  const names = ["x@B1", "y@B1", "x@B2", "z@B3"];
  const label = (s: Set<number>): string =>
    s.size ? `{${[...s].sort((a, c) => a - c).map((i) => names[i]).join(",")}}` : "∅";
  const inn = gen.map(() => new Set<number>());
  const out = gen.map(() => new Set<number>());
  const b = new B(REACHING_DS);
  // 辺ラベル=その辺を流れるOUT集合、右端チップ=B4の入口へ届いた定義
  const opts = (focus: number[], settled = false): Opt => ({
    v: settled ? [] : focus.map((i) => `B${i + 1}`),
    s: [
      ...(settled ? focus.map((i) => `B${i + 1}`) : []),
      ...[...inn[3]].map((d) => names[d]),
    ],
    e: {
      b12: out[0].size ? "relaxed" : "idle",
      b13: out[0].size ? "relaxed" : "idle",
      b24: out[1].size ? "relaxed" : "idle",
      b34: out[2].size ? "relaxed" : "idle",
      ...Object.fromEntries([...inn[3]].map((d) => [`d${d}`, "tree" as const])),
    },
    l: {
      b12: label(out[0]), b13: label(out[0]),
      b24: label(out[1]), b34: label(out[2]),
      d0: inn[3].has(0) ? "届く" : "", d1: inn[3].has(1) ? "届く" : "",
      d2: inn[3].has(2) ? "届く" : "", d3: inn[3].has(3) ? "届く" : "",
    },
    d: Object.fromEntries(out.map((set, j) => [`B${j + 1}`, set.size])),
  });
  b.push(
    "初期状態: B1でx,yを、B2でxを再定義し、B3でzを定義する。辺ラベルはその辺を流れるOUT集合(最初は∅)。前向きに反復し、合流点B4へ届く定義を右端チップで示す",
    opts([0]),
  );
  for (let round = 1; ; round++) {
    let changed = false;
    for (let i = 0; i < gen.length; i++) {
      const newIn = new Set<number>();
      for (const p of preds[i]) for (const d of out[p]) newIn.add(d);
      const newOut = new Set<number>(gen[i]);
      for (const d of newIn) if (!kill[i].includes(d)) newOut.add(d);
      const diff =
        newOut.size !== out[i].size || [...newOut].some((d) => !out[i].has(d));
      inn[i] = newIn;
      if (diff) {
        out[i] = newOut;
        changed = true;
        b.push(
          `[反復${round}] B${i + 1}: 入口IN=${label(newIn)}、自身の定義を加え上書きされた定義を消して OUT=${label(newOut)} が下流の辺へ流れる`,
          opts([i]),
        );
      }
    }
    if (!changed) {
      b.push(`[反復${round}] どのOUTも変わらなくなったので不動点に到達した`, opts([0, 1, 2, 3], true));
      break;
    }
  }
  b.push(
    `結論: 合流点B4の入口では IN=${label(inn[3])}。xについてはB2の定義とB1の定義の両方が届きうるため、値が同じと分からない限り定数畳み込みはできない。頂点下の数値はOUTの要素数`,
    opts([3], true),
  );
  return b.frames;
}

function liveVariableSteps(): GraphFrame[] {
  const { use, def, succ } = ZUKAN4_B05_INPUTS.live;
  const names = ["x", "y", "z"];
  const label = (s: Set<number>): string =>
    s.size ? `{${[...s].sort((a, c) => a - c).map((i) => names[i]).join(",")}}` : "∅";
  const inn = use.map(() => new Set<number>());
  const out = use.map(() => new Set<number>());
  const b = new B(LIVE_DS);
  // 辺ラベル=行き先ブロックのIN集合(生存情報は制御と逆向きに伝播する)。
  // 右端チップ=ループ入口B2のINに入った(=ループを跨いで生存する)変数。
  const opts = (focus: number[], settled = false): Opt => ({
    v: settled ? [] : focus.map((i) => `B${i + 1}`),
    s: [
      ...(settled ? focus.map((i) => `B${i + 1}`) : []),
      ...[...inn[1]].map((v) => names[v]),
    ],
    e: {
      b12: inn[1].size ? "relaxed" : "idle",
      b23: inn[2].size ? "relaxed" : "idle",
      b32: inn[1].size ? "relaxed" : "idle",
      b24: inn[3].size ? "relaxed" : "idle",
      ...(inn[1].has(0) ? { ux: "tree" as const } : {}),
      ...(inn[1].has(1) ? { uy: "tree" as const } : {}),
      ...(inn[1].has(2) ? { uz: "tree" as const } : {}),
    },
    l: {
      b12: `IN=${label(inn[1])}`, b23: `IN=${label(inn[2])}`,
      b32: `IN=${label(inn[1])}`, b24: `IN=${label(inn[3])}`,
      ux: inn[1].has(0) ? "生存" : "使用", uy: inn[1].has(1) ? "生存" : "使用",
      uz: inn[1].has(2) ? "生存" : "使用",
    },
    d: Object.fromEntries(inn.map((set, j) => [`B${j + 1}`, set.size])),
  });
  b.push(
    "初期状態: B1でx定義、B2でx使用・z定義、B3でz使用・y定義、B4でy,z使用。B2⇄B3のループがある。辺ラベルは行き先のIN集合で、生存情報は出口から逆向きに伝播する",
    opts([3]),
  );
  for (let round = 1; ; round++) {
    let changed = false;
    for (let i = use.length - 1; i >= 0; i--) {
      const newOut = new Set<number>();
      for (const s of succ[i]) for (const v of inn[s]) newOut.add(v);
      const newIn = new Set<number>(use[i]);
      for (const v of newOut) if (!def[i].includes(v)) newIn.add(v);
      const diff =
        newIn.size !== inn[i].size || [...newIn].some((v) => !inn[i].has(v));
      out[i] = newOut;
      if (diff) {
        inn[i] = newIn;
        changed = true;
        b.push(
          `[反復${round}] B${i + 1}: 後継から集めたOUT=${label(newOut)}、定義で消える分を除き使用を加えて IN=${label(newIn)}。この集合が前任への辺ラベルになる`,
          opts([i]),
        );
      }
    }
    if (!changed) {
      b.push(`[反復${round}] どのINも変わらなくなったので不動点に到達した`, opts([0, 1, 2, 3], true));
      break;
    }
  }
  b.push(
    `結論: ループ入口B2では IN=${label(inn[1])}。xとyはループを回って後で使われるため生存しており(右端チップ)、値を保持したまま上書きはできない。zはB2で定義し直すので入口では死んでいる`,
    opts([1], true),
  );
  return b.frames;
}

function availableSteps(): GraphFrame[] {
  const { gen, kill, preds } = ZUKAN4_B05_INPUTS.available;
  const names = ["a+b", "c*d", "a-b"];
  const label = (s: Set<number>): string =>
    `{${[...s].sort((a, c) => a - c).map((i) => names[i]).join(",")}}`;
  const all = new Set([0, 1, 2]);
  const inn = gen.map(() => new Set<number>(all));
  const out = gen.map(() => new Set<number>(all));
  inn[0] = new Set();
  const b = new B(AVAILABLE_DS);
  b.push(
    "初期状態: 式が「全ての経路で計算済みで、途中で壊されていない」とき利用可能という。合流では和集合ではなく積集合を取るため、入口以外は全式ありから始めて削っていく",
    { v: ["B1"] },
  );
  for (let round = 1; ; round++) {
    let changed = false;
    for (let i = 0; i < gen.length; i++) {
      if (preds[i].length > 0) {
        inn[i] = new Set([...out[preds[i][0]]].filter((e) =>
          preds[i].every((p) => out[p].has(e)),
        ));
      }
      const newOut = new Set<number>(gen[i]);
      for (const e of inn[i]) if (!kill[i].includes(e)) newOut.add(e);
      const diff =
        newOut.size !== out[i].size || [...newOut].some((e) => !out[i].has(e));
      if (diff) {
        out[i] = newOut;
        changed = true;
        b.push(
          `[反復${round}] B${i + 1}: IN=${label(inn[i])}、計算する式を加え壊れる式を消して OUT=${label(newOut)}`,
          {
            v: [`B${i + 1}`],
            d: Object.fromEntries(out.map((s, j) => [`B${j + 1}`, s.size])),
          },
        );
      }
    }
    if (!changed) break;
  }
  b.push(
    `結論: 合流点B4の入口で利用可能なのは IN=${label(inn[3])} のみ。c*dはB2経路で壊れ、a-bはB3経路で未計算なので、共通部分式除去で利用可能なのはa+bだけである(値が保持されているか・再利用が得かは別途判断する)。頂点下の数値はOUTの要素数`,
    {
      s: ["B4"],
      v: ["B2", "B3"],
      d: Object.fromEntries(out.map((s, j) => [`B${j + 1}`, s.size])),
    },
  );
  return b.frames;
}

// ===========================================================================
// 10〜11. ポインタ解析(Andersen / Steensgaard)
// ===========================================================================
const POINTER_DS: GraphDataset = {
  directed: true,
  nodes: [
    nd("p", "p", 0.12, 0.1),
    nd("q", "q", 0.88, 0.1),
    nd("r", "r", 0.12, 0.5),
    nd("s", "s", 0.88, 0.5),
    nd("a", "a", 0.3, 0.92),
    nd("b", "b", 0.7, 0.92),
  ],
  edges: [
    ed("pa", "p", "a"), ed("qb", "q", "b"), ed("rp", "r", "p"),
    ed("rq", "r", "q"), ed("sp", "s", "p"),
  ],
};
const PTR_NAMES = ["p", "q", "r", "s", "a", "b"];
const PTR_TEXT = ["p=&a", "q=&b", "r=p", "*r=q", "s=*p"];

function andersenSteps(): GraphFrame[] {
  const { n, constraints } = ZUKAN4_B05_INPUTS.pointer;
  const pts: Set<number>[] = Array.from({ length: n }, () => new Set<number>());
  const b = new B(POINTER_DS);
  const sizes = (): Record<string, number> =>
    Object.fromEntries(pts.map((s, i) => [PTR_NAMES[i], s.size]));
  const show = (i: number): string =>
    `pts(${PTR_NAMES[i]})={${[...pts[i]].sort((x, y) => x - y).map((j) => PTR_NAMES[j]).join(",")}}`;
  b.push(
    "初期状態: 制約は p=&a, q=&b, r=p, *r=q, s=*p。包含制約として「右辺の指し先集合 ⊆ 左辺の指し先集合」を反復伝播する。頂点下の数値は指し先の個数",
    { v: ["p", "q"] },
  );
  for (let round = 1; ; round++) {
    let changed = false;
    for (const [kind, dst, src] of constraints) {
      const before = pts.map((s) => s.size).join(",");
      if (kind === 0) pts[dst].add(src);
      else if (kind === 1) for (const x of pts[src]) pts[dst].add(x);
      else if (kind === 2)
        for (const x of pts[src]) for (const y of pts[x]) pts[dst].add(y);
      else for (const x of pts[dst]) for (const y of pts[src]) pts[x].add(y);
      if (pts.map((s) => s.size).join(",") !== before) {
        changed = true;
        b.push(
          `[反復${round}] 制約 ${PTR_TEXT[constraints.findIndex((c) => c[0] === kind && c[1] === dst && c[2] === src)]} を適用。${show(dst)}${kind === 3 ? `、${[...pts[dst]].map((x) => show(x)).join("、")}` : ""}`,
          { v: [PTR_NAMES[dst], PTR_NAMES[src]], d: sizes() },
        );
      }
    }
    if (!changed) break;
  }
  b.push(
    `結論: ${[0, 1, 2, 3].map(show).join("、")}。*r=q は r の指し先aへ q の指し先bを書き込むため、s=*p はbを指す。包含なので方向性が保たれる`,
    { s: PTR_NAMES.slice(0, 4), d: sizes() },
  );
  return b.frames;
}

function steensgaardSteps(): GraphFrame[] {
  const { n, constraints } = ZUKAN4_B05_INPUTS.pointer;
  const parent = Array.from({ length: n }, (_, i) => i);
  const pts: Set<number>[] = Array.from({ length: n }, () => new Set<number>());
  const find = (x: number): number => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  const b = new B(POINTER_DS);
  const sizes = (): Record<string, number> =>
    Object.fromEntries(PTR_NAMES.map((name, i) => [name, pts[find(i)].size]));
  const show = (i: number): string =>
    `pts(${PTR_NAMES[i]})={${[...pts[find(i)]].sort((x, y) => x - y).map((j) => PTR_NAMES[j]).join(",")}}`;
  b.push(
    "初期状態: 制約は p=&a, q=&b, r=p, *r=q, s=*p。Steensgaard法は包含でなく等式として扱い、指し先集合を合併(union)していく。頂点下の数値は指し先の個数",
    { v: ["p", "q"] },
  );
  const union = (x: number, y: number): boolean => {
    const rx = find(x);
    const ry = find(y);
    if (rx === ry) return false;
    parent[ry] = rx;
    for (const v of pts[ry]) pts[rx].add(v);
    return true;
  };
  for (let round = 1; ; round++) {
    let changed = false;
    constraints.forEach(([kind, dst, src], ci) => {
      let did = false;
      if (kind === 0) {
        const before = pts[find(dst)].size;
        pts[find(dst)].add(src);
        did = pts[find(dst)].size !== before;
      } else if (kind === 1) did = union(dst, src);
      else if (kind === 2) for (const x of [...pts[find(src)]]) did = union(dst, x) || did;
      else for (const x of [...pts[find(dst)]]) did = union(x, src) || did;
      if (did) {
        changed = true;
        b.push(
          `[反復${round}] 制約 ${PTR_TEXT[ci]} を等式として合併。${show(dst)}、${show(src)}`,
          { v: [PTR_NAMES[dst], PTR_NAMES[src]], d: sizes() },
        );
      }
    });
    if (!changed) break;
  }
  const groups = new Map<number, string[]>();
  PTR_NAMES.forEach((name, i) => {
    const r = find(i);
    groups.set(r, [...(groups.get(r) ?? []), name]);
  });
  b.push(
    `結論: 合併された同値類は ${[...groups.values()].map((g) => `{${g.join(",")}}`).join(" ")}。${[0, 1, 2, 3].map(show).join("、")}。等式化のため方向性は失われるが、ほぼ線形時間で終わる`,
    { s: PTR_NAMES.slice(0, 4), d: sizes() },
  );
  return b.frames;
}

// ===========================================================================
// 12. 抽象解釈(abstract-interpretation)
// ===========================================================================
// 3段構成: 上段=プログラムの流れ、中段=具体値の列、下段=抽象区間の変遷
// (合流→拡大で∞→縮小で絞り込み)。区間がどう広がり戻るかを段で読む。
const ABSTRACT_DS: GraphDataset = {
  directed: true,
  nodes: [
    nd("entry", "x=0", 0.07, 0.22),
    nd("head", "x<10?", 0.4, 0.22),
    nd("body", "x+=2", 0.4, 0.02),
    nd("exit", "終了", 0.93, 0.22),
    nd("v0", "0", 0.07, 0.52), nd("v2", "2", 0.24, 0.52),
    nd("v4", "4", 0.41, 0.52), nd("v6", "6", 0.58, 0.52),
    nd("v8", "8", 0.75, 0.52), nd("v10", "10", 0.93, 0.52),
    nd("iv0", "[0,0]", 0.07, 0.92),
    nd("iv1", "[0,2]", 0.3, 0.92),
    nd("iv2", "[0,∞]", 0.53, 0.92),
    nd("iv3", "[0,11]", 0.74, 0.92),
    nd("iv4", "10〜11", 0.93, 0.92),
  ],
  edges: [
    ed("eh", "entry", "head"), ed("hb", "head", "body"),
    ed("bh", "body", "head"), ed("hx", "head", "exit"),
    ed("c0", "v0", "v2"), ed("c1", "v2", "v4"), ed("c2", "v4", "v6"),
    ed("c3", "v6", "v8"), ed("c4", "v8", "v10"),
    ed("i0", "iv0", "iv1"), ed("i1", "iv1", "iv2"),
    ed("i2", "iv2", "iv3"), ed("i3", "iv3", "iv4"),
  ],
};

type Interval = { lo: number; hi: number };
const ivText = (iv: Interval): string =>
  `[${iv.lo === -Infinity ? "-∞" : iv.lo}, ${iv.hi === Infinity ? "∞" : iv.hi}]`;
const ivJoin = (a: Interval, c: Interval): Interval => ({
  lo: Math.min(a.lo, c.lo),
  hi: Math.max(a.hi, c.hi),
});

function abstractSteps(): GraphFrame[] {
  const { start, limit, step } = ZUKAN4_B05_INPUTS.abstract;
  const entry: Interval = { lo: start, hi: start };
  const bodyOf = (head: Interval): Interval => ({
    lo: head.lo + step,
    hi: Math.min(head.hi, limit - 1) + step,
  });
  const concrete = ["v0", "v2", "v4", "v6", "v8", "v10"];
  const chainLabels = { c0: "+2", c1: "+2", c2: "+2", c3: "+2", c4: "+2" };
  const b = new B(ABSTRACT_DS);
  b.push(
    `初期状態: x=${start}; while (x<${limit}) x+=${step}; 上段がプログラム、中段が実際に取る具体値、下段が判定点でxを抽象化した区間の変遷。区間を反復で求める`,
    { v: ["entry", "v0"], e: { eh: "checking" }, l: { ...chainLabels, eh: "入口" } },
  );
  let head: Interval = { ...entry };
  b.push(`判定点の区間を入口の ${ivText(head)} から始める(下段左端)`, {
    v: ["head", "iv0"],
    e: { eh: "tree" },
    l: { ...chainLabels, i0: "合流" },
  });
  // 拡大(widening)フェーズ
  for (let iter = 1; ; iter++) {
    const joined = ivJoin(entry, bodyOf(head));
    if (joined.lo === head.lo && joined.hi === head.hi) break;
    const widened: Interval = {
      lo: joined.lo < head.lo ? -Infinity : head.lo,
      hi: joined.hi > head.hi ? Infinity : head.hi,
    };
    b.push(
      `[拡大${iter}] 本体から戻る区間と合流すると ${ivText(joined)}。このままでは上限が少しずつ伸び続けるので、広がった上限を∞へ跳ばす拡大を適用し ${ivText(widened)} とする`,
      {
        v: ["head", "body", "iv1", "iv2"],
        e: { hb: "checking", bh: "relaxed", i0: "tree", i1: "relaxed" },
        l: { ...chainLabels, hb: "真", bh: "戻る", i0: "合流", i1: "拡大→∞" },
      },
    );
    head = widened;
    if (head.hi === Infinity) break;
  }
  const exitWide: Interval = { lo: Math.max(head.lo, limit), hi: head.hi };
  b.push(
    `拡大後の判定点は ${ivText(head)} で安定。終了時は条件の否定 x>=${limit} と交わり ${ivText(exitWide)}。安全だが粗いので、ここから縮小で絞る`,
    {
      v: ["head", "exit", "iv2"],
      e: { hx: "checking", i1: "tree" },
      l: { ...chainLabels, hx: "偽で終了", i1: "拡大済み" },
    },
  );
  // 縮小(narrowing)フェーズ
  for (let iter = 1; ; iter++) {
    const joined = ivJoin(entry, bodyOf(head));
    if (joined.lo === head.lo && joined.hi === head.hi) break;
    b.push(
      `[縮小${iter}] 拡大なしの合流 ${ivText(joined)} で置き換え、上限を∞から${joined.hi}へ戻す(下段の区間が右へ進むほど絞れる)`,
      {
        v: ["head", "body", "iv3"],
        e: { hb: "relaxed", bh: "tree", i2: "relaxed" },
        l: { ...chainLabels, hb: "真", bh: "戻る", i2: "縮小" },
      },
    );
    head = joined;
  }
  const exitIv: Interval = { lo: Math.max(head.lo, limit), hi: head.hi };
  b.push(
    `結論: 判定点で x∈${ivText(head)}、終了時 x∈${ivText(exitIv)}。実際の値は中段の偶数のみで終了時は${limit}ちょうどだが、区間抽象化ではこの幅が残る。代わりに必ず有限回で終わる`,
    {
      s: ["head", "exit", "iv3", "iv4", ...concrete],
      e: { eh: "tree", hx: "tree", i0: "tree", i1: "tree", i2: "tree", i3: "tree" },
      l: { ...chainLabels, i0: "合流", i1: "拡大", i2: "縮小", i3: "x≥10" },
    },
  );
  return b.frames;
}

// ===========================================================================
// 13. 中国人郵便配達問題(chinese-postman-problem)
// ===========================================================================
const CHINESE_DS: GraphDataset = {
  directed: false,
  nodes: [
    nd("A", "A", 0.1, 0.1),
    nd("B", "B", 0.9, 0.1),
    nd("C", "C", 0.9, 0.9),
    nd("D", "D", 0.1, 0.9),
  ],
  edges: [
    ed("ab", "A", "B", 2), ed("bc", "B", "C", 2), ed("cd", "C", "D", 2),
    ed("da", "D", "A", 2), ed("ac", "A", "C", 3),
  ],
};

function chineseSteps(): GraphFrame[] {
  const ds = CHINESE_DS;
  const adj = adjacency(ds);
  const degree = new Map(ds.nodes.map((n) => [n.id, adj.get(n.id)!.length]));
  const odd = ds.nodes.filter((n) => degree.get(n.id)! % 2 === 1).map((n) => n.id);
  const totalWeight = ds.edges.reduce((s, e) => s + e.weight, 0);
  const b = new B(ds, true);
  b.push(
    `初期状態: 辺ラベルは重み。全辺を少なくとも1回通って出発点へ戻る最短閉路を求める。次数が奇数の頂点は ${odd.join(",")} の${odd.length}個で、ここを複製辺で偶数化する必要がある`,
    { v: odd },
  );
  // 奇数次数頂点の最小重み完全マッチング(部分集合DP)
  const distFrom = new Map(odd.map((id) => [id, dijkstra(ds, id)]));
  const m = odd.length;
  const dp = new Array<number>(1 << m).fill(Infinity);
  const choice = new Array<[number, number]>(1 << m).fill([-1, -1]);
  dp[0] = 0;
  for (let mask = 0; mask < 1 << m; mask++) {
    if (dp[mask] === Infinity) continue;
    let i = 0;
    while (i < m && (mask & (1 << i)) !== 0) i++;
    if (i >= m) continue;
    for (let j = i + 1; j < m; j++) {
      if (mask & (1 << j)) continue;
      const d = distFrom.get(odd[i])!.dist.get(odd[j])!;
      const next = mask | (1 << i) | (1 << j);
      if (dp[mask] + d < dp[next]) {
        dp[next] = dp[mask] + d;
        choice[next] = [i, j];
      }
    }
  }
  const pairs: [string, string][] = [];
  for (let mask = (1 << m) - 1; mask > 0; ) {
    const [i, j] = choice[mask];
    pairs.push([odd[i], odd[j]]);
    mask &= ~(1 << i);
    mask &= ~(1 << j);
  }
  const added = dp[(1 << m) - 1];
  // 複製する辺(最短路上の辺)の集合
  const duplicated = new Set<string>();
  for (const [u, v] of pairs) {
    const path = pathOf(distFrom.get(u)!.prev, u, v);
    for (let i = 0; i + 1 < path.length; i++) duplicated.add(edgeIdBetween(ds, path[i], path[i + 1]));
    b.push(
      `奇数次数頂点 ${u} と ${v} を組にし、最短路 ${path.join("→")}(長さ${distFrom.get(u)!.dist.get(v)})の辺を複製する。全ての組を複製し終えると全頂点の次数が偶数になる`,
      {
        v: [u, v],
        e: Object.fromEntries(
          [...duplicated].map((id) => [id, "checking" as GraphEdgeState]),
        ),
        l: Object.fromEntries([...duplicated].map((id) => {
          const e = ds.edges.find((x) => x.id === id)!;
          return [id, `${e.weight}×2`];
        })),
      },
    );
  }
  // 複製後の多重グラフでHierholzer法
  type ME = { to: string; id: string; used: boolean };
  const multi = new Map<string, ME[]>(ds.nodes.map((n) => [n.id, []]));
  const addMulti = (from: string, to: string, id: string): void => {
    const e1: ME = { to, id, used: false };
    const e2: ME = { to: from, id, used: false };
    // 両方向で同じ使用フラグを共有させる
    Object.defineProperty(e2, "used", {
      get: () => e1.used,
      set: (v: boolean) => {
        e1.used = v;
      },
    });
    multi.get(from)!.push(e1);
    multi.get(to)!.push(e2);
  };
  for (const e of ds.edges) {
    addMulti(e.from, e.to, e.id);
    if (duplicated.has(e.id)) addMulti(e.from, e.to, e.id);
  }
  const circuit: string[] = [];
  const stack = ["A"];
  while (stack.length > 0) {
    const u = stack[stack.length - 1];
    const next = multi.get(u)!.find((e) => !e.used);
    if (next) {
      next.used = true;
      stack.push(next.to);
    } else {
      circuit.push(stack.pop()!);
    }
  }
  circuit.reverse();
  const dupLabels = Object.fromEntries(
    [...duplicated].map((id) => {
      const e = ds.edges.find((x) => x.id === id)!;
      return [id, `${e.weight}×2`];
    }),
  );
  for (let i = 1; i < circuit.length; i++) {
    const soFar = circuit.slice(0, i + 1);
    b.push(
      `オイラー閉路をたどる: ${soFar.join("→")}(${i}/${circuit.length - 1}辺)`,
      {
        v: [circuit[i]],
        s: [circuit[0]],
        e: pathEdgeStates(ds, soFar, "tree"),
        l: dupLabels,
      },
    );
  }
  b.push(
    `結論: 最短の配達路は ${circuit.join("→")} で総長${totalWeight + added}(全辺${totalWeight}+複製分${added})。複製の選び方が最小マッチングなので、これ以上短くできない`,
    {
      s: ds.nodes.map((n) => n.id),
      e: Object.fromEntries(ds.edges.map((e) => [e.id, "tree" as GraphEdgeState])),
      l: dupLabels,
    },
  );
  return b.frames;
}

// ===========================================================================
// 14. Steiner木近似(steiner-tree-approximation)
// ===========================================================================
const STEINER_DS: GraphDataset = {
  directed: false,
  nodes: [
    nd("A", "A", 0.06, 0.15),
    nd("B", "B", 0.36, 0.15),
    nd("C", "C", 0.66, 0.15),
    nd("D", "D", 0.66, 0.85),
    nd("E", "E", 0.36, 0.85),
    nd("F", "F", 0.94, 0.85),
  ],
  edges: [
    ed("ab", "A", "B", 1), ed("bc", "B", "C", 1), ed("cd", "C", "D", 1),
    ed("df", "D", "F", 1), ed("ae", "A", "E", 4), ed("ef", "E", "F", 4),
    ed("be", "B", "E", 2), ed("ed", "E", "D", 2), ed("cf", "C", "F", 5),
  ],
};

function steinerSteps(): GraphFrame[] {
  const ds = STEINER_DS;
  const terminals = ZUKAN4_B05_INPUTS.steiner.terminals.map((i) => LETTERS[i]);
  const b = new B(ds, true);
  b.push(
    `初期状態: 辺ラベルは重み。端末 ${terminals.join(",")} だけを結ぶ最小の木が欲しい(B,D,Eは中継に使ってよいSteiner点)。まず端末間の最短距離で完全グラフ(距離閉包)を作る`,
    { s: terminals },
  );
  const dists = new Map(terminals.map((t) => [t, dijkstra(ds, t)]));
  const pairs: { u: string; v: string; d: number }[] = [];
  for (let i = 0; i < terminals.length; i++) {
    for (let j = i + 1; j < terminals.length; j++) {
      const u = terminals[i];
      const v = terminals[j];
      const d = dists.get(u)!.dist.get(v)!;
      pairs.push({ u, v, d });
      const path = pathOf(dists.get(u)!.prev, u, v);
      b.push(
        `端末間距離 ${u}-${v} は${d}(最短路 ${path.join("→")})`,
        { v: path, s: terminals, e: pathEdgeStates(ds, path, "checking") },
      );
    }
  }
  pairs.sort((x, y) => x.d - y.d);
  const parent = new Map(terminals.map((t) => [t, t]));
  const find = (x: string): string => {
    while (parent.get(x) !== x) {
      parent.set(x, parent.get(parent.get(x)!)!);
      x = parent.get(x)!;
    }
    return x;
  };
  const chosen: { u: string; v: string; d: number }[] = [];
  for (const p of pairs) {
    if (find(p.u) === find(p.v)) {
      b.push(`距離閉包の辺 ${p.u}-${p.v}(距離${p.d})は閉路になるため棄却`, {
        s: terminals,
      });
      continue;
    }
    parent.set(find(p.u), find(p.v));
    chosen.push(p);
    b.push(`距離閉包の最小全域木に辺 ${p.u}-${p.v}(距離${p.d})を採用`, {
      s: terminals,
      v: [p.u, p.v],
    });
  }
  const expanded = new Set<string>();
  const usedNodes = new Set<string>(terminals);
  for (const p of chosen) {
    const path = pathOf(dists.get(p.u)!.prev, p.u, p.v);
    for (const node of path) usedNodes.add(node);
    for (let i = 0; i + 1 < path.length; i++) {
      expanded.add(edgeIdBetween(ds, path[i], path[i + 1]));
    }
  }
  const approxCost = chosen.reduce((s, p) => s + p.d, 0);
  const treeCost = ds.edges
    .filter((e) => expanded.has(e.id))
    .reduce((s, e) => s + e.weight, 0);
  b.push(
    `結論: 距離閉包の最小全域木を元の最短路へ展開すると費用${treeCost}の木が得られた(閉包側の費用${approxCost})。この方法は最適なSteiner木の2倍以内が保証される`,
    {
      s: terminals,
      v: [...usedNodes].filter((x) => !terminals.includes(x)),
      e: Object.fromEntries([...expanded].map((id) => [id, "tree" as GraphEdgeState])),
    },
  );
  return b.frames;
}

// ===========================================================================
// 15. k-center近似(k-center-approximation)
// ===========================================================================
// 左右2クラスタ+中心マーカー(中心1/中心2)。辺ラベルに実際の距離を出し、
// 最遠点・割当て・半径(=最長割当て辺)を図の上で読めるようにする。
// 配置は模式図で、距離は辺ラベルと頂点下の数値が正。
const KCENTER_DS: GraphDataset = {
  directed: false,
  nodes: [
    nd("C1", "中心1", 0.07, 0.1),
    nd("C2", "中心2", 0.93, 0.1),
    nd("P0", "P0", 0.07, 0.82),
    nd("P1", "P1", 0.24, 0.45),
    nd("P2", "P2", 0.4, 0.82),
    nd("P3", "P3", 0.6, 0.82),
    nd("P4", "P4", 0.93, 0.45),
    nd("P5", "P5", 0.76, 0.82),
  ],
  edges: [
    ed("c1p0", "C1", "P0"), ed("c2p4", "C2", "P4"),
    ed("p01", "P0", "P1"), ed("p02", "P0", "P2"), ed("p12", "P1", "P2"),
    ed("p34", "P3", "P4"), ed("p35", "P3", "P5"), ed("p45", "P4", "P5"),
    ed("p23", "P2", "P3"), ed("p04", "P0", "P4"),
  ],
};

function kCenterSteps(): GraphFrame[] {
  const { points, k } = ZUKAN4_B05_INPUTS.kCenter;
  const dist = (i: number, j: number): number =>
    Math.hypot(points[i][0] - points[j][0], points[i][1] - points[j][1]);
  const centers: number[] = [0];
  const nearest = (): number[] =>
    points.map((_, i) => Math.min(...centers.map((c) => dist(i, c))));
  const distOpt = (): Record<string, number> =>
    Object.fromEntries(nearest().map((d, i) => [`P${i}`, Math.round(d * 100) / 100]));
  const b = new B(KCENTER_DS);
  b.push(
    `初期状態: 左右に分かれた${points.length}点に中心を${k}個置き、最遠点までの距離(半径)を最小化したい。最初の中心は左クラスタのP0。頂点下の数値は最寄り中心までの距離`,
    {
      s: ["C1", "P0"],
      e: { c1p0: "tree", p01: "checking", p02: "checking" },
      l: { c1p0: "中心", p01: dist(0, 1).toFixed(2), p02: dist(0, 2).toFixed(2), p23: `隔たり${dist(2, 3).toFixed(0)}` },
      d: distOpt(),
    },
  );
  while (centers.length < k) {
    const near = nearest();
    let far = 0;
    for (let i = 0; i < points.length; i++) if (near[i] > near[far]) far = i;
    const farEdge = edgeIdBetween(KCENTER_DS, `P${centers[0]}`, `P${far}`);
    b.push(
      `現在の中心P${centers[0]}から最も遠いのは右クラスタのP${far}(距離${near[far].toFixed(2)})。ここを次の中心にする(最遠点優先の貪欲)`,
      {
        s: ["C1", ...centers.map((c) => `P${c}`)],
        v: [`P${far}`],
        e: { c1p0: "tree", ...(farEdge ? { [farEdge]: "checking" as const } : {}) },
        l: { c1p0: "中心", ...(farEdge ? { [farEdge]: `最遠${near[far].toFixed(2)}` } : {}) },
        d: distOpt(),
      },
    );
    centers.push(far);
    b.push(`中心は左のP${centers[0]}と右のP${centers[1]}の${centers.length}個になった。各クラスタに1個ずつ置けた`, {
      s: ["C1", "C2", ...centers.map((c) => `P${c}`)],
      e: { c1p0: "tree", c2p4: "tree" },
      l: { c1p0: "中心", c2p4: "中心" },
      d: distOpt(),
    });
  }
  const near = nearest();
  const radius = Math.max(...near);
  const assignEdges: Record<string, GraphEdgeState> = {};
  const assignLabels: Record<string, string> = {
    c1p0: "中心", c2p4: "中心",
    p12: dist(1, 2).toFixed(2), p35: dist(3, 5).toFixed(2),
    p23: `隔たり${dist(2, 3).toFixed(0)}`, p04: `隔たり${dist(0, 4).toFixed(1)}`,
  };
  points.forEach((_, i) => {
    const c = centers.reduce((best, cand) => (dist(i, cand) < dist(i, best) ? cand : best), centers[0]);
    const id = edgeIdBetween(KCENTER_DS, `P${i}`, `P${c}`);
    if (id && i !== c) {
      assignEdges[id] = near[i] === radius ? "relaxed" : "tree";
      assignLabels[id] = near[i] === radius ? `半径${radius.toFixed(2)}` : near[i].toFixed(2);
    }
  });
  b.push(
    `各点を最寄り中心へ割り当てる(辺ラベル=距離)。最も遠い割当てが半径${radius.toFixed(2)}で、これを小さくするのが目的`,
    {
      s: ["C1", "C2", ...centers.map((c) => `P${c}`)],
      e: { c1p0: "tree", c2p4: "tree", ...assignEdges },
      l: assignLabels,
      d: distOpt(),
    },
  );
  b.push(
    `結論: 中心 ${centers.map((c) => `P${c}`).join(",")} で半径は${radius.toFixed(2)}。この貪欲法は最適半径の2倍以内が保証される`,
    {
      s: ["C1", "C2", ...centers.map((c) => `P${c}`)],
      e: { c1p0: "tree", c2p4: "tree", ...assignEdges },
      l: assignLabels,
      d: distOpt(),
    },
  );
  return b.frames;
}

// ===========================================================================
// 16〜17. グラフ彩色(DSATUR / Welsh–Powell)
// ===========================================================================
const DSATUR_DS: GraphDataset = {
  directed: false,
  nodes: [
    nd("A", "A", 0.5, 0.06),
    nd("B", "B", 0.92, 0.3),
    nd("C", "C", 0.92, 0.78),
    nd("D", "D", 0.5, 0.94),
    nd("E", "E", 0.08, 0.78),
    nd("F", "F", 0.08, 0.3),
  ],
  edges: [
    ed("ab", "A", "B"), ed("bc", "B", "C"), ed("cd", "C", "D"),
    ed("de", "D", "E"), ed("ea", "E", "A"), ed("fa", "F", "A"),
    ed("fc", "F", "C"), ed("fd", "F", "D"),
  ],
};
const WELSH_DS: GraphDataset = {
  directed: false,
  nodes: [
    nd("A", "A", 0.5, 0.05),
    nd("B", "B", 0.9, 0.25),
    nd("C", "C", 0.95, 0.68),
    nd("D", "D", 0.68, 0.94),
    nd("E", "E", 0.3, 0.94),
    nd("F", "F", 0.06, 0.68),
    nd("G", "G", 0.1, 0.25),
  ],
  edges: [
    ed("ab", "A", "B"), ed("ae", "A", "E"), ed("af", "A", "F"),
    ed("bc", "B", "C"), ed("bg", "B", "G"), ed("cd", "C", "D"),
    ed("cf", "C", "F"), ed("de", "D", "E"), ed("df", "D", "F"),
    ed("eg", "E", "G"), ed("fg", "F", "G"),
  ],
};

function dsaturSteps(): GraphFrame[] {
  const ds = DSATUR_DS;
  const adj = adjacency(ds);
  const ids = ds.nodes.map((n) => n.id);
  const color = new Map<string, number>();
  const b = new B(ds);
  const colorObj = (): Record<string, number | null> =>
    Object.fromEntries(ids.map((id) => [id, color.get(id) ?? null]));
  b.push(
    "初期状態: 隣接頂点が同色にならないよう彩色する。DSATURは毎回「隣接する色の種類数(飽和度)が最大」の頂点を選び、同点なら次数の大きい方を優先する。頂点下の数値は色番号",
    { d: colorObj() },
  );
  while (color.size < ids.length) {
    let pick = "";
    let pickSat = -1;
    let pickDeg = -1;
    for (const id of ids) {
      if (color.has(id)) continue;
      const sat = new Set(
        adj.get(id)!.map((x) => color.get(x.to)).filter((c) => c !== undefined),
      ).size;
      const deg = adj.get(id)!.length;
      if (sat > pickSat || (sat === pickSat && deg > pickDeg)) {
        pick = id;
        pickSat = sat;
        pickDeg = deg;
      }
    }
    const used = new Set(
      adj.get(pick)!.map((x) => color.get(x.to)).filter((c) => c !== undefined),
    );
    let c = 0;
    while (used.has(c)) c++;
    color.set(pick, c);
    b.push(
      `飽和度${pickSat}で最大の ${pick} を選び、隣接で使われていない最小の色${c}を塗る`,
      { v: [pick], s: [...color.keys()].filter((id) => id !== pick), d: colorObj() },
    );
  }
  const usedColors = new Set(color.values()).size;
  b.push(
    `結論: ${usedColors}色で彩色できた(${ids.map((id) => `${id}=${color.get(id)}`).join(", ")})。飽和度の高い頂点から決めることで、後半の行き詰まりを避けやすい`,
    { s: ids, d: colorObj() },
  );
  return b.frames;
}

function welshPowellSteps(): GraphFrame[] {
  const ds = WELSH_DS;
  const adj = adjacency(ds);
  const ids = ds.nodes.map((n) => n.id);
  const order = [...ids].sort(
    (x, y) => adj.get(y)!.length - adj.get(x)!.length || ids.indexOf(x) - ids.indexOf(y),
  );
  const color = new Map<string, number>();
  const b = new B(ds);
  const colorObj = (): Record<string, number | null> =>
    Object.fromEntries(ids.map((id) => [id, color.get(id) ?? null]));
  b.push(
    `初期状態: 次数の降順に並べると ${order.join("→")}。Welsh–Powell法はこの順序で走査し、色ごとに「その色の頂点と隣接しない頂点」へ同じ色を配っていく。頂点下の数値は色番号`,
    { v: [order[0]], d: colorObj() },
  );
  let c = 0;
  for (const start of order) {
    if (color.has(start)) continue;
    const group: string[] = [];
    for (const id of order) {
      if (color.has(id)) continue;
      if (adj.get(id)!.some((x) => color.get(x.to) === c)) continue;
      color.set(id, c);
      group.push(id);
    }
    b.push(`色${c}を ${group.join(",")} に配った(互いに隣接しない頂点の集まり)`, {
      v: group,
      s: [...color.keys()].filter((id) => !group.includes(id)),
      d: colorObj(),
    });
    c++;
  }
  b.push(
    `結論: ${c}色で彩色できた(${ids.map((id) => `${id}=${color.get(id)}`).join(", ")})。次数の大きい頂点を先に処理するのが要点で、最適色数の保証はない`,
    { s: ids, d: colorObj() },
  );
  return b.frames;
}

// ===========================================================================
// 18. k-core分解(k-core-decomposition)
// ===========================================================================
const KCORE_DS: GraphDataset = {
  directed: false,
  nodes: [
    nd("A", "A", 0.3, 0.12),
    nd("B", "B", 0.68, 0.12),
    nd("C", "C", 0.68, 0.55),
    nd("D", "D", 0.3, 0.55),
    nd("E", "E", 0.08, 0.88),
    nd("F", "F", 0.42, 0.94),
    nd("G", "G", 0.92, 0.88),
  ],
  edges: [
    ed("ab", "A", "B"), ed("ac", "A", "C"), ed("ad", "A", "D"),
    ed("bc", "B", "C"), ed("bd", "B", "D"), ed("cd", "C", "D"),
    ed("ae", "A", "E"), ed("be", "B", "E"), ed("ef", "E", "F"),
    ed("ag", "A", "G"),
  ],
};

function kCoreSteps(): GraphFrame[] {
  const ds = KCORE_DS;
  const adj = adjacency(ds);
  const ids = ds.nodes.map((n) => n.id);
  const degree = new Map(ids.map((id) => [id, adj.get(id)!.length]));
  const coreness = new Map<string, number>();
  const removed = new Set<string>();
  const b = new B(ds);
  b.push(
    "初期状態: A,B,C,Dは4頂点クリーク、E,F,Gは周辺部。次数の小さい頂点から剥がしていき、剥がれた時点の次数とこれまでの最大値の大きい方がその頂点のcore数になる。頂点下の数値は現在の次数",
    { d: Object.fromEntries(degree) },
  );
  let current = 0;
  while (removed.size < ids.length) {
    let pick = "";
    let pickDeg = Infinity;
    for (const id of ids) {
      if (removed.has(id)) continue;
      if (degree.get(id)! < pickDeg) {
        pickDeg = degree.get(id)!;
        pick = id;
      }
    }
    current = Math.max(current, pickDeg);
    coreness.set(pick, current);
    removed.add(pick);
    for (const { to } of adj.get(pick)!) {
      if (!removed.has(to)) degree.set(to, degree.get(to)! - 1);
    }
    b.push(
      `次数${pickDeg}の ${pick} を剥がす。core数は${current}。残り${ids.length - removed.size}頂点`,
      {
        v: [pick],
        s: [...removed].filter((id) => id !== pick),
        d: Object.fromEntries(
          ids.map((id) => [id, removed.has(id) ? coreness.get(id)! : degree.get(id)!]),
        ),
      },
    );
  }
  const maxCore = Math.max(...coreness.values());
  const coreMembers = ids.filter((id) => coreness.get(id) === maxCore);
  b.push(
    `結論: core数は ${ids.map((id) => `${id}=${coreness.get(id)}`).join(", ")}。最も密な${maxCore}-coreは {${coreMembers.join(",")}} で、周辺の頂点ほど小さい値になる`,
    {
      s: coreMembers,
      v: ids.filter((id) => !coreMembers.includes(id)),
      d: Object.fromEntries(coreness),
    },
  );
  return b.frames;
}

// ===========================================================================
// 19. ラベル伝播法(label-propagation-community-detection)
// ===========================================================================
const LPA_DS: GraphDataset = {
  directed: false,
  nodes: [
    nd("A", "A", 0.08, 0.12),
    nd("B", "B", 0.08, 0.88),
    nd("C", "C", 0.38, 0.5),
    nd("D", "D", 0.62, 0.5),
    nd("E", "E", 0.92, 0.12),
    nd("F", "F", 0.92, 0.88),
  ],
  edges: [
    ed("ab", "A", "B"), ed("ac", "A", "C"), ed("bc", "B", "C"),
    ed("cd", "C", "D"), ed("de", "D", "E"), ed("df", "D", "F"),
    ed("ef", "E", "F"),
  ],
};

function labelPropagationSteps(): GraphFrame[] {
  const ds = LPA_DS;
  const adj = adjacency(ds);
  const ids = ds.nodes.map((n) => n.id);
  let labels = ids.map((_, i) => i);
  const b = new B(ds);
  const labelObj = (): Record<string, number> =>
    Object.fromEntries(ids.map((id, i) => [id, labels[i]]));
  b.push(
    "初期状態: 左右の三角形が橋1本でつながる図。各頂点に固有ラベルを与え、隣接頂点で多数派のラベルへ一斉に更新する(同点は小さいラベル)。頂点下の数値がラベル",
    { d: labelObj() },
  );
  for (let round = 1; round <= 10; round++) {
    const next = ids.map((id) => {
      const counts = new Map<number, number>();
      for (const { to } of adj.get(id)!) {
        const lab = labels[ids.indexOf(to)];
        counts.set(lab, (counts.get(lab) ?? 0) + 1);
      }
      let best = -1;
      let bestCount = -1;
      for (const [lab, cnt] of [...counts.entries()].sort((x, y) => x[0] - y[0])) {
        if (cnt > bestCount) {
          best = lab;
          bestCount = cnt;
        }
      }
      return best;
    });
    const changed = next.some((lab, i) => lab !== labels[i]);
    labels = next;
    b.push(
      `[反復${round}] ラベルは ${ids.map((id, i) => `${id}=${labels[i]}`).join(", ")}${changed ? "" : "(変化なし)"}`,
      {
        v: ids.filter((_, i) => labels[i] === labels[0]),
        s: ids.filter((_, i) => labels[i] !== labels[0]),
        d: labelObj(),
      },
    );
    if (!changed) break;
  }
  const communities = new Map<number, string[]>();
  ids.forEach((id, i) => {
    communities.set(labels[i], [...(communities.get(labels[i]) ?? []), id]);
  });
  b.push(
    `結論: コミュニティは ${[...communities.entries()].map(([lab, members]) => `ラベル${lab}={${members.join(",")}}`).join("、")} の${communities.size}個に分かれた`,
    {
      s: ids.filter((_, i) => labels[i] === labels[0]),
      v: ids.filter((_, i) => labels[i] !== labels[0]),
      e: { cd: "rejected" },
      d: labelObj(),
    },
  );
  return b.frames;
}

// ===========================================================================
// 20. 辞書式幅優先探索(lexicographic-breadth-first-search)
// ===========================================================================
const LEXBFS_DS: GraphDataset = {
  directed: false,
  nodes: [
    nd("A", "A", 0.06, 0.5),
    nd("B", "B", 0.24, 0.12),
    nd("C", "C", 0.44, 0.5),
    nd("D", "D", 0.64, 0.12),
    nd("E", "E", 0.64, 0.88),
    nd("F", "F", 0.84, 0.5),
    nd("G", "G", 0.97, 0.12),
  ],
  edges: [
    ed("ab", "A", "B"), ed("ac", "A", "C"), ed("ae", "A", "E"),
    ed("bc", "B", "C"), ed("bd", "B", "D"), ed("cd", "C", "D"),
    ed("ce", "C", "E"), ed("de", "D", "E"), ed("df", "D", "F"),
    ed("ef", "E", "F"), ed("fg", "F", "G"),
  ],
};

function lexBfsSteps(): GraphFrame[] {
  const ds = LEXBFS_DS;
  const adj = adjacency(ds);
  const ids = ds.nodes.map((n) => n.id);
  const start = ids[ZUKAN4_B05_INPUTS.lexBfs.start];
  const labels = new Map<string, number[]>(ids.map((id) => [id, []]));
  const visited = new Set<string>();
  const order: string[] = [];
  const b = new B(ds);
  const orderObj = (): Record<string, number | null> =>
    Object.fromEntries(
      ids.map((id) => [id, order.includes(id) ? order.indexOf(id) + 1 : null]),
    );
  const labelText = (id: string): string =>
    `[${[...labels.get(id)!].sort((x, y) => y - x).join(",")}]`;
  b.push(
    `初期状態: ${start}から始める。各頂点は「訪問済み隣接頂点の訪問番号の列」をラベルに持ち、辞書式に最大のラベルを持つ未訪問頂点を次に選ぶ。頂点下の数値は訪問順`,
    { v: [start], d: orderObj() },
  );
  while (order.length < ids.length) {
    let pick = "";
    if (order.length === 0) {
      pick = start;
    } else {
      let bestLabel: number[] = [];
      for (const id of ids) {
        if (visited.has(id)) continue;
        const lab = [...labels.get(id)!].sort((x, y) => y - x);
        let greater = false;
        let less = false;
        for (let i = 0; i < Math.max(lab.length, bestLabel.length); i++) {
          const x = lab[i] ?? -1;
          const y = bestLabel[i] ?? -1;
          if (x > y) {
            greater = true;
            break;
          }
          if (x < y) {
            less = true;
            break;
          }
        }
        if (pick === "" || greater) {
          if (!less) {
            pick = id;
            bestLabel = lab;
          }
        }
      }
    }
    visited.add(pick);
    order.push(pick);
    const stepNo = ids.length - order.length + 1;
    for (const { to } of adj.get(pick)!) {
      if (!visited.has(to)) labels.get(to)!.push(stepNo);
    }
    const candidates = ids.filter((id) => !visited.has(id));
    b.push(
      `${order.length}番目に ${pick} を訪問。未訪問頂点のラベルは ${candidates.map((id) => `${id}=${labelText(id)}`).join(", ") || "なし"}`,
      {
        v: [pick],
        s: order.filter((id) => id !== pick),
        d: orderObj(),
      },
    );
  }
  b.push(
    `結論: Lex-BFS順序は ${order.join("→")}。通常のBFSより「最近訪問した頂点の隣」を強く優先するため、弦グラフの認識などに使える`,
    { s: ids, d: orderObj() },
  );
  return b.frames;
}

// ===========================================================================
// レジストリ
// ===========================================================================
export const ZUKAN4_B05_VISUALIZERS: Record<string, () => GraphFrame[]> = {
  "min-cost-max-flow": mcmfSteps,
  "cycle-canceling-algorithm": cycleCancelingSteps,
  "stoer-wagner-minimum-cut": stoerWagnerSteps,
  "karger-minimum-cut": kargerSteps,
  "konig-bipartite-vertex-cover": konigSteps,
  "dag-longest-path": dagLongestSteps,
  "reaching-definitions-analysis": reachingSteps,
  "live-variable-analysis": liveVariableSteps,
  "available-expressions-analysis": availableSteps,
  "andersen-pointer-analysis": andersenSteps,
  "steensgaard-pointer-analysis": steensgaardSteps,
  "abstract-interpretation": abstractSteps,
  "chinese-postman-problem": chineseSteps,
  "steiner-tree-approximation": steinerSteps,
  "k-center-approximation": kCenterSteps,
  "dsatur-graph-coloring": dsaturSteps,
  "welsh-powell-graph-coloring": welshPowellSteps,
  "k-core-decomposition": kCoreSteps,
  "label-propagation-community-detection": labelPropagationSteps,
  "lexicographic-breadth-first-search": lexBfsSteps,
};

export const ZUKAN4_B05_DATASETS: Record<string, GraphDataset> = {
  "min-cost-max-flow": MCMF_DS,
  "cycle-canceling-algorithm": CYCLE_DS,
  "stoer-wagner-minimum-cut": STOER_DS,
  "karger-minimum-cut": KARGER_DS,
  "konig-bipartite-vertex-cover": KONIG_DS,
  "dag-longest-path": DAG_DS,
  "reaching-definitions-analysis": REACHING_DS,
  "live-variable-analysis": LIVE_DS,
  "available-expressions-analysis": AVAILABLE_DS,
  "andersen-pointer-analysis": POINTER_DS,
  "steensgaard-pointer-analysis": POINTER_DS,
  "abstract-interpretation": ABSTRACT_DS,
  "chinese-postman-problem": CHINESE_DS,
  "steiner-tree-approximation": STEINER_DS,
  "k-center-approximation": KCENTER_DS,
  "dsatur-graph-coloring": DSATUR_DS,
  "welsh-powell-graph-coloring": WELSH_DS,
  "k-core-decomposition": KCORE_DS,
  "label-propagation-community-detection": LPA_DS,
  "lexicographic-breadth-first-search": LEXBFS_DS,
};
