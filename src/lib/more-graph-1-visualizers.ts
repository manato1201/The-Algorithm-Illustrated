import type {
  GraphDataset,
  GraphEdge,
  GraphEdgeState,
  GraphFrame,
  GraphNode,
  GraphNodeState,
} from "./graph-visualizers.ts";

/**
 * graph-1バッチ(24件)。各可視化は固定の小さい入力に対して実際の計算
 * (探索・集計・プロトコルの状態遷移)を行い、その過程をフレーム化する。
 * 入力定数は MORE_GRAPH_1_INPUTS と各データセットに明記し、verify側と共有する
 * (共有するのは入力だけで、計算はverify側で独立に書き直す)。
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
  constructor(ds: GraphDataset) {
    this.ds = ds;
  }
  push(description: string, o: Opt = {}): void {
    const nodeStates: Record<string, GraphNodeState> = {};
    for (const n of this.ds.nodes) nodeStates[n.id] = "idle";
    for (const id of o.v ?? []) nodeStates[id] = "visited";
    for (const id of o.s ?? []) nodeStates[id] = "settled";
    const edgeStates: Record<string, GraphEdgeState> = {};
    for (const e of this.ds.edges) edgeStates[e.id] = "idle";
    for (const [id, st] of Object.entries(o.e ?? {})) edgeStates[id] = st;
    this.frames.push({
      nodeStates,
      edgeStates,
      distances: o.d ?? {},
      ...(o.l ? { edgeLabels: o.l } : {}),
      description,
    });
  }
}

const fmt = (n: number): string => {
  const r = Math.round(n * 100) / 100;
  return Number.isInteger(r) ? String(r) : r.toFixed(2).replace(/0$/, "");
};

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

/** 素朴なダイクストラ(頂点数が小さいので線形走査で最小を取り出す)。 */
function dijkstra(
  ds: GraphDataset,
  start: string,
  banned?: string,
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
      if (n.id === banned || done.has(n.id)) continue;
      const d = dist.get(n.id)!;
      if (d < best) {
        best = d;
        u = n.id;
      }
    }
    if (u === null) break;
    done.add(u);
    for (const { to, w } of adj.get(u)!) {
      if (to === banned) continue;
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

function edgeIdBetween(ds: GraphDataset, a: string, b: string): string {
  const e = ds.edges.find(
    (x) => (x.from === a && x.to === b) || (!ds.directed && x.from === b && x.to === a),
  );
  return e ? e.id : "";
}

function pathEdges(ds: GraphDataset, path: string[], state: GraphEdgeState): Record<string, GraphEdgeState> {
  const out: Record<string, GraphEdgeState> = {};
  for (let i = 0; i + 1 < path.length; i++) out[edgeIdBetween(ds, path[i], path[i + 1])] = state;
  return out;
}

/** 固定シードの乱数(mulberry32)。ブートストラップの再抽出に使う。 */
function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ===========================================================================
// 入力定数(verifyと共有するのはここまで。計算は共有しない)
// ===========================================================================
export const MORE_GRAPH_1_INPUTS = {
  abstractFactory: { families: ["Win", "Mac"], products: ["Button", "Checkbox", "Slider"] },
  adapterCalls: [
    ["mp4", "song.mp4"],
    ["vlc", "movie.vlc"],
    ["mp4", "clip.mp4"],
  ] as [string, string][],
  alt: { start: "S", goal: "G", landmarks: ["A", "F"] },
  ara: {
    start: "S",
    goal: "G",
    epsilons: [2.5, 1.5, 1],
    heuristic: { S: 8, A: 2, B: 4, C: 6, D: 5, G: 0 } as Record<string, number>,
  },
  barrier: { arrivals: [[2, 5, 3, 7], [3, 2, 6, 4]] as number[][] },
  beam: {
    width: 2,
    length: 4,
    start: { a: 0.1, b: -0.2, c: -0.5 } as Record<string, number>,
    trans: {
      a: { a: -0.4, b: -0.1, c: -1.2 },
      b: { a: -0.2, b: -0.9, c: -0.3 },
      c: { a: -0.05, b: -0.6, c: -0.7 },
    } as Record<string, Record<string, number>>,
  },
  bootstrap: {
    taxa: ["A", "B", "C", "D", "E"],
    alignment: ["ACGTACGTACGT", "ACGTACGTACGA", "TTTTGGGGCCCC", "TTTTGGGGCCCA", "GGGGAAAATTTT"],
    trials: 20,
    seed: 42,
  },
  bridge: { shapes: ["Circle", "Square", "Triangle"], renderers: ["OpenGL", "DirectX", "Metal"] },
  builderParts: [
    ["walls", "壁", 400],
    ["roof", "屋根", 250],
    ["windows", "窓×4", 120],
    ["doors", "扉×2", 80],
    ["garage", "車庫", 300],
  ] as [string, string, number][],
  bspValues: [3, 1, 4, 2],
  chaseLevOps: ["push T1", "push T2", "push T3", "push T4", "pop", "steal", "push T5", "pop", "pop", "steal-race"],
  chord: { m: 6, nodes: [0, 8, 17, 29, 42, 55], from: 8, key: 36 },
  clhThreads: ["T1", "T2", "T3", "T4"],
  compositeFiles: [
    ["readme", "docs", 10],
    ["guide", "docs", 30],
    ["main", "src", 50],
    ["util", "src", 20],
    ["logo", "root", 5],
  ] as [string, string, number][],
  contraction: { order: ["F", "G", "E", "A", "S", "T", "B", "D", "C"], query: ["S", "T"] as [string, string] },
  lwwWrites: [
    ["R1", "red", 5],
    ["R2", "blue", 7],
    ["R3", "green", 7],
  ] as [string, string, number][],
  orSetOps: ["A add x", "sync A->B", "B remove x", "A add x (並行)", "C add y", "C add z", "C remove z", "merge all"],
  dStar: { start: "S", goal: "G", blockedEdge: ["A", "B"] as [string, string], newCost: 10 },
  decorator: { base: 300, toppings: [["Milk", 50], ["Syrup", 80], ["Whip", 70]] as [string, number][], taxRate: 0.1 },
  dekker: { turnInit: 0 },
  depthLimited: { goal: "Goal", limits: [3, 4] },
  ricart: { requests: [["P0", 5], ["P2", 3]] as [string, number][], processes: ["P0", "P1", "P2", "P3"] },
};

// ===========================================================================
// 1. Abstract Factory
// ===========================================================================
const ABSTRACT_FACTORY_DS: GraphDataset = {
  directed: true,
  nodes: [
    nd("Client", "Client", 0.5, 0.08),
    nd("AF", "AbstractFactory", 0.5, 0.3),
    nd("WinF", "WinFactory", 0.22, 0.52),
    nd("MacF", "MacFactory", 0.78, 0.52),
    nd("WinButton", "WinButton", 0.08, 0.85),
    nd("WinCheckbox", "WinCheckbox", 0.22, 0.88),
    nd("WinSlider", "WinSlider", 0.36, 0.85),
    nd("MacButton", "MacButton", 0.64, 0.85),
    nd("MacCheckbox", "MacCheckbox", 0.78, 0.88),
    nd("MacSlider", "MacSlider", 0.92, 0.85),
  ],
  edges: [
    ed("c-af", "Client", "AF"),
    ed("af-win", "AF", "WinF"),
    ed("af-mac", "AF", "MacF"),
    ed("win-b", "WinF", "WinButton"),
    ed("win-c", "WinF", "WinCheckbox"),
    ed("win-s", "WinF", "WinSlider"),
    ed("mac-b", "MacF", "MacButton"),
    ed("mac-c", "MacF", "MacCheckbox"),
    ed("mac-s", "MacF", "MacSlider"),
  ],
};

function abstractFactorySteps(): GraphFrame[] {
  const { families, products } = MORE_GRAPH_1_INPUTS.abstractFactory;
  const b = new B(ABSTRACT_FACTORY_DS);
  const totalCombos = families.length ** products.length;
  b.push(
    `初期状態: ${families.length}ファミリー(${families.join("/")})×${products.length}部品(${products.join("/")})。部品ごとに自由に選ぶと${totalCombos}通りあり、混在が起こりうる`,
    { v: ["Client", "AF"], e: { "c-af": "checking" } },
  );
  const created: string[] = [];
  for (const fam of families) {
    const fId = `${fam}F`;
    b.push(
      `Clientは生成箇所1か所で ${fam}Factory を選ぶ(選択は${families.length}択のうち1つ)。以降の部品はすべてこのファクトリー経由になる`,
      { v: ["Client", "AF"], s: [fId, ...created], e: { "c-af": "tree", [`af-${fam.toLowerCase()}`]: "checking" } },
    );
    for (const p of products) {
      const id = `${fam}${p}`;
      created.push(id);
      b.push(
        `create${p}() → ${id} を生成(累計${created.length}個)。戻り値の型は抽象の${p}なので、Clientは具体クラスを知らない`,
        {
          v: ["Client", fId],
          s: [...created],
          e: { [`${fam.toLowerCase()}-${p[0].toLowerCase()}`]: "tree" },
          d: { [fId]: created.filter((c) => c.startsWith(fam)).length },
        },
      );
    }
  }
  b.push(
    `結論: 生成した${created.length}個はファミリーごとに一貫し、混在は0個。自由選択なら${totalCombos}通り中${totalCombos - families.length}通りが混在だったが、選択を1か所に集約することで構造的に排除できる`,
    { s: created, v: ["Client", "AF", "WinF", "MacF"] },
  );
  return b.frames;
}

// ===========================================================================
// 2. Adapter
// ===========================================================================
const ADAPTER_DS: GraphDataset = {
  directed: true,
  nodes: [
    nd("Client", "Client", 0.5, 0.08),
    nd("Target", "MediaPlayer.play()", 0.5, 0.3),
    nd("Mp4Adapter", "Mp4Adapter", 0.25, 0.55),
    nd("VlcAdapter", "VlcAdapter", 0.75, 0.55),
    nd("LegacyMp4", "LegacyMp4.play_mp4()", 0.25, 0.85),
    nd("LegacyVlc", "LegacyVlc.play_vlc()", 0.75, 0.85),
  ],
  edges: [
    ed("c-t", "Client", "Target"),
    ed("t-mp4", "Target", "Mp4Adapter"),
    ed("t-vlc", "Target", "VlcAdapter"),
    ed("mp4-leg", "Mp4Adapter", "LegacyMp4"),
    ed("vlc-leg", "VlcAdapter", "LegacyVlc"),
  ],
};

function adapterSteps(): GraphFrame[] {
  const calls = MORE_GRAPH_1_INPUTS.adapterCalls;
  const b = new B(ADAPTER_DS);
  b.push(
    `初期状態: Clientは play(filename) しか知らない。既存クラスは play_mp4 / play_vlc という互換性のない名前を持つ(直接呼べる経路は0本)`,
    { v: ["Client", "Target"], e: { "c-t": "checking" } },
  );
  let ok = 0;
  const used = new Set<string>();
  calls.forEach(([kind, file], i) => {
    const adapter = kind === "mp4" ? "Mp4Adapter" : "VlcAdapter";
    const legacy = kind === "mp4" ? "LegacyMp4" : "LegacyVlc";
    const method = kind === "mp4" ? "play_mp4" : "play_vlc";
    b.push(
      `呼び出し${i + 1}/${calls.length}: play("${file}")。拡張子 .${kind} から ${adapter} が選ばれる(Client側のコードは分岐しない)`,
      { v: ["Client", "Target", adapter], s: [...used], e: { "c-t": "tree", [`t-${kind}`]: "checking" } },
    );
    ok++;
    used.add(legacy);
    b.push(
      `${adapter}.play() が ${legacy}.${method}("${file}") に変換して委譲 → 再生成功(成功${ok}/${calls.length}件、既存クラスの変更は0行)`,
      { v: ["Client", adapter], s: [...used], e: { [`t-${kind}`]: "tree", [`${kind}-leg`]: "relaxed" }, d: { Client: ok } },
    );
  });
  b.push(
    `結論: ${calls.length}件すべてが同じ play() 経由で再生でき、変換の責務はアダプター2クラスに閉じた。呼び出し経路は1段階増えるのが代償`,
    { s: [...used], v: ["Client", "Target", "Mp4Adapter", "VlcAdapter"] },
  );
  return b.frames;
}

// ===========================================================================
// 3. ALT (A* with Landmarks)
// ===========================================================================
const ALT_DS: GraphDataset = {
  directed: false,
  nodes: [
    nd("S", "S(開始)", 0.08, 0.5),
    nd("A", "A", 0.32, 0.18),
    nd("B", "B", 0.58, 0.2),
    nd("C", "C", 0.35, 0.55),
    nd("D", "D", 0.62, 0.55),
    nd("E", "E", 0.2, 0.88),
    nd("F", "F", 0.62, 0.88),
    nd("G", "G(目標)", 0.9, 0.42),
  ],
  edges: [
    ed("SA", "S", "A", 2), ed("AB", "A", "B", 2), ed("BG", "B", "G", 3),
    ed("SC", "S", "C", 3), ed("CD", "C", "D", 2), ed("DG", "D", "G", 4),
    ed("AD", "A", "D", 5), ed("CB", "C", "B", 4), ed("SE", "S", "E", 1),
    ed("EF", "E", "F", 6), ed("FG", "F", "G", 2), ed("EC", "E", "C", 4),
  ],
};

function altSteps(): GraphFrame[] {
  const { start, goal, landmarks } = MORE_GRAPH_1_INPUTS.alt;
  const b = new B(ALT_DS);
  const adj = adjacency(ALT_DS);
  b.push(
    `初期状態: ${ALT_DS.nodes.length}頂点・${ALT_DS.edges.length}辺、${start}→${goal} を探す。ランドマークは端に近い ${landmarks.join(" と ")} の${landmarks.length}個`,
    { v: [start, goal] },
  );
  const tables = new Map<string, Map<string, number>>();
  for (const lm of landmarks) {
    const { dist } = dijkstra(ALT_DS, lm);
    tables.set(lm, dist);
    const d: Record<string, number | null> = {};
    for (const n of ALT_DS.nodes) d[n.id] = dist.get(n.id)!;
    b.push(
      `前処理: ランドマーク${lm}から全頂点へダイクストラ法を1回実行し、距離表を保存(${landmarks.length}個分で計${landmarks.length * ALT_DS.nodes.length}値)。d(${lm},${goal})=${dist.get(goal)}`,
      { s: [lm], v: ALT_DS.nodes.map((n) => n.id).filter((id) => id !== lm), d },
    );
  }
  const h = (v: string): number =>
    Math.max(...landmarks.map((lm) => Math.abs(tables.get(lm)!.get(v)! - tables.get(lm)!.get(goal)!)));
  const hVals = ALT_DS.nodes.map((n) => `h(${n.id})=${h(n.id)}`).join(", ");
  b.push(
    `三角不等式 d(v,${goal}) ≥ |d(v,L)−d(${goal},L)| から下界を計算: ${hVals}。最大値を取るので最もタイトで、真の距離は決して超えない`,
    { v: [start, goal], d: Object.fromEntries(ALT_DS.nodes.map((n) => [n.id, h(n.id)])) },
  );
  // A* 本体
  const g = new Map<string, number>(ALT_DS.nodes.map((n) => [n.id, Infinity]));
  const prev = new Map<string, string>();
  g.set(start, 0);
  const open = new Set<string>([start]);
  const closed: string[] = [];
  while (open.size > 0) {
    let u = "";
    let bestF = Infinity;
    for (const id of open) {
      const f = g.get(id)! + h(id);
      if (f < bestF) {
        bestF = f;
        u = id;
      }
    }
    open.delete(u);
    closed.push(u);
    if (u === goal) break;
    const relaxed: string[] = [];
    for (const { to, w } of adj.get(u)!) {
      if (g.get(u)! + w < g.get(to)!) {
        g.set(to, g.get(u)! + w);
        prev.set(to, u);
        open.add(to);
        relaxed.push(`${to}:g=${g.get(to)},f=${g.get(to)! + h(to)}`);
      }
    }
    b.push(
      `A*展開${closed.length}回目: f最小の${u}(g=${g.get(u)}, h=${h(u)}, f=${bestF})を確定。隣接を緩和 → ${relaxed.length ? relaxed.join(" / ") : "更新なし"}`,
      {
        s: [...closed],
        v: [...open],
        e: pathEdges(ALT_DS, pathOf(prev, start, u), "tree"),
        d: Object.fromEntries(ALT_DS.nodes.map((n) => [n.id, g.get(n.id)! === Infinity ? null : g.get(n.id)!])),
      },
    );
  }
  const path = pathOf(prev, start, goal);
  b.push(
    `結論: 最短経路 ${path.join("→")}、コスト${g.get(goal)}。展開は${closed.length}/${ALT_DS.nodes.length}頂点で済み、hが下界である限り最適性は保証される`,
    { s: path, e: pathEdges(ALT_DS, path, "tree"), d: { [goal]: g.get(goal)! } },
  );
  return b.frames;
}

// ===========================================================================
// 4. ARA* (Anytime Repairing A*)
// ===========================================================================
const ARA_DS: GraphDataset = {
  directed: false,
  nodes: [
    nd("S", "S(開始)", 0.08, 0.5),
    nd("A", "A", 0.38, 0.15),
    nd("B", "B", 0.38, 0.85),
    nd("C", "C", 0.38, 0.5),
    nd("D", "D", 0.66, 0.5),
    nd("G", "G(目標)", 0.92, 0.5),
  ],
  edges: [
    ed("SA", "S", "A", 1), ed("AG", "A", "G", 10),
    ed("SB", "S", "B", 4), ed("BG", "B", "G", 4),
    ed("SC", "S", "C", 2), ed("CD", "C", "D", 2), ed("DG", "D", "G", 9),
  ],
};

function araStarSteps(): GraphFrame[] {
  const { start, goal, epsilons, heuristic } = MORE_GRAPH_1_INPUTS.ara;
  const b = new B(ARA_DS);
  const adj = adjacency(ARA_DS);
  b.push(
    `初期状態: hは許容的(h(S)=${heuristic.S})。εを ${epsilons.join(" → ")} と下げながら、g値を引き継いで探索を修理する`,
    { v: [start, goal], d: { ...heuristic } },
  );
  const g = new Map<string, number>(ARA_DS.nodes.map((n) => [n.id, Infinity]));
  const prev = new Map<string, string>();
  g.set(start, 0);
  const open = new Set<string>([start]);
  let incons = new Set<string>();
  let expansions = 0;
  for (const eps of epsilons) {
    const closed = new Set<string>();
    // 前回のINCONSをOPENへ戻し、キーを新しいεで計算し直す(探索木の再利用)
    for (const id of incons) open.add(id);
    incons = new Set<string>();
    b.push(
      `ε=${fmt(eps)} で ImprovePath を開始(OPEN=${open.size}頂点を引き継ぎ、f=g+${fmt(eps)}·h)。このεでは最適解の${fmt(eps)}倍以内の経路が保証される`,
      { v: [...open], d: Object.fromEntries(ARA_DS.nodes.map((n) => [n.id, g.get(n.id)! === Infinity ? null : g.get(n.id)!])) },
    );
    while (open.size > 0) {
      let u = "";
      let bestF = Infinity;
      for (const id of open) {
        const f = g.get(id)! + eps * heuristic[id];
        if (f < bestF) {
          bestF = f;
          u = id;
        }
      }
      if (u === goal) break;
      open.delete(u);
      closed.add(u);
      expansions++;
      const notes: string[] = [];
      for (const { to, w } of adj.get(u)!) {
        if (g.get(u)! + w < g.get(to)!) {
          g.set(to, g.get(u)! + w);
          prev.set(to, u);
          if (closed.has(to)) {
            incons.add(to);
            notes.push(`${to}は展開済みなのでINCONSへ(g=${g.get(to)})`);
          } else {
            open.add(to);
            notes.push(`${to}:g=${g.get(to)},f=${fmt(g.get(to)! + eps * heuristic[to])}`);
          }
        }
      }
      b.push(
        `[ε=${fmt(eps)}] ${u}を展開(g=${g.get(u)}, f=${fmt(bestF)})。${notes.length ? notes.join(" / ") : "緩和なし"}`,
        {
          s: [...closed],
          v: [...open, ...incons],
          e: pathEdges(ARA_DS, pathOf(prev, start, u), "tree"),
          d: Object.fromEntries(ARA_DS.nodes.map((n) => [n.id, g.get(n.id)! === Infinity ? null : g.get(n.id)!])),
        },
      );
    }
    const path = pathOf(prev, start, goal);
    b.push(
      `ε=${fmt(eps)} の解: ${path.join("→")} コスト${g.get(goal)}(上限保証 ${fmt(eps)}×最適)。ここで打ち切っても使える経路が手元にある`,
      { s: path, v: [...open], e: pathEdges(ARA_DS, path, "tree"), d: { [goal]: g.get(goal)! } },
    );
  }
  const path = pathOf(prev, start, goal);
  b.push(
    `結論: ε=1で最適経路 ${path.join("→")} コスト${g.get(goal)} に収束。展開は合計${expansions}回で、εを下げるたびにゼロから探索し直してはいない`,
    { s: path, e: pathEdges(ARA_DS, path, "tree"), d: { [goal]: g.get(goal)! } },
  );
  return b.frames;
}

// ===========================================================================
// 5. バリア同期
// ===========================================================================
const BARRIER_DS: GraphDataset = {
  directed: true,
  nodes: [
    nd("T0", "スレッド0", 0.12, 0.15),
    nd("T1", "スレッド1", 0.12, 0.38),
    nd("T2", "スレッド2", 0.12, 0.62),
    nd("T3", "スレッド3", 0.12, 0.85),
    nd("Barrier", "バリア(count/世代)", 0.55, 0.5),
    nd("Next", "次のフェーズ", 0.9, 0.5),
  ],
  edges: [
    ed("t0-b", "T0", "Barrier"), ed("t1-b", "T1", "Barrier"),
    ed("t2-b", "T2", "Barrier"), ed("t3-b", "T3", "Barrier"),
    ed("b-next", "Barrier", "Next"),
  ],
};

function barrierSteps(): GraphFrame[] {
  const { arrivals } = MORE_GRAPH_1_INPUTS.barrier;
  const n = arrivals[0].length;
  const b = new B(BARRIER_DS);
  b.push(
    `初期状態: 参加者${n}スレッド、count=0、世代=0。全員が到達するまで誰も先へ進めない`,
    { v: ["Barrier"], d: { Barrier: 0 } },
  );
  let totalWait = 0;
  arrivals.forEach((times, phase) => {
    const order = times.map((t, i) => ({ t, i })).sort((x, y) => x.t - y.t);
    const release = Math.max(...times);
    const arrived: string[] = [];
    for (const { t, i } of order) {
      arrived.push(`T${i}`);
      const wait = release - t;
      totalWait += wait;
      const last = arrived.length === n;
      b.push(
        `[フェーズ${phase + 1}] スレッド${i}が時刻${t}に到達し count=${arrived.length}/${n}。${last ? `最後の到達者なので全員を解放し、世代を${phase + 1}へ進めてcountを0に戻す` : `解放時刻${release}まで${wait}単位待機する`}`,
        {
          v: arrived.filter((id) => id !== `T${i}`),
          s: last ? [...arrived, "Next"] : [`T${i}`],
          e: { [`t${i}-b`]: last ? "relaxed" : "checking", ...(last ? { "b-next": "tree" as GraphEdgeState } : {}) },
          d: { Barrier: last ? 0 : arrived.length },
        },
      );
    }
  });
  b.push(
    `結論: ${arrivals.length}フェーズとも解放は最遅到達時刻(${arrivals.map((t) => Math.max(...t)).join("と")})にそろい、待ち時間の合計は${totalWait}単位。遅い1本が全員を待たせるのが代償`,
    { s: ["T0", "T1", "T2", "T3", "Next"], v: ["Barrier"], e: { "b-next": "tree" } },
  );
  return b.frames;
}

// ===========================================================================
// 6. ビームサーチ
// ===========================================================================
const BEAM_DS: GraphDataset = {
  directed: true,
  nodes: [
    nd("START", "開始", 0.08, 0.5),
    nd("a", "a", 0.45, 0.15),
    nd("b", "b", 0.45, 0.5),
    nd("c", "c", 0.45, 0.85),
    nd("END", "長さ4の列", 0.88, 0.5),
  ],
  edges: [
    ed("s-a", "START", "a"), ed("s-b", "START", "b"), ed("s-c", "START", "c"),
    ed("a-a", "a", "a"), ed("a-b", "a", "b"), ed("a-c", "a", "c"),
    ed("b-a", "b", "a"), ed("b-b", "b", "b"), ed("b-c", "b", "c"),
    ed("c-a", "c", "a"), ed("c-b", "c", "b"), ed("c-c", "c", "c"),
    ed("a-end", "a", "END"), ed("b-end", "b", "END"), ed("c-end", "c", "END"),
  ],
};

function beamSearchSteps(): GraphFrame[] {
  const { width, length, start, trans } = MORE_GRAPH_1_INPUTS.beam;
  const vocab = Object.keys(start);
  const b = new B(BEAM_DS);
  const labels: Record<string, string> = {};
  for (const t of vocab) labels[`s-${t}`] = fmt(start[t]);
  for (const from of vocab) for (const to of vocab) labels[`${from}-${to}`] = fmt(trans[from][to]);
  b.push(
    `初期状態: 語彙${vocab.length}記号、長さ${length}の列をビーム幅${width}で探す。全列挙は${vocab.length ** length}通りだが、保持するのは常に${width}候補だけ`,
    { v: ["START"], l: labels },
  );
  let beams: { score: number; seq: string }[] = [{ score: 0, seq: "" }];
  let generated = 0;
  for (let step = 1; step <= length; step++) {
    const cand: { score: number; seq: string }[] = [];
    for (const beam of beams) {
      for (const t of vocab) {
        const add = beam.seq === "" ? start[t] : trans[beam.seq[beam.seq.length - 1]][t];
        cand.push({ score: beam.score + add, seq: beam.seq + t });
      }
    }
    generated += cand.length;
    cand.sort((x, y) => y.score - x.score || x.seq.localeCompare(y.seq));
    const kept = cand.slice(0, width);
    const dropped = cand.slice(width);
    b.push(
      `[段階${step}/${length}] ${cand.length}候補を生成: ${cand.map((c) => `${c.seq}=${fmt(c.score)}`).join(", ")}`,
      {
        v: [...new Set(kept.map((c) => c.seq[c.seq.length - 1]))],
        e: Object.fromEntries(kept.map((c) => [`${c.seq.length === 1 ? "s" : c.seq[c.seq.length - 2]}-${c.seq[c.seq.length - 1]}`, "checking" as GraphEdgeState])),
        l: labels,
        d: Object.fromEntries(kept.map((c) => [c.seq[c.seq.length - 1], Math.round(c.score * 100) / 100])),
      },
    );
    beams = kept;
    b.push(
      `上位${width}件 ${kept.map((c) => `${c.seq}(${fmt(c.score)})`).join(" と ")} だけを残し、${dropped.map((c) => c.seq).join(",")} の${dropped.length}件を切り捨てる(捨てた先に最適解がある可能性は排除できない)`,
      {
        s: [...new Set(kept.map((c) => c.seq[c.seq.length - 1]))],
        e: Object.fromEntries(dropped.map((c) => [`${c.seq.length === 1 ? "s" : c.seq[c.seq.length - 2]}-${c.seq[c.seq.length - 1]}`, "rejected" as GraphEdgeState])),
        l: labels,
      },
    );
  }
  const best = beams[0];
  b.push(
    `結論: 最良列は "${best.seq}"、累積スコア${fmt(best.score)}。生成した候補は計${generated}件で、全列挙${vocab.length ** length}通りの${fmt((generated / vocab.length ** length) * 100)}%で済んだ`,
    {
      s: ["END", best.seq[best.seq.length - 1]],
      e: { [`${best.seq[best.seq.length - 1]}-end`]: "tree" },
      l: labels,
      d: { END: Math.round(best.score * 100) / 100 },
    },
  );
  return b.frames;
}

// ===========================================================================
// 7. 媒介中心性(Brandes法)
// ===========================================================================
const BETWEENNESS_DS: GraphDataset = {
  directed: false,
  nodes: [
    nd("A", "A", 0.1, 0.2), nd("B", "B", 0.1, 0.8), nd("C", "C", 0.32, 0.5),
    nd("X", "X", 0.52, 0.5), nd("D", "D", 0.72, 0.5),
    nd("E", "E", 0.92, 0.2), nd("F", "F", 0.92, 0.8),
  ],
  edges: [
    ed("AB", "A", "B"), ed("AC", "A", "C"), ed("BC", "B", "C"),
    ed("CX", "C", "X"), ed("XD", "X", "D"),
    ed("DE", "D", "E"), ed("DF", "D", "F"), ed("EF", "E", "F"),
  ],
};

function betweennessSteps(): GraphFrame[] {
  const b = new B(BETWEENNESS_DS);
  const adj = adjacency(BETWEENNESS_DS);
  const ids = BETWEENNESS_DS.nodes.map((n) => n.id);
  const bc = new Map<string, number>(ids.map((id) => [id, 0]));
  b.push(
    `初期状態: 左右の三角形を C-X-D の橋がつなぐ${ids.length}頂点。Brandes法で各始点からBFSし、依存度を逆向きに伝播させる`,
    { v: ["X"] },
  );
  for (const s of ids) {
    const dist = new Map<string, number>(ids.map((id) => [id, -1]));
    const sigma = new Map<string, number>(ids.map((id) => [id, 0]));
    const pred = new Map<string, string[]>(ids.map((id) => [id, []]));
    dist.set(s, 0);
    sigma.set(s, 1);
    const queue = [s];
    const stack: string[] = [];
    while (queue.length > 0) {
      const v = queue.shift()!;
      stack.push(v);
      for (const { to } of adj.get(v)!) {
        if (dist.get(to)! < 0) {
          dist.set(to, dist.get(v)! + 1);
          queue.push(to);
        }
        if (dist.get(to)! === dist.get(v)! + 1) {
          sigma.set(to, sigma.get(to)! + sigma.get(v)!);
          pred.get(to)!.push(v);
        }
      }
    }
    const delta = new Map<string, number>(ids.map((id) => [id, 0]));
    while (stack.length > 0) {
      const w = stack.pop()!;
      for (const v of pred.get(w)!) {
        delta.set(v, delta.get(v)! + (sigma.get(v)! / sigma.get(w)!) * (1 + delta.get(w)!));
      }
      if (w !== s) bc.set(w, bc.get(w)! + delta.get(w)!);
    }
    b.push(
      `始点${s}: BFSで最短経路本数σを数え(例 σ(${s}→${ids[ids.length - 1]})=${sigma.get(ids[ids.length - 1])})、末端から依存度δを戻す。この始点分の寄与は ${ids.filter((id) => id !== s).map((id) => `${id}:${fmt(delta.get(id)!)}`).join(", ")}`,
      {
        s: [s],
        v: ids.filter((id) => id !== s),
        d: Object.fromEntries(ids.map((id) => [id, Math.round((bc.get(id)! / 2) * 100) / 100])),
      },
    );
  }
  // 無向グラフでは各ペアを2回数えるので半分にする
  for (const id of ids) bc.set(id, bc.get(id)! / 2);
  const ranking = [...ids].sort((x, y) => bc.get(y)! - bc.get(x)!);
  b.push(
    `結論: 媒介中心性は ${ranking.map((id) => `${id}=${fmt(bc.get(id)!)}`).join(", ")}。橋の中央Xが最大で、次数2でも左右${3}×${3}=9ペアの最短経路すべてを担う`,
    { s: [ranking[0]], v: ranking.slice(1, 3), d: Object.fromEntries(ids.map((id) => [id, bc.get(id)!])) },
  );
  return b.frames;
}

// ===========================================================================
// 8. ブートストラップ法による系統樹の信頼度評価
// ===========================================================================
const BOOTSTRAP_DS: GraphDataset = {
  directed: true,
  nodes: [
    nd("root", "根", 0.08, 0.5),
    nd("ABCD", "{A,B,C,D}", 0.32, 0.4),
    nd("E", "E", 0.85, 0.88),
    nd("AB", "{A,B}", 0.58, 0.18),
    nd("CD", "{C,D}", 0.58, 0.62),
    nd("A", "A", 0.88, 0.08),
    nd("B", "B", 0.88, 0.28),
    nd("C", "C", 0.88, 0.52),
    nd("D", "D", 0.88, 0.72),
  ],
  edges: [
    ed("root-abcd", "root", "ABCD"), ed("root-e", "root", "E"),
    ed("abcd-ab", "ABCD", "AB"), ed("abcd-cd", "ABCD", "CD"),
    ed("ab-a", "AB", "A"), ed("ab-b", "AB", "B"),
    ed("cd-c", "CD", "C"), ed("cd-d", "CD", "D"),
  ],
};

/** UPGMAで得られるクレード(葉の集合)の列。距離はサイト不一致率。 */
function upgmaClades(alignment: string[]): string[][] {
  const n = alignment.length;
  const pairDist = (i: number, j: number): number => {
    let diff = 0;
    for (let k = 0; k < alignment[0].length; k++) if (alignment[i][k] !== alignment[j][k]) diff++;
    return diff / alignment[0].length;
  };
  let clusters: number[][] = Array.from({ length: n }, (_, i) => [i]);
  const clades: number[][] = [];
  const clusterDist = (a: number[], c: number[]): number => {
    let sum = 0;
    for (const i of a) for (const j of c) sum += pairDist(i, j);
    return sum / (a.length * c.length);
  };
  while (clusters.length > 1) {
    let bi = 0;
    let bj = 1;
    let best = Infinity;
    for (let i = 0; i < clusters.length; i++) {
      for (let j = i + 1; j < clusters.length; j++) {
        const d = clusterDist(clusters[i], clusters[j]);
        if (d < best) {
          best = d;
          bi = i;
          bj = j;
        }
      }
    }
    const merged = [...clusters[bi], ...clusters[bj]].sort((x, y) => x - y);
    clades.push(merged);
    clusters = clusters.filter((_, k) => k !== bi && k !== bj);
    clusters.push(merged);
  }
  return clades.map((c) => c.map((i) => MORE_GRAPH_1_INPUTS.bootstrap.taxa[i]));
}

function bootstrapSteps(): GraphFrame[] {
  const { taxa, alignment, trials, seed } = MORE_GRAPH_1_INPUTS.bootstrap;
  const b = new B(BOOTSTRAP_DS);
  const L = alignment[0].length;
  const original = upgmaClades(alignment).filter((c) => c.length < taxa.length);
  const key = (c: string[]): string => [...c].sort().join("");
  b.push(
    `初期状態: ${taxa.length}配列×${L}サイト。UPGMAで得た元の木の分岐は ${original.map((c) => `{${c.join(",")}}`).join(", ")} の${original.length}個。支持率をブートストラップ${trials}回(シード${seed})で測る`,
    { v: taxa, s: ["root"] },
  );
  const counts = new Map<string, number>(original.map((c) => [key(c), 0]));
  const rng = makeRng(seed);
  const edgeOf: Record<string, string> = { AB: "abcd-ab", CD: "abcd-cd", ABCD: "root-abcd" };
  for (let t = 1; t <= trials; t++) {
    const cols = Array.from({ length: L }, () => Math.floor(rng() * L));
    const pseudo = alignment.map((seq) => cols.map((c) => seq[c]).join(""));
    const clades = new Set(upgmaClades(pseudo).map(key));
    for (const c of original) if (clades.has(key(c))) counts.set(key(c), counts.get(key(c))! + 1);
    if (t % 5 === 0 || t === trials) {
      const labels: Record<string, string> = {};
      for (const c of original) labels[edgeOf[key(c)]] = `${Math.round((counts.get(key(c))! / t) * 100)}%`;
      b.push(
        `試行${t}/${trials}: 列を重複ありで${L}回再抽出して木を再構築。ここまでの支持率は ${original.map((c) => `{${c.join(",")}}=${counts.get(key(c))}/${t}`).join(", ")}`,
        { v: taxa, s: ["AB", "CD"], l: labels, d: Object.fromEntries(original.map((c) => [key(c), counts.get(key(c))!])) },
      );
    }
  }
  const labels: Record<string, string> = {};
  for (const c of original) labels[edgeOf[key(c)]] = `${Math.round((counts.get(key(c))! / trials) * 100)}%`;
  b.push(
    `結論: 支持率は ${original.map((c) => `{${c.join(",")}}=${counts.get(key(c))}/${trials}(${Math.round((counts.get(key(c))! / trials) * 100)}%)`).join(", ")}。末端の分岐は頑健だが、{A,B,C,D}のまとまりは再抽出で崩れやすい`,
    { s: ["AB", "CD", "ABCD"], v: taxa, l: labels },
  );
  return b.frames;
}

// ===========================================================================
// 9. Bridge
// ===========================================================================
const BRIDGE_DS: GraphDataset = {
  directed: true,
  nodes: [
    nd("Circle", "Circle", 0.1, 0.15), nd("Square", "Square", 0.1, 0.5), nd("Triangle", "Triangle", 0.1, 0.85),
    nd("Shape", "Shape(抽象)", 0.42, 0.5),
    nd("Renderer", "Renderer(実装)", 0.68, 0.5),
    nd("OpenGL", "OpenGL", 0.92, 0.15), nd("DirectX", "DirectX", 0.92, 0.5), nd("Metal", "Metal", 0.92, 0.85),
  ],
  edges: [
    ed("circle-shape", "Circle", "Shape"), ed("square-shape", "Square", "Shape"), ed("triangle-shape", "Triangle", "Shape"),
    ed("shape-renderer", "Shape", "Renderer"),
    ed("renderer-opengl", "Renderer", "OpenGL"), ed("renderer-directx", "Renderer", "DirectX"), ed("renderer-metal", "Renderer", "Metal"),
  ],
};

function bridgeSteps(): GraphFrame[] {
  const { shapes, renderers } = MORE_GRAPH_1_INPUTS.bridge;
  const b = new B(BRIDGE_DS);
  const naive = shapes.length * renderers.length;
  const bridged = shapes.length + renderers.length;
  b.push(
    `初期状態: 図形${shapes.length}種×描画${renderers.length}種。継承だけで組み合わせると ${shapes.length}×${renderers.length}=${naive} クラス必要になる`,
    { v: [...shapes, ...renderers] },
  );
  b.push(
    `抽象側 Shape と実装側 Renderer の2階層に分け、ShapeがRendererを保持(コンポジション)して橋渡しする。必要クラスは ${shapes.length}+${renderers.length}=${bridged} 個`,
    { v: ["Shape", "Renderer"], e: { "shape-renderer": "checking" }, d: { Shape: shapes.length, Renderer: renderers.length } },
  );
  const draws: [string, string, string][] = [
    ["Circle", "OpenGL", "半径5の円"],
    ["Circle", "Metal", "半径5の円(実行時に実装を差し替え)"],
    ["Square", "DirectX", "一辺4の四角"],
    ["Triangle", "OpenGL", "底辺6の三角"],
  ];
  draws.forEach(([shape, renderer, what], i) => {
    b.push(
      `描画${i + 1}: ${shape}.draw() が保持する ${renderer} に委譲して${what}を描く。${shape}側のコードは描画方法を知らない`,
      {
        s: [shape, renderer],
        v: ["Shape", "Renderer"],
        e: {
          [`${shape.toLowerCase()}-shape`]: "tree",
          "shape-renderer": "checking",
          [`renderer-${renderer.toLowerCase()}`]: "relaxed",
        },
        d: { Shape: i + 1 },
      },
    );
  });
  b.push(
    `結論: ${naive}クラスが${bridged}クラスで済み、図形を1種足しても描画側は無変更、描画を1種足しても図形側は無変更。2軸を独立に拡張できる`,
    { s: ["Shape", "Renderer"], v: [...shapes, ...renderers], e: { "shape-renderer": "tree" } },
  );
  return b.frames;
}

// ===========================================================================
// 10. Builder
// ===========================================================================
const BUILDER_DS: GraphDataset = {
  directed: true,
  nodes: [
    nd("Director", "Director", 0.1, 0.5),
    nd("Builder", "HouseBuilder", 0.38, 0.5),
    nd("House", "House", 0.68, 0.5),
    nd("walls", "壁", 0.92, 0.1), nd("roof", "屋根", 0.92, 0.3),
    nd("windows", "窓×4", 0.92, 0.5), nd("doors", "扉×2", 0.92, 0.7),
    nd("garage", "車庫", 0.92, 0.9),
  ],
  edges: [
    ed("dir-builder", "Director", "Builder"),
    ed("builder-house", "Builder", "House"),
    ed("house-walls", "House", "walls"), ed("house-roof", "House", "roof"),
    ed("house-windows", "House", "windows"), ed("house-doors", "House", "doors"),
    ed("house-garage", "House", "garage"),
  ],
};

function builderSteps(): GraphFrame[] {
  const parts = MORE_GRAPH_1_INPUTS.builderParts;
  const b = new B(BUILDER_DS);
  const required = ["walls", "roof"];
  b.push(
    `初期状態: 部品は${parts.length}種、必須は${required.length}種(壁・屋根)。コンストラクタに${parts.length}引数を並べる代わりに、段階メソッドで組み立てる`,
    { v: ["Director", "Builder"], e: { "dir-builder": "checking" } },
  );
  let total = 0;
  const done: string[] = [];
  for (const [id, label, cost] of parts) {
    total += cost;
    done.push(id);
    const missing = required.filter((r) => !done.includes(r));
    b.push(
      `set${id[0].toUpperCase()}${id.slice(1)}() で${label}(費用${cost})を設定し this を返す(チェーン可能)。累計${total}、必須の不足は${missing.length}種${missing.length ? `(${missing.join(",")})` : ""}`,
      {
        v: ["Director", "Builder", "House"],
        s: [...done],
        e: { [`house-${id}`]: "tree" },
        d: { House: total },
        l: { [`house-${id}`]: String(cost) },
      },
    );
  }
  b.push(
    `結論: build()で必須${required.length}種がそろっていることを検証して House を返す。総費用${total}、部品${done.length}種。同じBuilderで車庫なしのレシピなら${total - parts[parts.length - 1][2]}になる`,
    { s: ["House", ...done], v: ["Director", "Builder"], e: { "builder-house": "tree" }, d: { House: total } },
  );
  return b.frames;
}

// ===========================================================================
// 11. BSPモデル
// ===========================================================================
const BSP_DS: GraphDataset = {
  directed: true,
  nodes: [
    nd("N0", "ノード0", 0.5, 0.12), nd("N1", "ノード1", 0.88, 0.5),
    nd("N2", "ノード2", 0.5, 0.88), nd("N3", "ノード3", 0.12, 0.5),
  ],
  edges: [ed("n0-n1", "N0", "N1"), ed("n1-n2", "N1", "N2"), ed("n2-n3", "N2", "N3"), ed("n3-n0", "N3", "N0")],
};

function bspSteps(): GraphFrame[] {
  const values = MORE_GRAPH_1_INPUTS.bspValues;
  const n = values.length;
  const total = values.reduce((a, c) => a + c, 0);
  const b = new B(BSP_DS);
  // 各ノードが「知っている (所有者,値) の集合」をリング状に伝播させる
  let known: Set<number>[] = values.map((_, i) => new Set([i]));
  const knownSum = (s: Set<number>): number => [...s].reduce((a, i) => a + values[i], 0);
  b.push(
    `初期状態: ${n}ノードが値 ${values.join(",")} を1つずつ持つ。全体の合計${total}を全員が知るまで、スーパーステップを繰り返す`,
    { v: ["N0", "N1", "N2", "N3"], d: Object.fromEntries(values.map((v, i) => [`N${i}`, v])) },
  );
  for (let step = 1; step < n; step++) {
    b.push(
      `[スーパーステップ${step}] 計算フェーズ: 各ノードは手元の知識だけから送る内容を決める(既知の合計は ${known.map(knownSum).join(",")})。この間、通信は発生しない`,
      { v: ["N0", "N1", "N2", "N3"], d: Object.fromEntries(known.map((s, i) => [`N${i}`, knownSum(s)])) },
    );
    const inbox: Set<number>[] = known.map(() => new Set<number>());
    for (let i = 0; i < n; i++) for (const owner of known[i]) inbox[(i + 1) % n].add(owner);
    b.push(
      `[スーパーステップ${step}] 通信フェーズ: 各ノードが既知集合を次のノードへ送る(計${n}通)。まだ受信側には反映されていない`,
      {
        v: ["N0", "N1", "N2", "N3"],
        e: { "n0-n1": "checking", "n1-n2": "checking", "n2-n3": "checking", "n3-n0": "checking" },
        d: Object.fromEntries(known.map((s, i) => [`N${i}`, knownSum(s)])),
      },
    );
    known = known.map((s, i) => new Set([...s, ...inbox[i]]));
    const all = known.every((s) => s.size === n);
    b.push(
      `[スーパーステップ${step}] バリア: 全メッセージの到達が保証され、知識を統合する。既知の合計は ${known.map(knownSum).join(",")}${all ? "。全員が全体を知った" : ""}`,
      {
        s: all ? ["N0", "N1", "N2", "N3"] : [],
        v: all ? [] : ["N0", "N1", "N2", "N3"],
        e: { "n0-n1": "tree", "n1-n2": "tree", "n2-n3": "tree", "n3-n0": "tree" },
        d: Object.fromEntries(known.map((s, i) => [`N${i}`, knownSum(s)])),
      },
    );
  }
  b.push(
    `結論: ${n - 1}スーパーステップで全${n}ノードが合計${total}を知った。コストは各段 O(w + g·h + L) で、バリアが「いつデータがそろうか」を決定論的にする`,
    { s: ["N0", "N1", "N2", "N3"], d: Object.fromEntries(values.map((_, i) => [`N${i}`, total])) },
  );
  return b.frames;
}

// ===========================================================================
// 12. Chase-Levデック
// ===========================================================================
const CHASE_LEV_DS: GraphDataset = {
  directed: true,
  nodes: [
    nd("Owner", "所有者", 0.1, 0.2),
    nd("Thief", "盗む側", 0.1, 0.8),
    nd("slot0", "[0]", 0.32, 0.5), nd("slot1", "[1]", 0.45, 0.5),
    nd("slot2", "[2]", 0.58, 0.5), nd("slot3", "[3]", 0.71, 0.5),
    nd("slot4", "[4]", 0.84, 0.5),
  ],
  edges: [
    ed("owner-slot4", "Owner", "slot4"), ed("thief-slot0", "Thief", "slot0"),
    ed("s0-s1", "slot0", "slot1"), ed("s1-s2", "slot1", "slot2"),
    ed("s2-s3", "slot2", "slot3"), ed("s3-s4", "slot3", "slot4"),
  ],
};

function chaseLevSteps(): GraphFrame[] {
  const b = new B(CHASE_LEV_DS);
  const buffer: (string | null)[] = [null, null, null, null, null];
  let top = 0;
  let bottom = 0;
  const taken: string[] = [];
  const state = (): { v: string[]; d: Record<string, number | null>; l: Record<string, string> } => ({
    v: buffer.map((t, i) => (t ? `slot${i}` : "")).filter(Boolean),
    d: { Owner: bottom, Thief: top },
    l: Object.fromEntries(buffer.map((t, i) => [`s${i}-s${i + 1}`, t ?? "空"]).filter(([id]) => id !== "s4-s5")),
  });
  b.push(
    `初期状態: top=0、bottom=0(空)。所有者はbottom側をCASなしで、盗む側はtop側をCASで触る非対称設計`,
    { v: ["Owner", "Thief"], d: { Owner: 0, Thief: 0 } },
  );
  const pushTask = (task: string): void => {
    buffer[bottom] = task;
    bottom++;
    b.push(
      `push ${task}: buffer[${bottom - 1}] に書き bottom=${bottom} へ(CAS不要の高速パス)。要素数=${bottom - top}`,
      { ...state(), s: ["Owner"], e: { "owner-slot4": "checking" } },
    );
  };
  pushTask("T1");
  pushTask("T2");
  pushTask("T3");
  pushTask("T4");
  // 所有者pop(LIFO)
  bottom--;
  taken.push(buffer[bottom]!);
  buffer[bottom] = null;
  b.push(
    `所有者pop: bottomを先に下げて ${taken[taken.length - 1]} を取る(LIFO、直近のタスク優先)。top=${top} < bottom=${bottom} なので競合なし`,
    { ...state(), s: ["Owner"] },
  );
  // steal(FIFO寄り)
  taken.push(buffer[top]!);
  buffer[top] = null;
  top++;
  b.push(
    `steal: 盗む側が top=${top - 1} の ${taken[taken.length - 1]} をCASで奪い top=${top} へ(FIFO寄りで粒度の大きい古いタスクを取る)`,
    { ...state(), s: ["Thief"], e: { "thief-slot0": "checking" } },
  );
  pushTask("T5");
  bottom--;
  taken.push(buffer[bottom]!);
  buffer[bottom] = null;
  b.push(
    `所有者pop: ${taken[taken.length - 1]} を取る。残りは ${buffer.filter(Boolean).join(",")} の${bottom - top}個`,
    { ...state(), s: ["Owner"] },
  );
  bottom--;
  taken.push(buffer[bottom]!);
  buffer[bottom] = null;
  b.push(
    `所有者pop: ${taken[taken.length - 1]} を取る。残りは最後の1個 ${buffer[top]} だけ(top=${top}, bottom=${bottom})`,
    { ...state(), s: ["Owner"] },
  );
  // 最後の1個をめぐる競合: 盗む側のCASが勝つ
  const last = buffer[top]!;
  top++;
  buffer[top - 1] = null;
  taken.push(last);
  b.push(
    `最後の1個 ${last} を所有者popとstealが同時に狙う。topへのCASは盗む側が勝ち、所有者は空として引き下がる(二重取得は起きない)`,
    { ...state(), s: ["Thief"], v: ["Owner"], e: { "thief-slot0": "relaxed", "owner-slot4": "rejected" } },
  );
  b.push(
    `結論: 取得順は ${taken.join(" → ")} の${taken.length}件で、pushした5件と過不足なし。所有者の通常操作はCASなし、競合解決は最後の1個のときだけ`,
    { s: ["Owner", "Thief"], d: { Owner: bottom, Thief: top } },
  );
  return b.frames;
}

// ===========================================================================
// 13. Chord (DHT)
// ===========================================================================
function chordNodePos(id: number, ring: number): { x: number; y: number } {
  const angle = (id / ring) * Math.PI * 2 - Math.PI / 2;
  return { x: 0.5 + 0.4 * Math.cos(angle), y: 0.5 + 0.42 * Math.sin(angle) };
}

const CHORD_DS: GraphDataset = (() => {
  const { m, nodes, from } = MORE_GRAPH_1_INPUTS.chord;
  const ring = 1 << m;
  const succ = (k: number): number => {
    const sorted = [...nodes].sort((a, c) => a - c);
    return sorted.find((id) => id >= ((k % ring) + ring) % ring) ?? sorted[0];
  };
  const edges: GraphEdge[] = [];
  const sorted = [...nodes].sort((a, c) => a - c);
  sorted.forEach((id, i) => edges.push(ed(`ring-${id}`, `n${id}`, `n${sorted[(i + 1) % sorted.length]}`)));
  const seen = new Set<string>();
  for (let i = 0; i < m; i++) {
    const target = succ(from + (1 << i));
    const eid = `finger-${from}-${target}`;
    if (!seen.has(eid)) {
      seen.add(eid);
      edges.push(ed(eid, `n${from}`, `n${target}`));
    }
  }
  return {
    directed: true,
    nodes: nodes.map((id) => {
      const p = chordNodePos(id, ring);
      return nd(`n${id}`, String(id), p.x, p.y);
    }),
    edges,
  };
})();

function chordSteps(): GraphFrame[] {
  const { m, nodes, from, key } = MORE_GRAPH_1_INPUTS.chord;
  const ring = 1 << m;
  const sorted = [...nodes].sort((a, c) => a - c);
  const succ = (k: number): number => sorted.find((id) => id >= ((k % ring) + ring) % ring) ?? sorted[0];
  const finger = (node: number): number[] => Array.from({ length: m }, (_, i) => succ(node + (1 << i)));
  const b = new B(CHORD_DS);
  b.push(
    `初期状態: ID空間0〜${ring - 1}の円環に${nodes.length}ノード(${sorted.join(",")})。鍵${key}の担当(successor)をノード${from}から探す`,
    { v: [`n${from}`], d: Object.fromEntries(nodes.map((id) => [`n${id}`, id])) },
  );
  const ft = finger(from);
  b.push(
    `ノード${from}の指表: finger[i]=successor(${from}+2^i) は [${ft.join(", ")}]。近くは細かく、遠くは粗く知っている`,
    {
      s: [`n${from}`],
      v: [...new Set(ft)].map((id) => `n${id}`),
      e: Object.fromEntries([...new Set(ft)].map((id) => [`finger-${from}-${id}`, "checking" as GraphEdgeState])),
      l: Object.fromEntries([...new Set(ft)].map((id) => [`finger-${from}-${id}`, `→${id}`])),
    },
  );
  let cur = from;
  let hops = 0;
  const visitedPath = [cur];
  for (;;) {
    const next = succ(cur + 1);
    const inRange = cur < next ? key > cur && key <= next : key > cur || key <= next;
    if (inRange) {
      hops++;
      b.push(
        `ノード${cur}: 鍵${key}は (${cur}, ${next}] に入るので、後続者${next}が担当と分かる(${hops}ホップ目)`,
        { s: [`n${next}`], v: visitedPath.map((id) => `n${id}`), e: { [`ring-${cur}`]: "tree" } },
      );
      cur = next;
      break;
    }
    // kを越えない最も遠いfingerへ転送
    const candidates = [...new Set(finger(cur))].filter((id) => {
      const dId = (id - cur + ring) % ring;
      const dKey = (key - cur + ring) % ring;
      return dId > 0 && dId < dKey;
    });
    const target = candidates.sort((x, y) => ((y - cur + ring) % ring) - ((x - cur + ring) % ring))[0];
    hops++;
    b.push(
      `ノード${cur}: 鍵${key}は後続者${next}の先。指表の中で${key}を越えない最も遠い${target}へ転送する(残り距離 ${(key - cur + ring) % ring} → ${(key - target + ring) % ring})`,
      {
        v: [...visitedPath.map((id) => `n${id}`), `n${target}`],
        s: [`n${cur}`],
        e: cur === from && CHORD_DS.edges.some((e) => e.id === `finger-${cur}-${target}`)
          ? { [`finger-${cur}-${target}`]: "checking" }
          : { [`ring-${cur}`]: "checking" },
      },
    );
    cur = target;
    visitedPath.push(cur);
  }
  b.push(
    `結論: 鍵${key}の担当はノード${cur}で、${hops}ホップで到達した。全ノード走査なら最大${nodes.length}回かかるところ、指表により O(log N) ホップで済む`,
    { s: [`n${cur}`], v: visitedPath.map((id) => `n${id}`) },
  );
  return b.frames;
}

// ===========================================================================
// 14. CLHロック
// ===========================================================================
const CLH_DS: GraphDataset = {
  directed: true,
  nodes: [
    nd("tail", "tail", 0.08, 0.5),
    nd("T1", "T1のノード", 0.3, 0.5), nd("T2", "T2のノード", 0.5, 0.5),
    nd("T3", "T3のノード", 0.7, 0.5), nd("T4", "T4のノード", 0.9, 0.5),
    nd("CS", "臨界区間", 0.5, 0.12),
  ],
  edges: [
    ed("tail-t1", "tail", "T1"), ed("t2-t1", "T2", "T1"), ed("t3-t2", "T3", "T2"), ed("t4-t3", "T4", "T3"),
    ed("t1-cs", "T1", "CS"), ed("t2-cs", "T2", "CS"), ed("t3-cs", "T3", "CS"), ed("t4-cs", "T4", "CS"),
  ],
};

function clhSteps(): GraphFrame[] {
  const threads = MORE_GRAPH_1_INPUTS.clhThreads;
  const b = new B(CLH_DS);
  b.push(
    `初期状態: tailは番兵ノード(locked=false)を指す。${threads.length}スレッドが順にロックを要求する`,
    { v: ["tail"], d: { tail: 0 } },
  );
  const queue: string[] = [];
  for (const t of threads) {
    const pred = queue.length === 0 ? "番兵" : queue[queue.length - 1];
    queue.push(t);
    b.push(
      `${t}: locked=true の自ノードをtailへアトミックにswapし、先行ノード${pred}を受け取る(待ち行列は暗黙に ${queue.join("→")})`,
      {
        v: [...queue],
        s: ["tail"],
        e: t === "T1" ? { "tail-t1": "checking" } : { [`${t.toLowerCase()}-${pred.toLowerCase()}`]: "checking" },
        d: Object.fromEntries(queue.map((q) => [q, 1])),
      },
    );
  }
  const order: string[] = [];
  const locked = new Map<string, boolean>(threads.map((t) => [t, true]));
  for (let i = 0; i < threads.length; i++) {
    const t = threads[i];
    const predLocked = i === 0 ? false : locked.get(threads[i - 1])!;
    order.push(t);
    b.push(
      `${t}: 先行ノード${i === 0 ? "番兵" : threads[i - 1]}の locked=${predLocked} を確認して臨界区間に入る(入場${order.length}/${threads.length}、同時入場は常に1)`,
      {
        s: [t, "CS"],
        v: threads.slice(i + 1),
        e: { [`${t.toLowerCase()}-cs`]: "tree" },
        d: Object.fromEntries(threads.map((q) => [q, locked.get(q) ? 1 : 0])),
      },
    );
    locked.set(t, false);
    b.push(
      `${t}: 解放は自ノードの locked=false だけ(次への明示通知は不要)。${i + 1 < threads.length ? `${threads[i + 1]}は自分のスピンでこれを検知する` : "待ち行列は空になった"}`,
      { s: [t], v: threads.slice(i + 1), d: Object.fromEntries(threads.map((q) => [q, locked.get(q) ? 1 : 0])) },
    );
  }
  b.push(
    `結論: 入場順は要求順どおり ${order.join(" → ")} のFIFOで飢餓なし。取得・解放ともO(1)で、nextポインタの管理が要らないのがMCSとの違い`,
    { s: threads, v: ["tail", "CS"] },
  );
  return b.frames;
}

// ===========================================================================
// 15. 近接中心性
// ===========================================================================
const CLOSENESS_DS: GraphDataset = {
  directed: false,
  nodes: [
    nd("A", "A", 0.08, 0.5), nd("B", "B", 0.28, 0.2), nd("C", "C", 0.28, 0.8),
    nd("D", "D", 0.5, 0.5), nd("E", "E", 0.72, 0.2), nd("F", "F", 0.72, 0.8),
    nd("G", "G", 0.92, 0.5),
  ],
  edges: [
    ed("AB", "A", "B"), ed("AC", "A", "C"), ed("BD", "B", "D"), ed("CD", "C", "D"),
    ed("DE", "D", "E"), ed("DF", "D", "F"), ed("EG", "E", "G"), ed("FG", "F", "G"),
    ed("BC", "B", "C"), ed("EF", "E", "F"),
  ],
};

function closenessSteps(): GraphFrame[] {
  const b = new B(CLOSENESS_DS);
  const ids = CLOSENESS_DS.nodes.map((n) => n.id);
  const n = ids.length;
  b.push(
    `初期状態: ${n}頂点の連結グラフ。各頂点からBFSして他全員への最短距離の合計を求め、C(v)=(${n}-1)/合計 を計算する`,
    { v: ["D"] },
  );
  const centrality = new Map<string, number>();
  const sums = new Map<string, number>();
  for (const s of ids) {
    const { dist } = dijkstra(CLOSENESS_DS, s);
    const sum = ids.filter((id) => id !== s).reduce((a, id) => a + dist.get(id)!, 0);
    sums.set(s, sum);
    centrality.set(s, (n - 1) / sum);
    b.push(
      `始点${s}: 距離は ${ids.filter((id) => id !== s).map((id) => `${id}:${dist.get(id)}`).join(", ")}、合計${sum} → C(${s})=${n - 1}/${sum}=${fmt(centrality.get(s)!)}`,
      {
        s: [s],
        v: ids.filter((id) => id !== s),
        d: Object.fromEntries(ids.map((id) => [id, dist.get(id)!])),
      },
    );
  }
  const ranking = [...ids].sort((x, y) => centrality.get(y)! - centrality.get(x)!);
  b.push(
    `結論: 近接中心性は ${ranking.map((id) => `${id}=${fmt(centrality.get(id)!)}`).join(", ")}。中央のDが距離合計${sums.get("D")}で最小、両端のAとGが最も遠い`,
    {
      s: [ranking[0]],
      v: ranking.slice(1, 3),
      d: Object.fromEntries(ids.map((id) => [id, Math.round(centrality.get(id)! * 100) / 100])),
    },
  );
  return b.frames;
}

// ===========================================================================
// 16. Composite
// ===========================================================================
const COMPOSITE_DS: GraphDataset = {
  directed: true,
  nodes: [
    nd("root", "root/", 0.5, 0.08),
    nd("docs", "docs/", 0.25, 0.38), nd("src", "src/", 0.62, 0.38), nd("logo", "logo(5)", 0.9, 0.38),
    nd("readme", "readme(10)", 0.12, 0.75), nd("guide", "guide(30)", 0.38, 0.75),
    nd("main", "main(50)", 0.58, 0.75), nd("util", "util(20)", 0.8, 0.75),
  ],
  edges: [
    ed("root-docs", "root", "docs"), ed("root-src", "root", "src"), ed("root-logo", "root", "logo"),
    ed("docs-readme", "docs", "readme"), ed("docs-guide", "docs", "guide"),
    ed("src-main", "src", "main"), ed("src-util", "src", "util"),
  ],
};

function compositeSteps(): GraphFrame[] {
  const files = MORE_GRAPH_1_INPUTS.compositeFiles;
  const b = new B(COMPOSITE_DS);
  const children: Record<string, string[]> = {
    root: ["docs", "src", "logo"],
    docs: ["readme", "guide"],
    src: ["main", "util"],
  };
  const leafSize = new Map<string, number>(files.map(([id, , size]) => [id, size]));
  b.push(
    `初期状態: 葉${files.length}ファイルと枝3フォルダが同じ getSize() を持つ。呼び出し側は root.getSize() を1回呼ぶだけ`,
    { v: ["root"], e: { "root-docs": "checking", "root-src": "checking", "root-logo": "checking" } },
  );
  const sizes = new Map<string, number>();
  const done: string[] = [];
  const getSize = (id: string, depth: number): number => {
    if (leafSize.has(id)) {
      const size = leafSize.get(id)!;
      sizes.set(id, size);
      done.push(id);
      b.push(
        `${"　".repeat(depth)}葉 ${id}.getSize() = ${size}(自分自身の値をそのまま返す)`,
        { s: [...done], v: ["root"], d: Object.fromEntries(sizes) },
      );
      return size;
    }
    b.push(
      `${"　".repeat(depth)}枝 ${id}.getSize(): 子${children[id].length}個(${children[id].join(",")})へ同じ操作を再帰的に委譲する`,
      {
        s: [...done],
        v: [id, ...children[id]],
        e: Object.fromEntries(children[id].map((c) => [`${id}-${c}`, "checking" as GraphEdgeState])),
        d: Object.fromEntries(sizes),
      },
    );
    let sum = 0;
    for (const c of children[id]) sum += getSize(c, depth + 1);
    sizes.set(id, sum);
    done.push(id);
    b.push(
      `${"　".repeat(depth)}枝 ${id} の合計 = ${children[id].map((c) => sizes.get(c)).join(" + ")} = ${sum}`,
      { s: [...done], v: ["root"], d: Object.fromEntries(sizes) },
    );
    return sum;
  };
  const total = getSize("root", 0);
  b.push(
    `結論: root.getSize() = ${total}。葉か枝かを判定する分岐は呼び出し側に0個で、深さが増えても同じ再帰で処理できる`,
    { s: [...done], d: Object.fromEntries(sizes) },
  );
  return b.frames;
}

// ===========================================================================
// 17. 縮約階層法 (Contraction Hierarchies)
// ===========================================================================
const CONTRACTION_BASE_EDGES: GraphEdge[] = [
  ed("SA", "S", "A", 2), ed("AB", "A", "B", 2), ed("BC", "B", "C", 2),
  ed("CD", "C", "D", 2), ed("DT", "D", "T", 2),
  ed("BF", "B", "F", 1), ed("FD", "F", "D", 2),
  ed("CG", "C", "G", 1), ed("GT", "G", "T", 6),
  ed("SE", "S", "E", 5), ed("ET", "E", "T", 5),
];
const CONTRACTION_NODES: GraphNode[] = [
  nd("S", "S", 0.06, 0.5), nd("A", "A", 0.24, 0.3), nd("B", "B", 0.42, 0.3),
  nd("C", "C", 0.6, 0.3), nd("D", "D", 0.78, 0.3), nd("T", "T", 0.94, 0.5),
  nd("E", "E", 0.5, 0.88), nd("F", "F", 0.6, 0.62), nd("G", "G", 0.78, 0.62),
];

/** 縮約を実行し、ショートカット辺の列を返す(データセット構築とフレーム生成で共用)。 */
function contractGraph(): { shortcuts: GraphEdge[]; log: { v: string; added: string[]; skipped: string[] }[] } {
  const { order } = MORE_GRAPH_1_INPUTS.contraction;
  let edges = [...CONTRACTION_BASE_EDGES];
  const shortcuts: GraphEdge[] = [];
  const log: { v: string; added: string[]; skipped: string[] }[] = [];
  const remaining = new Set(CONTRACTION_NODES.map((n) => n.id));
  for (const v of order) {
    const ds: GraphDataset = { directed: false, nodes: CONTRACTION_NODES, edges };
    const adj = adjacency(ds);
    const neighbors = [...new Map(adj.get(v)!.filter((x) => remaining.has(x.to)).map((x) => [x.to, x.w])).entries()];
    const added: string[] = [];
    const skipped: string[] = [];
    for (let i = 0; i < neighbors.length; i++) {
      for (let j = i + 1; j < neighbors.length; j++) {
        const [u, wu] = neighbors[i];
        const [w, ww] = neighbors[j];
        const via = wu + ww;
        const { dist } = dijkstra(ds, u, v);
        const alt = dist.get(w)!;
        if (via < alt) {
          const sc = ed(`sc-${u}${w}-via${v}`, u, w, via);
          shortcuts.push(sc);
          edges = [...edges, sc];
          added.push(`${u}-${w}(${via})`);
        } else {
          skipped.push(`${u}-${w}は代替路${alt} ≤ 経由${via}なので不要`);
        }
      }
    }
    log.push({ v, added, skipped });
    remaining.delete(v);
  }
  return { shortcuts, log };
}

const CONTRACTION_DS: GraphDataset = {
  directed: false,
  nodes: CONTRACTION_NODES,
  edges: [...CONTRACTION_BASE_EDGES, ...contractGraph().shortcuts],
};

function contractionSteps(): GraphFrame[] {
  const { order, query } = MORE_GRAPH_1_INPUTS.contraction;
  const [qs, qt] = query;
  const { shortcuts, log } = contractGraph();
  const b = new B(CONTRACTION_DS);
  const level = new Map<string, number>(order.map((id, i) => [id, i + 1]));
  for (const n of CONTRACTION_NODES) if (!level.has(n.id)) level.set(n.id, order.length + 1);
  b.push(
    `初期状態: ${CONTRACTION_NODES.length}頂点・${CONTRACTION_BASE_EDGES.length}辺。重要度の低い順 ${order.join("→")} に縮約し、必要な近道だけを張る`,
    { v: [qs, qt], d: Object.fromEntries(level) },
  );
  const contracted: string[] = [];
  const shortcutLabels: Record<string, string> = {};
  for (const entry of log) {
    contracted.push(entry.v);
    for (const sc of shortcuts) {
      if (sc.id.endsWith(`via${entry.v}`)) shortcutLabels[sc.id] = `近道${sc.weight}`;
    }
    b.push(
      `頂点${entry.v}(階層${level.get(entry.v)})を縮約: ${entry.added.length ? `ショートカット ${entry.added.join(", ")} を追加` : "ショートカットは不要"}${entry.skipped.length ? `。${entry.skipped.join("。")}` : ""}`,
      {
        s: [...contracted],
        v: CONTRACTION_NODES.map((n) => n.id).filter((id) => !contracted.includes(id)),
        e: Object.fromEntries(shortcuts.filter((sc) => sc.id.endsWith(`via${entry.v}`)).map((sc) => [sc.id, "relaxed" as GraphEdgeState])),
        l: { ...shortcutLabels },
        d: Object.fromEntries(level),
      },
    );
  }
  // クエリ: 上向き辺だけの双方向ダイクストラ(ここでは前方・後方を順に実行して合流点を求める)
  const upward: GraphEdge[] = CONTRACTION_DS.edges
    .filter((e) => level.get(e.from)! !== level.get(e.to)!)
    .map((e) => (level.get(e.from)! < level.get(e.to)! ? e : ed(e.id, e.to, e.from, e.weight)));
  const upDs: GraphDataset = { directed: true, nodes: CONTRACTION_NODES, edges: upward };
  const fwd = dijkstra(upDs, qs).dist;
  // 後方探索も上向き辺をたどる(合流点から目標へは階層が下がるので、逆向きに見ると上向き)
  const bwd = dijkstra(upDs, qt).dist;
  let meet = "";
  let best = Infinity;
  for (const n of CONTRACTION_NODES) {
    const total = fwd.get(n.id)! + bwd.get(n.id)!;
    if (total < best) {
      best = total;
      meet = n.id;
    }
  }
  b.push(
    `クエリ ${qs}→${qt}: 両端から「より重要度の高い頂点方向」へだけ辺をたどる。前方到達 ${[...fwd].filter(([, d]) => d < Infinity).map(([id, d]) => `${id}:${d}`).join(", ")}`,
    { v: [...fwd].filter(([, d]) => d < Infinity).map(([id]) => id), s: [qs], l: shortcutLabels },
  );
  b.push(
    `後方到達 ${[...bwd].filter(([, d]) => d < Infinity).map(([id, d]) => `${id}:${d}`).join(", ")}。合流点は ${meet} で、前方${fwd.get(meet)}+後方${bwd.get(meet)}=${best}`,
    { v: [...bwd].filter(([, d]) => d < Infinity).map(([id]) => id), s: [qt, meet], l: shortcutLabels },
  );
  b.push(
    `結論: ${qs}→${qt} の最短距離は${best}(合流点${meet}経由)。前処理でショートカット${shortcuts.length}本を張り、クエリは上向き辺だけを見ればよい`,
    { s: [qs, meet, qt], l: shortcutLabels, d: { [meet]: best } },
  );
  return b.frames;
}

// ===========================================================================
// 18. CRDT LWW-Register
// ===========================================================================
const LWW_DS: GraphDataset = {
  directed: false,
  nodes: [nd("R1", "R1", 0.2, 0.25), nd("R2", "R2", 0.8, 0.25), nd("R3", "R3", 0.5, 0.82)],
  edges: [ed("r1-r2", "R1", "R2"), ed("r2-r3", "R2", "R3"), ed("r1-r3", "R1", "R3")],
};

function lwwSteps(): GraphFrame[] {
  const writes = MORE_GRAPH_1_INPUTS.lwwWrites;
  const b = new B(LWW_DS);
  type State = { value: string; ts: number; writer: string };
  const state = new Map<string, State>(["R1", "R2", "R3"].map((id) => [id, { value: "(空)", ts: -1, writer: "" }]));
  const show = (): Record<string, number | null> =>
    Object.fromEntries([...state].map(([id, s]) => [id, s.ts < 0 ? null : s.ts]));
  b.push(
    `初期状態: 3レプリカとも空。各書き込みにタイムスタンプを付け、マージでは (ts, 書き手ID) の大きい方を勝者にする`,
    { v: ["R1", "R2", "R3"] },
  );
  for (const [node, value, ts] of writes) {
    state.set(node, { value, ts, writer: node });
    b.push(
      `${node}が同期なしで "${value}"(ts=${ts}) を書く。他レプリカはまだ知らない`,
      { s: [node], v: ["R1", "R2", "R3"].filter((id) => id !== node), d: show() },
    );
  }
  const merge = (a: string, c: string): void => {
    const sa = state.get(a)!;
    const sc = state.get(c)!;
    const winner = sa.ts !== sc.ts ? (sa.ts > sc.ts ? sa : sc) : sa.writer > sc.writer ? sa : sc;
    const tie = sa.ts === sc.ts;
    state.set(a, { ...winner });
    state.set(c, { ...winner });
    b.push(
      `マージ ${a}("${sa.value}",ts=${sa.ts}) × ${c}("${sc.value}",ts=${sc.ts}): ${tie ? `ts同点なので書き手IDで決着し` : "tsの大きい方"} "${winner.value}"(ts=${winner.ts}, ${winner.writer}発) が両者に残る`,
      {
        s: [a, c],
        v: ["R1", "R2", "R3"].filter((id) => id !== a && id !== c),
        e: { [`${a.toLowerCase()}-${c.toLowerCase()}`]: "tree" },
        d: show(),
      },
    );
  };
  merge("R1", "R2");
  merge("R2", "R3");
  merge("R1", "R3");
  const final = state.get("R1")!;
  b.push(
    `結論: 全3レプリカが "${final.value}"(ts=${final.ts}) に収束。マージ順を変えても同じ勝者になるが、敗者の書き込み2件は黙って消えるのがLWWの代償`,
    { s: ["R1", "R2", "R3"], d: show() },
  );
  return b.frames;
}

// ===========================================================================
// 19. CRDT OR-Set
// ===========================================================================
const OR_SET_DS: GraphDataset = {
  directed: false,
  nodes: [
    nd("A", "レプリカA", 0.15, 0.2), nd("B", "レプリカB", 0.85, 0.2), nd("C", "レプリカC", 0.5, 0.85),
    nd("x", "要素x", 0.38, 0.45), nd("y", "要素y", 0.62, 0.45), nd("z", "要素z", 0.5, 0.62),
  ],
  edges: [
    ed("a-b", "A", "B"), ed("b-c", "B", "C"), ed("a-c", "A", "C"),
    ed("a-x", "A", "x"), ed("b-x", "B", "x"), ed("c-y", "C", "y"), ed("c-z", "C", "z"),
  ],
};

function orSetSteps(): GraphFrame[] {
  const b = new B(OR_SET_DS);
  type Replica = { added: Set<string>; removed: Set<string> };
  const replicas = new Map<string, Replica>(
    ["A", "B", "C"].map((id) => [id, { added: new Set<string>(), removed: new Set<string>() }]),
  );
  const visible = (r: Replica): string[] =>
    [...new Set([...r.added].filter((t) => !r.removed.has(t)).map((t) => t.split("@")[0]))].sort();
  const counts = (): Record<string, number | null> =>
    Object.fromEntries([...replicas].map(([id, r]) => [id, visible(r).length]));
  b.push(
    `初期状態: 3レプリカとも空集合。追加のたびに一意なタグを発行し、削除は「観測済みのタグだけ」を対象にする`,
    { v: ["A", "B", "C"], d: counts() },
  );
  const add = (rep: string, value: string, tag: string, note: string): void => {
    replicas.get(rep)!.added.add(`${value}@${tag}`);
    b.push(
      `${rep}が ${value} を追加(タグ${tag})。${note} ${rep}から見える集合は {${visible(replicas.get(rep)!).join(",")}}`,
      { s: [rep, value], v: ["A", "B", "C"].filter((id) => id !== rep), d: counts() },
    );
  };
  const remove = (rep: string, value: string, note: string): void => {
    const r = replicas.get(rep)!;
    const observed = [...r.added].filter((t) => t.startsWith(`${value}@`));
    for (const t of observed) r.removed.add(t);
    b.push(
      `${rep}が ${value} を削除: 観測済みタグ ${observed.join(",")} の${observed.length}個だけを削除済みにする。${note} ${rep}から見える集合は {${visible(r).join(",")}}`,
      { s: [rep], v: [value], d: counts() },
    );
  };
  add("A", "x", "a1", "");
  // 同期 A->B
  const ra = replicas.get("A")!;
  const rb = replicas.get("B")!;
  for (const t of ra.added) rb.added.add(t);
  for (const t of ra.removed) rb.removed.add(t);
  b.push(
    `同期 A→B: 追加済み・削除済みタグ集合の和集合を取り、Bも {${visible(rb).join(",")}} を見るようになる`,
    { s: ["A", "B"], v: ["x"], e: { "a-b": "tree" }, d: counts() },
  );
  remove("B", "x", "Bはまだ知らない並行追加には触れられない。");
  add("A", "x", "a2", "Bの削除と並行した追加で、Bはこのタグを観測していない。");
  add("C", "y", "c1", "");
  add("C", "z", "c2", "");
  remove("C", "z", "観測済みの追加なので、こちらは確実に消える。");
  // 全マージ
  const allAdded = new Set<string>();
  const allRemoved = new Set<string>();
  for (const r of replicas.values()) {
    for (const t of r.added) allAdded.add(t);
    for (const t of r.removed) allRemoved.add(t);
  }
  for (const r of replicas.values()) {
    r.added = new Set(allAdded);
    r.removed = new Set(allRemoved);
  }
  const finalSet = visible(replicas.get("A")!);
  b.push(
    `全マージ: 追加タグ${allAdded.size}個・削除タグ${allRemoved.size}個の和集合を全員が持つ。x@a2は削除対象に含まれないので x は生き残る(add-wins)`,
    { s: ["A", "B", "C"], v: finalSet, e: { "a-b": "tree", "b-c": "tree", "a-c": "tree" }, d: counts() },
  );
  b.push(
    `結論: 全3レプリカが {${finalSet.join(",")}} に収束。並行した追加は削除に勝ち、観測済みの削除(z)は確実に効く。タグが残り続けるのが代償`,
    { s: ["A", "B", "C", ...finalSet], d: counts() },
  );
  return b.frames;
}

// ===========================================================================
// 20. D* Lite
// ===========================================================================
const D_STAR_DS: GraphDataset = {
  directed: false,
  nodes: [
    nd("S", "S(開始)", 0.08, 0.65), nd("A", "A", 0.34, 0.65), nd("B", "B", 0.6, 0.65),
    nd("G", "G(目標)", 0.9, 0.65), nd("C", "C", 0.08, 0.15), nd("D", "D", 0.6, 0.15),
  ],
  edges: [
    ed("SA", "S", "A", 1), ed("AB", "A", "B", 1), ed("BG", "B", "G", 1),
    ed("SC", "S", "C", 2), ed("CD", "C", "D", 2), ed("DG", "D", "G", 3), ed("AD", "A", "D", 3),
  ],
};

function dStarLiteSteps(): GraphFrame[] {
  const { start, goal, blockedEdge, newCost } = MORE_GRAPH_1_INPUTS.dStar;
  const b = new B(D_STAR_DS);
  const ids = D_STAR_DS.nodes.map((n) => n.id);
  const cost = new Map<string, number>();
  for (const e of D_STAR_DS.edges) {
    cost.set(`${e.from}-${e.to}`, e.weight);
    cost.set(`${e.to}-${e.from}`, e.weight);
  }
  const neighbors = new Map<string, string[]>(ids.map((id) => [id, []]));
  for (const e of D_STAR_DS.edges) {
    neighbors.get(e.from)!.push(e.to);
    neighbors.get(e.to)!.push(e.from);
  }
  const pos: Record<string, [number, number]> = { S: [0, 0], A: [1, 0], B: [2, 0], G: [3, 0], C: [0, 2], D: [2, 2] };
  const h = (a: string, c: string): number =>
    Math.hypot(pos[a][0] - pos[c][0], pos[a][1] - pos[c][1]);
  const g = new Map<string, number>(ids.map((id) => [id, Infinity]));
  const rhs = new Map<string, number>(ids.map((id) => [id, Infinity]));
  rhs.set(goal, 0);
  let cur = start;
  let km = 0;
  const open = new Set<string>([goal]);
  const key = (s: string): [number, number] => {
    const m = Math.min(g.get(s)!, rhs.get(s)!);
    return [m + h(cur, s) + km, m];
  };
  const showG = (): Record<string, number | null> =>
    Object.fromEntries(ids.map((id) => [id, g.get(id)! === Infinity ? null : g.get(id)!]));
  const updateVertex = (s: string): void => {
    if (s !== goal) {
      rhs.set(s, Math.min(...neighbors.get(s)!.map((t) => cost.get(`${s}-${t}`)! + g.get(t)!)));
    }
    if (g.get(s)! !== rhs.get(s)!) open.add(s);
    else open.delete(s);
  };
  const compute = (phase: string): number => {
    let pops = 0;
    for (;;) {
      const sortedOpen = [...open].sort((x, y) => key(x)[0] - key(y)[0] || key(x)[1] - key(y)[1]);
      const top = sortedOpen[0];
      const startKey = key(cur);
      const topKey = top === undefined ? [Infinity, Infinity] : key(top);
      if (!(topKey[0] < startKey[0] || (topKey[0] === startKey[0] && topKey[1] < startKey[1]) || rhs.get(cur)! !== g.get(cur)!)) break;
      const u = top;
      open.delete(u);
      pops++;
      if (g.get(u)! > rhs.get(u)!) {
        g.set(u, rhs.get(u)!);
        for (const p of neighbors.get(u)!) updateVertex(p);
        b.push(
          `[${phase}] ${u}を取り出し g=rhs=${g.get(u)} に無矛盾化。隣接${neighbors.get(u)!.length}頂点のrhsを再計算する`,
          { s: [u], v: [...open], d: showG() },
        );
      } else {
        const old = g.get(u)!;
        g.set(u, Infinity);
        updateVertex(u);
        for (const p of neighbors.get(u)!) updateVertex(p);
        b.push(
          `[${phase}] ${u}は g=${old} < rhs=${rhs.get(u)} で過小評価。g=∞に戻して隣接へ伝播し直す`,
          { v: [u, ...open], d: showG() },
        );
      }
    }
    return pops;
  };
  const extractPath = (from: string): { path: string[]; total: number } => {
    const path = [from];
    let total = 0;
    let s = from;
    while (s !== goal) {
      let bestT = "";
      let bestV = Infinity;
      for (const t of neighbors.get(s)!) {
        const v = cost.get(`${s}-${t}`)! + g.get(t)!;
        if (v < bestV) {
          bestV = v;
          bestT = t;
        }
      }
      total += cost.get(`${s}-${bestT}`)!;
      path.push(bestT);
      s = bestT;
    }
    return { path, total };
  };
  b.push(
    `初期状態: ゴール${goal}から逆向きに探索する。rhs(${goal})=0、他は g=rhs=∞。gとrhsが食い違う頂点だけを優先度キューで管理する`,
    { v: [start, goal], d: showG() },
  );
  const pops1 = compute("初回計画");
  const first = extractPath(start);
  b.push(
    `初回計画完了(${pops1}回の取り出し): 経路 ${first.path.join("→")}、コスト${first.total}。gの小さい方向へ貪欲にたどるだけで得られる`,
    { s: first.path, e: pathEdges(D_STAR_DS, first.path, "tree"), d: showG() },
  );
  // エージェントが S->A へ移動し、A-B のコスト上昇を検知
  km += h(cur, "A");
  cur = "A";
  cost.set(`${blockedEdge[0]}-${blockedEdge[1]}`, newCost);
  cost.set(`${blockedEdge[1]}-${blockedEdge[0]}`, newCost);
  b.push(
    `エージェントが S→A へ移動(km=${fmt(km)})。センサーが辺 ${blockedEdge.join("-")} のコスト上昇 1→${newCost} を検知した。影響を受ける A と B のrhsだけを再計算する`,
    { s: ["A"], v: ["B"], e: { AB: "rejected" }, l: { AB: String(newCost) }, d: showG() },
  );
  updateVertex(blockedEdge[0]);
  updateVertex(blockedEdge[1]);
  const pops2 = compute("再計画");
  const second = extractPath(cur);
  b.push(
    `再計画完了(${pops2}回の取り出し): Aからの新経路 ${second.path.join("→")}、残りコスト${second.total}。無関係な頂点のg値は再利用された`,
    { s: second.path, e: { ...pathEdges(D_STAR_DS, second.path, "tree"), AB: "rejected" }, l: { AB: String(newCost) }, d: showG() },
  );
  b.push(
    `結論: 初回${first.total} → 障害検知後の残り${second.total}。変化した辺の周辺だけを修理するので、A*をゼロから回し直すより取り出し回数が少なく済む`,
    { s: second.path, e: { ...pathEdges(D_STAR_DS, second.path, "tree"), AB: "rejected" }, l: { AB: String(newCost) }, d: showG() },
  );
  return b.frames;
}

// ===========================================================================
// 21. Decorator
// ===========================================================================
const DECORATOR_DS: GraphDataset = {
  directed: true,
  nodes: [
    nd("Client", "Client", 0.08, 0.5),
    nd("Tax", "TaxDecorator(+10%)", 0.28, 0.5),
    nd("Whip", "Whip(+70)", 0.46, 0.5),
    nd("Syrup", "Syrup(+80)", 0.62, 0.5),
    nd("Milk", "Milk(+50)", 0.78, 0.5),
    nd("Espresso", "Espresso(300)", 0.93, 0.5),
  ],
  edges: [
    ed("client-tax", "Client", "Tax"), ed("tax-whip", "Tax", "Whip"),
    ed("whip-syrup", "Whip", "Syrup"), ed("syrup-milk", "Syrup", "Milk"),
    ed("milk-espresso", "Milk", "Espresso"),
  ],
};

function decoratorSteps(): GraphFrame[] {
  const { base, toppings, taxRate } = MORE_GRAPH_1_INPUTS.decorator;
  const b = new B(DECORATOR_DS);
  const combos = 2 ** toppings.length;
  b.push(
    `初期状態: 基本のEspressoは${base}円。トッピング${toppings.length}種の組み合わせは継承だと${combos}クラス要るが、ラップなら${toppings.length}クラスで済む`,
    { v: ["Client", "Espresso"], d: { Espresso: base } },
  );
  let total = base;
  const wrapped = ["Espresso"];
  for (const [name, price] of toppings) {
    total += price;
    wrapped.unshift(name);
    b.push(
      `${name}Decoratorで包む(+${price}円)。cost()は内側の結果に自分の分を上乗せして ${total}円 を返す。呼び出し側からは同じBeverageに見える`,
      {
        s: [...wrapped],
        v: ["Client"],
        e: { [`${name.toLowerCase()}-${wrapped[1].toLowerCase()}`]: "tree" },
        d: { [name]: total },
      },
    );
  }
  const taxed = Math.round(total * (1 + taxRate));
  b.push(
    `さらにTaxDecoratorで包む: ${total}×${fmt(1 + taxRate)}=${taxed}円。ラップの順序が意味を持つ例として、割引50円を税の前後どちらに置くかで ${fmt((total - 50) * (1 + taxRate))}円 と ${taxed - 50}円 に分かれる(差${taxed - 50 - (total - 50) * (1 + taxRate)}円)`,
    { s: ["Tax", ...wrapped], v: ["Client"], e: { "tax-whip": "tree" }, d: { Tax: taxed } },
  );
  b.push(
    `結論: 最終価格は${taxed}円(基本${base}+トッピング${toppings.reduce((a, [, p]) => a + p, 0)}、税込み)。機能追加は継承ではなく実行時のラップ構成で組み合わせられる`,
    { s: ["Client", "Tax", ...wrapped], d: { Client: taxed } },
  );
  return b.frames;
}

// ===========================================================================
// 22. デッカーのアルゴリズム
// ===========================================================================
const DEKKER_DS: GraphDataset = {
  directed: true,
  nodes: [
    nd("P0", "プロセス0", 0.12, 0.2), nd("P1", "プロセス1", 0.12, 0.8),
    nd("flag0", "flag[0]", 0.45, 0.2), nd("flag1", "flag[1]", 0.45, 0.8),
    nd("turn", "turn", 0.45, 0.5), nd("CS", "臨界区間", 0.85, 0.5),
  ],
  edges: [
    ed("p0-flag0", "P0", "flag0"), ed("p1-flag1", "P1", "flag1"),
    ed("p0-turn", "P0", "turn"), ed("p1-turn", "P1", "turn"),
    ed("p0-cs", "P0", "CS"), ed("p1-cs", "P1", "CS"),
  ],
};

function dekkerSteps(): GraphFrame[] {
  const b = new B(DEKKER_DS);
  const flag = [false, false];
  let turn = MORE_GRAPH_1_INPUTS.dekker.turnInit;
  const inCs = new Set<number>();
  let entries = 0;
  let maxConcurrent = 0;
  const show = (): Record<string, number | null> => ({
    flag0: flag[0] ? 1 : 0,
    flag1: flag[1] ? 1 : 0,
    turn,
  });
  const frame = (desc: string, active: number, edge: string, state: GraphEdgeState): void => {
    b.push(desc, {
      s: [...inCs].map((i) => `P${i}`),
      v: [`P${active}`, "flag0", "flag1", "turn"].filter((id) => !inCs.has(Number(id[1])) || id.length > 2),
      e: { [edge]: state },
      d: show(),
    });
  };
  b.push(
    `初期状態: flag=[false,false]、turn=${turn}。アトミック命令なし、共有変数の読み書きだけで相互排他を実現する`,
    { v: ["P0", "P1", "turn"], d: show() },
  );
  flag[0] = true;
  frame("P0が入りたい意思表示 flag[0]=true", 0, "p0-flag0", "checking");
  flag[1] = true;
  frame("P1も同時に flag[1]=true。両者とも意思表示した競合状態", 1, "p1-flag1", "checking");
  // P1: flag[0]=true かつ turn=0 なので譲る
  flag[1] = false;
  frame("P1は flag[0]=true かつ turn=0(相手優先)なので flag[1]=false に取り下げ、turnが回るまで待つ。これでデッドロックを避ける", 1, "p1-turn", "rejected");
  inCs.add(0);
  entries++;
  maxConcurrent = Math.max(maxConcurrent, inCs.size);
  frame(`P0は flag[1]=false を見て臨界区間に入る(入場${entries}回目、同時入場${inCs.size})`, 0, "p0-cs", "tree");
  inCs.delete(0);
  turn = 1;
  flag[0] = false;
  frame("P0が退出: turn=1 と相手へ譲り、flag[0]=false にする", 0, "p0-turn", "relaxed");
  flag[1] = true;
  frame("P1は turn=1 を見て flag[1]=true に戻す", 1, "p1-flag1", "checking");
  inCs.add(1);
  entries++;
  maxConcurrent = Math.max(maxConcurrent, inCs.size);
  frame(`P1は flag[0]=false を見て臨界区間に入る(入場${entries}回目、同時入場${inCs.size})`, 1, "p1-cs", "tree");
  inCs.delete(1);
  turn = 0;
  flag[1] = false;
  frame("P1が退出: turn=0、flag[1]=false。共有変数は初期状態に戻った", 1, "p1-turn", "relaxed");
  b.push(
    `結論: 入場は${entries}回、同時入場の最大は${maxConcurrent}で相互排他が保たれた。譲るときに一旦意思表示を取り下げる二重チェックがデッカーの特徴`,
    { v: ["P0", "P1", "flag0", "flag1", "turn", "CS"], d: show() },
  );
  return b.frames;
}

// ===========================================================================
// 23. 深さ制限探索
// ===========================================================================
const DEPTH_LIMITED_DS: GraphDataset = {
  directed: true,
  nodes: [
    nd("S", "S", 0.5, 0.06),
    nd("A", "A", 0.28, 0.28), nd("B", "B", 0.72, 0.28),
    nd("C", "C", 0.16, 0.5), nd("D", "D", 0.4, 0.5),
    nd("E", "E", 0.6, 0.5), nd("F", "F", 0.84, 0.5),
    nd("G", "G", 0.08, 0.72), nd("H", "H", 0.26, 0.72),
    nd("Goal", "Goal", 0.08, 0.94), nd("I", "I", 0.26, 0.94),
  ],
  edges: [
    ed("S-A", "S", "A"), ed("S-B", "S", "B"),
    ed("A-C", "A", "C"), ed("A-D", "A", "D"),
    ed("B-E", "B", "E"), ed("B-F", "B", "F"),
    ed("C-G", "C", "G"), ed("C-H", "C", "H"),
    ed("G-Goal", "G", "Goal"), ed("G-I", "G", "I"),
  ],
};

function depthLimitedSteps(): GraphFrame[] {
  const { goal, limits } = MORE_GRAPH_1_INPUTS.depthLimited;
  const b = new B(DEPTH_LIMITED_DS);
  const children: Record<string, string[]> = {
    S: ["A", "B"], A: ["C", "D"], B: ["E", "F"], C: ["G", "H"], G: ["Goal", "I"],
  };
  b.push(
    `初期状態: ゴールは深さ4の位置。まず深さ制限 l=${limits[0]} で探し、cutoff(打ち切り)と failure(解なし)を区別できるか見る`,
    { v: ["S", goal] },
  );
  type Result = "found" | "cutoff" | "failure";
  for (const limit of limits) {
    const visited: string[] = [];
    let foundPath: string[] = [];
    const dfs = (node: string, depth: number, path: string[]): Result => {
      visited.push(node);
      if (node === goal) {
        foundPath = [...path, node];
        b.push(
          `[l=${limit}] 深さ${depth}でゴール${goal}に到達。経路は ${foundPath.join("→")} の${foundPath.length - 1}辺`,
          { s: foundPath, e: pathEdges(DEPTH_LIMITED_DS, foundPath, "tree"), d: { [node]: depth } },
        );
        return "found";
      }
      if (depth === limit) {
        const hasChildren = (children[node] ?? []).length > 0;
        b.push(
          `[l=${limit}] ${node}(深さ${depth})は制限に到達。${hasChildren ? `子${children[node].join(",")}が残っているので cutoff(制限を広げれば続きがある)` : "子がないので failure(この枝に解はない)"}`,
          { v: [...path, node], s: visited.filter((id) => id !== node), d: { [node]: depth } },
        );
        return hasChildren ? "cutoff" : "failure";
      }
      b.push(
        `[l=${limit}] ${node}(深さ${depth})を展開し、子 ${(children[node] ?? []).join(",") || "なし"} を順に調べる`,
        { v: [...path, node], s: visited.filter((id) => id !== node && !path.includes(id)), d: { [node]: depth } },
      );
      let sawCutoff = false;
      for (const child of children[node] ?? []) {
        const r = dfs(child, depth + 1, [...path, node]);
        if (r === "found") return "found";
        if (r === "cutoff") sawCutoff = true;
      }
      return sawCutoff ? "cutoff" : "failure";
    };
    const result = dfs("S", 0, []);
    b.push(
      `[l=${limit}] 結果は ${result}、訪問${visited.length}頂点。${result === "cutoff" ? "解がないのではなく制限が足りないので、lを増やして再探索する価値がある" : result === "found" ? `経路 ${foundPath.join("→")} が得られた` : "この深さ以下に解はない"}`,
      {
        s: result === "found" ? foundPath : [],
        v: visited,
        e: result === "found" ? pathEdges(DEPTH_LIMITED_DS, foundPath, "tree") : {},
      },
    );
  }
  b.push(
    `結論: l=${limits[0]} では cutoff、l=${limits[1]} で S→A→C→G→Goal(4辺)を発見。制限を1ずつ増やす反復深化(IDDFS)の構成要素になる`,
    { s: ["S", "A", "C", "G", "Goal"], e: pathEdges(DEPTH_LIMITED_DS, ["S", "A", "C", "G", "Goal"], "tree") },
  );
  return b.frames;
}

// ===========================================================================
// 24. Ricart-Agrawala分散相互排他
// ===========================================================================
const RICART_DS: GraphDataset = {
  directed: true,
  nodes: [
    nd("P0", "P0", 0.18, 0.2), nd("P1", "P1", 0.82, 0.2),
    nd("P2", "P2", 0.18, 0.8), nd("P3", "P3", 0.82, 0.8),
    nd("CS", "臨界区間", 0.5, 0.5),
  ],
  edges: [
    ed("p0-p1", "P0", "P1"), ed("p0-p2", "P0", "P2"), ed("p0-p3", "P0", "P3"),
    ed("p2-p0", "P2", "P0"), ed("p2-p1", "P2", "P1"), ed("p2-p3", "P2", "P3"),
    ed("p0-cs", "P0", "CS"), ed("p2-cs", "P2", "CS"),
  ],
};

function ricartSteps(): GraphFrame[] {
  const { requests, processes } = MORE_GRAPH_1_INPUTS.ricart;
  const n = processes.length;
  const b = new B(RICART_DS);
  let messages = 0;
  const sortedReq = [...requests].sort((a, c) => a[1] - c[1] || a[0].localeCompare(c[0]));
  b.push(
    `初期状態: ${n}プロセス、共有メモリなし。${requests.map(([p, ts]) => `${p}(ts=${ts})`).join(" と ")} が同時に臨界区間を要求する`,
    { v: processes, d: Object.fromEntries(requests.map(([p, ts]) => [p, ts])) },
  );
  for (const [p, ts] of requests) {
    messages += n - 1;
    b.push(
      `${p}が REQUEST(ts=${ts}) を他${n - 1}プロセスへブロードキャスト(累計${messages}通)。全員からREPLYがそろうまで待つ`,
      {
        s: [p],
        v: processes.filter((q) => q !== p),
        e: Object.fromEntries(processes.filter((q) => q !== p).map((q) => [`${p.toLowerCase()}-${q.toLowerCase()}`, "checking" as GraphEdgeState])),
        d: Object.fromEntries(requests.map(([q, t]) => [q, t])),
      },
    );
  }
  const [first, second] = sortedReq;
  const idle = processes.filter((p) => !requests.some(([q]) => q === p));
  messages += idle.length * requests.length;
  b.push(
    `待機中の ${idle.join(",")} は両要求に即REPLYする(${idle.length * requests.length}通、累計${messages}通)`,
    { v: processes, d: Object.fromEntries(requests.map(([p, ts]) => [p, ts])) },
  );
  messages += 1;
  b.push(
    `${second[0]}(ts=${second[1]})は ${first[0]}(ts=${first[1]}) の方が優先順位が高いと判断し、即REPLYする(累計${messages}通)。逆に ${first[0]} は ${second[0]} へのREPLYを保留する`,
    {
      s: [first[0]],
      v: [second[0]],
      e: { [`${second[0].toLowerCase()}-${first[0].toLowerCase()}`]: "relaxed" },
      d: Object.fromEntries(requests.map(([p, ts]) => [p, ts])),
    },
  );
  b.push(
    `${first[0]}はREPLY ${n - 1}通がそろい臨界区間に入る(同時入場1)。${second[0]}は保留された1通を待つ`,
    { s: [first[0], "CS"], v: [second[0]], e: { [`${first[0].toLowerCase()}-cs`]: "tree" } },
  );
  messages += 1;
  b.push(
    `${first[0]}が退出し、保留していたREPLYを ${second[0]} へ送る(累計${messages}通)`,
    { v: [first[0], second[0]], e: { [`${first[0].toLowerCase()}-${second[0].toLowerCase()}`]: "relaxed" } },
  );
  b.push(
    `${second[0]}もREPLY ${n - 1}通がそろって臨界区間に入る。入場順はタイムスタンプ順 ${first[0]} → ${second[0]}`,
    { s: [second[0], "CS"], v: [first[0]], e: { [`${second[0].toLowerCase()}-cs`]: "tree" } },
  );
  b.push(
    `結論: 2回の入場でメッセージは計${messages}通 = 2入場 × 2(${n}-1)。中央調停者なしで相互排他と公平性が得られるが、1台落ちるとREPLYがそろわず止まる`,
    { s: [first[0], second[0]], v: [...idle, "CS"] },
  );
  return b.frames;
}

// ===========================================================================
// レジストリ
// ===========================================================================
export const MORE_GRAPH_1_VISUALIZERS: Record<string, () => GraphFrame[]> = {
  "abstract-factory-pattern": abstractFactorySteps,
  "adapter-pattern": adapterSteps,
  "alt-algorithm": altSteps,
  "ara-star": araStarSteps,
  "barrier-synchronization": barrierSteps,
  "beam-search": beamSearchSteps,
  "betweenness-centrality": betweennessSteps,
  "bootstrap-phylogeny": bootstrapSteps,
  "bridge-pattern": bridgeSteps,
  "builder-pattern": builderSteps,
  "bulk-synchronous-parallel": bspSteps,
  "chase-lev-deque": chaseLevSteps,
  "chord-dht": chordSteps,
  "clh-lock": clhSteps,
  "closeness-centrality": closenessSteps,
  "composite-pattern": compositeSteps,
  "contraction-hierarchies": contractionSteps,
  "crdt-lww-register": lwwSteps,
  "crdt-or-set": orSetSteps,
  "d-star-lite": dStarLiteSteps,
  "decorator-pattern": decoratorSteps,
  "dekkers-algorithm": dekkerSteps,
  "depth-limited-search": depthLimitedSteps,
  "distributed-mutex-ricart-agrawala": ricartSteps,
};

export const MORE_GRAPH_1_DATASETS: Record<string, GraphDataset> = {
  "abstract-factory-pattern": ABSTRACT_FACTORY_DS,
  "adapter-pattern": ADAPTER_DS,
  "alt-algorithm": ALT_DS,
  "ara-star": ARA_DS,
  "barrier-synchronization": BARRIER_DS,
  "beam-search": BEAM_DS,
  "betweenness-centrality": BETWEENNESS_DS,
  "bootstrap-phylogeny": BOOTSTRAP_DS,
  "bridge-pattern": BRIDGE_DS,
  "builder-pattern": BUILDER_DS,
  "bulk-synchronous-parallel": BSP_DS,
  "chase-lev-deque": CHASE_LEV_DS,
  "chord-dht": CHORD_DS,
  "clh-lock": CLH_DS,
  "closeness-centrality": CLOSENESS_DS,
  "composite-pattern": COMPOSITE_DS,
  "contraction-hierarchies": CONTRACTION_DS,
  "crdt-lww-register": LWW_DS,
  "crdt-or-set": OR_SET_DS,
  "d-star-lite": D_STAR_DS,
  "decorator-pattern": DECORATOR_DS,
  "dekkers-algorithm": DEKKER_DS,
  "depth-limited-search": DEPTH_LIMITED_DS,
  "distributed-mutex-ricart-agrawala": RICART_DS,
};
