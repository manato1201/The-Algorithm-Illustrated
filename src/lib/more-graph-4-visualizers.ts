import type {
  GraphDataset,
  GraphEdge,
  GraphEdgeState,
  GraphFrame,
  GraphNode,
  GraphNodeState,
} from "./graph-visualizers.ts";

/**
 * graph-4 バッチ(23件): 並行処理・分散・ランキング・探索・デザインパターン。
 * すべて小さい固定入力で実計算をシミュレートする(乱数は固定シード/決定的ハッシュのみ)。
 * 入力定数は MORE_GRAPH_4_INPUTS に集約し、verify 側が独立照合に使えるようにする。
 */

export const MORE_GRAPH_4_INPUTS = {
  rcu: { oldValue: 10, newValue: 11, readers: ["R1", "R2"] },
  reentrant: { nestedDepth: 3 },
  rendezvous: {
    keys: ["K1", "K2", "K3", "K4"],
    servers: ["S1", "S2", "S3", "S4"],
    addedServer: "S5",
    seed: 0x9e3779b9,
  },
  saga: { price: 100, initialStock: 10, balance: 80 },
  salsa: {
    hubs: ["H1", "H2", "H3"],
    authorities: ["A1", "A2", "A3"],
    edges: [
      ["H1", "A1"], ["H1", "A2"], ["H2", "A1"], ["H2", "A3"],
      ["H3", "A1"], ["H3", "A2"], ["H3", "A3"],
    ] as [string, string][],
    iterations: 6,
  },
  scatter: { data: [3, 1, 4, 1, 5, 9, 2, 6], workers: 4 },
  seqlock: { initial: [10, 20] as [number, number], updated: [11, 22] as [number, number] },
  simrank: {
    nodes: ["A", "B", "C", "D", "E", "F"],
    edges: [["D", "A"], ["D", "B"], ["E", "A"], ["F", "C"], ["A", "D"], ["B", "E"], ["C", "F"], ["E", "D"], ["F", "E"]] as [string, string][],
    decay: 0.8,
    iterations: 8,
  },
  singleton: { clients: ["C1", "C2", "C3"] },
  skiplist: {
    keys: [3, 7, 12, 19, 25, 31],
    levels: { "3": 0, "7": 1, "12": 2, "19": 1, "25": 0, "31": 1 } as Record<string, number>,
    insertKey: 16,
    insertLevel: 1,
    deleteKey: 19,
    seed: 42,
  },
  stm: { x: 100, y: 50, transfer: 30, concurrentWithdraw: 10 },
  sss: {
    // MAXルート → MIN子A/B/C → 葉。minimax値は max(min(3,5),min(2,9),min(6,4))=4
    leaves: { A: [3, 5], B: [2, 9], C: [6, 4] } as Record<string, [number, number]>,
  },
  strategy: { data: [5, 2, 9, 1, 7] },
  swim: { nodes: ["N1", "N2", "N3", "N4", "N5", "N6"], failed: "N6", indirectK: 2, seed: 7 },
  template: {
    csv: [10, 20, 30],
    json: [5, 15],
    steps: ["load", "parse", "validate", "save"],
  },
  theta: {
    points: {
      S: [0, 1], A: [1, 2], B: [1, 0], C: [2, 2],
      D: [2, 0], E: [3, 2], F: [3, 0], G: [4, 1],
    } as Record<string, [number, number]>,
    obstacle: { x1: 1.8, y1: 0.8, x2: 2.2, y2: 1.2 },
    neighborRadius: 1.5,
    start: "S",
    goal: "G",
  },
  threePhase: { participants: ["P1", "P2", "P3"] },
  ticket: { threads: ["T1", "T2", "T3", "T4"] },
  topicPagerank: {
    nodes: ["A", "B", "C", "D", "E"],
    edges: [["A", "B"], ["B", "C"], ["C", "A"], ["C", "D"], ["D", "E"], ["E", "D"], ["B", "D"]] as [string, string][],
    damping: 0.85,
    iterations: 12,
    topicSeeds: { sports: ["A"], science: ["D"] } as Record<string, string[]>,
    queryWeights: { sports: 0.7, science: 0.3 } as Record<string, number>,
  },
  trustrank: {
    nodes: ["A", "B", "C", "D", "S1", "S2"],
    edges: [
      ["A", "B"], ["A", "C"], ["B", "C"], ["C", "D"], ["D", "C"],
      ["S1", "S2"], ["S2", "S1"], ["S1", "D"],
    ] as [string, string][],
    seeds: ["A", "B"],
    damping: 0.85,
    iterations: 15,
    spamThreshold: 0.05,
  },
  viewstamped: { replicas: ["R0", "R1", "R2", "R3", "R4"], ops: ["x=1", "y=2"] },
  weightedAStar: {
    nodes: ["S", "A", "B", "C", "G"],
    edges: [
      ["S", "A", 1], ["A", "G", 10], ["S", "B", 4], ["B", "G", 4],
      ["S", "C", 2], ["C", "B", 5], ["C", "G", 9],
    ] as [string, string, number][],
    heuristic: { S: 7, A: 3, B: 4, C: 6, G: 0 } as Record<string, number>,
    weight: 2,
    start: "S",
    goal: "G",
  },
  zab: { servers: ["L", "F1", "F2", "F3", "F4"] },
};

type Pair = [string, string];

function node(id: string, x: number, y: number, label = id): GraphNode {
  return { id, label, x, y };
}
function circle(ids: string[], labels?: Record<string, string>): GraphNode[] {
  return ids.map((id, i) => {
    const a = (i / ids.length) * Math.PI * 2 - Math.PI / 2;
    return node(id, 0.5 + 0.4 * Math.cos(a), 0.5 + 0.42 * Math.sin(a), labels?.[id] ?? id);
  });
}
function row(ids: string[], y: number, labels?: Record<string, string>): GraphNode[] {
  return ids.map((id, i) =>
    node(id, ids.length === 1 ? 0.5 : 0.08 + (0.84 * i) / (ids.length - 1), y, labels?.[id] ?? id),
  );
}
function edges(list: ([string, string] | [string, string, number])[]): GraphEdge[] {
  return list.map(([from, to, w]) => ({ id: `${from}->${to}`, from, to, weight: w ?? 1 }));
}
function ds(nodes: GraphNode[], list: ([string, string] | [string, string, number])[], directed = true): GraphDataset {
  return { nodes, edges: edges(list), directed };
}

const IN = MORE_GRAPH_4_INPUTS;

function thetaDataset(): GraphDataset {
  const pts = IN.theta.points;
  const ids = Object.keys(pts);
  const nodes = ids.map((id) => node(id, 0.08 + (pts[id][0] / 4) * 0.84, 0.88 - (pts[id][1] / 2) * 0.76));
  // 近傍辺(格子状の移動)+Theta*の付け替えで生じうる直線区間だけを描く
  const pairs: [string, string][] = [
    ["S", "A"], ["S", "B"], ["A", "C"], ["B", "D"], ["C", "E"], ["D", "F"], ["E", "G"], ["F", "G"],
    ["S", "C"], ["S", "D"], ["S", "E"], ["S", "F"], ["S", "G"], ["A", "E"], ["B", "F"], ["C", "G"], ["D", "G"],
  ];
  const list: [string, string, number][] = pairs.map(([a, b2]) => [
    a, b2, Math.round(Math.hypot(pts[a][0] - pts[b2][0], pts[a][1] - pts[b2][1]) * 100) / 100,
  ]);
  return ds(nodes, list, false);
}

const DATASETS: Record<string, GraphDataset> = {
  "read-copy-update": ds(
    [node("W", 0.12, 0.2, "書込W"), node("R1", 0.12, 0.55, "読取R1"), node("R2", 0.12, 0.88, "読取R2"),
     node("PTR", 0.5, 0.5, "ptr"), node("V1", 0.86, 0.28, "旧版v1"), node("V2", 0.86, 0.72, "新版v2")],
    [["W", "V2"], ["W", "PTR"], ["PTR", "V1"], ["PTR", "V2"], ["R1", "V1"], ["R2", "V1"], ["R1", "V2"], ["R2", "V2"]],
  ),
  "reentrant-lock": ds(
    [node("T1", 0.15, 0.3), node("T2", 0.15, 0.75), node("LOCK", 0.55, 0.5, "ロック"), node("RES", 0.88, 0.5, "資源")],
    [["T1", "LOCK"], ["T2", "LOCK"], ["LOCK", "RES"]],
  ),
  "rendezvous-hashing": ds(
    [...row(IN.rendezvous.keys, 0.15), ...row([...IN.rendezvous.servers, IN.rendezvous.addedServer], 0.85)],
    IN.rendezvous.keys.flatMap((k) =>
      [...IN.rendezvous.servers, IN.rendezvous.addedServer].map((s): Pair => [k, s])),
  ),
  "saga-pattern-distributed-transactions": ds(
    [node("ORC", 0.5, 0.12, "調整役"), ...row(["ORDER", "STOCK", "PAY", "SHIP"], 0.78,
      { ORDER: "注文", STOCK: "在庫", PAY: "決済", SHIP: "配送" })],
    [["ORC", "ORDER"], ["ORC", "STOCK"], ["ORC", "PAY"], ["ORC", "SHIP"],
     ["ORDER", "ORC"], ["STOCK", "ORC"], ["PAY", "ORC"]],
  ),
  "salsa-algorithm": ds(
    [...row(IN.salsa.hubs, 0.18), ...row(IN.salsa.authorities, 0.82)],
    IN.salsa.edges,
  ),
  "scatter-gather-pattern": ds(
    [node("COORD", 0.5, 0.12, "調整役"), ...row(["W1", "W2", "W3", "W4"], 0.8)],
    [["COORD", "W1"], ["COORD", "W2"], ["COORD", "W3"], ["COORD", "W4"],
     ["W1", "COORD"], ["W2", "COORD"], ["W3", "COORD"], ["W4", "COORD"]],
  ),
  "seqlock": ds(
    [node("W", 0.14, 0.28, "書込W"), node("R", 0.14, 0.75, "読取R"),
     node("SEQ", 0.52, 0.28, "seq"), node("DATA", 0.52, 0.75, "データ(x,y)"), node("OUT", 0.88, 0.5, "採用値")],
    [["W", "SEQ"], ["W", "DATA"], ["R", "SEQ"], ["R", "DATA"], ["R", "OUT"]],
  ),
  simrank: ds(circle(IN.simrank.nodes), IN.simrank.edges),
  "singleton-pattern": ds(
    [...row(IN.singleton.clients, 0.16), node("SINGLE", 0.5, 0.55, "getInstance()"), node("INST", 0.5, 0.88, "唯一の実体#1")],
    [["C1", "SINGLE"], ["C2", "SINGLE"], ["C3", "SINGLE"], ["SINGLE", "INST"]],
  ),
  "skip-list-lock-free": ds(
    row(["HEAD", "3", "7", "12", "16", "19", "25", "31"], 0.55, { HEAD: "頭" }),
    [["HEAD", "3"], ["3", "7"], ["7", "12"], ["12", "16"], ["16", "19"], ["19", "25"], ["25", "31"],
     ["HEAD", "7"], ["7", "19"], ["19", "31"], ["HEAD", "12"], ["12", "25"]],
  ),
  "software-transactional-memory": ds(
    [node("T1", 0.14, 0.28), node("T2", 0.14, 0.75), node("X", 0.55, 0.28, "X(口座)"),
     node("Y", 0.55, 0.75, "Y(口座)"), node("LOG", 0.88, 0.5, "版番号")],
    [["T1", "X"], ["T1", "Y"], ["T2", "X"], ["X", "LOG"], ["Y", "LOG"]],
  ),
  "sss-star": ds(
    [node("ROOT", 0.5, 0.1, "MAX根"), ...row(["A", "B", "C"], 0.45, { A: "MIN A", B: "MIN B", C: "MIN C" }),
     node("A1", 0.1, 0.86, "3"), node("A2", 0.26, 0.86, "5"), node("B1", 0.42, 0.86, "2"),
     node("B2", 0.58, 0.86, "9"), node("C1", 0.74, 0.86, "6"), node("C2", 0.9, 0.86, "4")],
    [["ROOT", "A"], ["ROOT", "B"], ["ROOT", "C"],
     ["A", "A1"], ["A", "A2"], ["B", "B1"], ["B", "B2"], ["C", "C1"], ["C", "C2"]],
  ),
  "strategy-pattern": ds(
    [node("CTX", 0.14, 0.5, "Context"), node("BUBBLE", 0.55, 0.18, "Bubble"),
     node("QUICK", 0.55, 0.5, "Quick"), node("MERGE", 0.55, 0.82, "Merge"), node("OUT", 0.9, 0.5, "整列結果")],
    [["CTX", "BUBBLE"], ["CTX", "QUICK"], ["CTX", "MERGE"],
     ["BUBBLE", "OUT"], ["QUICK", "OUT"], ["MERGE", "OUT"]],
  ),
  "swim-protocol": ds(
    circle(IN.swim.nodes),
    [["N1", "N2"], ["N1", "N6"], ["N1", "N3"], ["N3", "N6"], ["N2", "N6"],
     ["N1", "N4"], ["N2", "N5"], ["N4", "N5"], ["N3", "N4"], ["N5", "N6"]],
  ),
  "template-method-pattern": ds(
    [node("RUN", 0.1, 0.5, "run()骨格"), node("LOAD", 0.32, 0.5, "load"),
     node("PARSE", 0.52, 0.5, "parse*"), node("VALID", 0.72, 0.5, "validate"),
     node("SAVE", 0.92, 0.5, "save"), node("CSV", 0.42, 0.14, "CSV実装"), node("JSON", 0.42, 0.88, "JSON実装")],
    [["RUN", "LOAD"], ["LOAD", "PARSE"], ["PARSE", "VALID"], ["VALID", "SAVE"],
     ["CSV", "PARSE"], ["JSON", "PARSE"]],
  ),
  "theta-star": thetaDataset(),
  "three-phase-commit": ds(
    [node("COORD", 0.5, 0.14, "調整役"), ...row(IN.threePhase.participants, 0.8)],
    [["COORD", "P1"], ["COORD", "P2"], ["COORD", "P3"],
     ["P1", "COORD"], ["P2", "COORD"], ["P3", "COORD"]],
  ),
  "ticket-lock": ds(
    [...row(IN.ticket.threads, 0.18), node("LOCK", 0.5, 0.58, "発券/対応中"), node("RES", 0.5, 0.9, "資源")],
    [["T1", "LOCK"], ["T2", "LOCK"], ["T3", "LOCK"], ["T4", "LOCK"], ["LOCK", "RES"]],
  ),
  "topic-sensitive-pagerank": ds(circle(IN.topicPagerank.nodes), IN.topicPagerank.edges),
  trustrank: ds(circle(IN.trustrank.nodes, { S1: "S1(スパム)", S2: "S2(スパム)" }), IN.trustrank.edges),
  "viewstamped-replication": ds(
    circle(IN.viewstamped.replicas),
    [["R0", "R1"], ["R0", "R2"], ["R0", "R3"], ["R0", "R4"],
     ["R1", "R0"], ["R1", "R2"], ["R1", "R3"], ["R1", "R4"]],
  ),
  "weighted-a-star": ds(
    [node("S", 0.08, 0.5), node("A", 0.38, 0.16), node("C", 0.38, 0.84),
     node("B", 0.66, 0.5), node("G", 0.93, 0.5)],
    IN.weightedAStar.edges,
  ),
  "zab-protocol": ds(
    [node("L", 0.5, 0.12, "L(旧主)"), ...row(["F1", "F2", "F3", "F4"], 0.8)],
    [["L", "F1"], ["L", "F2"], ["L", "F3"], ["L", "F4"],
     ["F1", "F2"], ["F1", "F3"], ["F1", "F4"], ["F2", "F1"], ["F3", "F1"]],
  ),
};

type PushOpts = {
  v?: string[]; // visited(進行中)
  s?: string[]; // settled(確定)
  c?: Pair[]; // checking
  t?: Pair[]; // tree(採用)
  r?: Pair[]; // rejected
  d?: Record<string, number | null>;
  l?: Record<string, string>;
};

class B {
  frames: GraphFrame[] = [];
  edgeId = new Map<string, string>();
  data: GraphDataset;
  constructor(data: GraphDataset) {
    this.data = data;
    for (const e of data.edges) {
      this.edgeId.set(`${e.from}>${e.to}`, e.id);
      if (!this.edgeId.has(`${e.to}>${e.from}`)) this.edgeId.set(`${e.to}>${e.from}`, e.id);
    }
  }
  push(description: string, o: PushOpts = {}): void {
    const nodeStates: Record<string, GraphNodeState> = {};
    for (const n of this.data.nodes) nodeStates[n.id] = "idle";
    for (const id of o.v ?? []) nodeStates[id] = "visited";
    for (const id of o.s ?? []) nodeStates[id] = "settled";
    const edgeStates: Record<string, GraphEdgeState> = {};
    for (const e of this.data.edges) edgeStates[e.id] = "idle";
    const mark = (pairs: Pair[] | undefined, st: GraphEdgeState) => {
      for (const [a, b] of pairs ?? []) {
        const id = this.edgeId.get(`${a}>${b}`);
        if (id) edgeStates[id] = st;
      }
    };
    mark(o.r, "rejected");
    mark(o.c, "checking");
    mark(o.t, "tree");
    const distances: Record<string, number | null> = {};
    for (const n of this.data.nodes) distances[n.id] = o.d?.[n.id] ?? null;
    this.frames.push({
      nodeStates, edgeStates, distances,
      ...(o.l ? { edgeLabels: o.l } : {}),
      description,
    });
  }
}

const f2 = (x: number) => x.toFixed(2);
const f3 = (x: number) => x.toFixed(3);
const round3 = (x: number) => Math.round(x * 1000) / 1000;

// ===========================================================================
// RCU
// ===========================================================================
function rcuSteps(): GraphFrame[] {
  const b = new B(DATASETS["read-copy-update"]);
  const { oldValue, newValue } = IN.rcu;
  let ptr = "V1";
  const active = new Set<string>();
  b.push(`初期状態: ptr→旧版v1(値=${oldValue})。読取側はロックを取らずptrを1回読むだけ(同期コスト0)`,
    { s: ["PTR", "V1"], t: [["PTR", "V1"]], d: { V1: oldValue } });
  for (const r of IN.rcu.readers) {
    active.add(r);
    b.push(`${r}が読取区間に入り、ptr経由でv1の値${oldValue}を読み始めた(区間内=${active.size}人)`,
      { v: [...active], s: ["PTR", "V1"], c: [[r, "V1"]], t: [["PTR", "V1"]], d: { V1: oldValue } });
  }
  const copy = oldValue + (newValue - oldValue);
  b.push(`書込Wは旧版を直接書き換えず、コピーv2を作って値${oldValue}→${copy}に変更する(読取中の2人は影響なし)`,
    { v: [...active, "W"], s: ["PTR", "V1"], c: [["W", "V2"]], t: [["PTR", "V1"]], d: { V1: oldValue, V2: copy } });
  ptr = "V2";
  b.push(`ptrをアトミックにv1→${ptr}へ差し替え。この瞬間以降に始まる読取は全て値${newValue}を見るが、区間内の2人は旧版${oldValue}を読み続けてよい`,
    { v: [...active], s: ["PTR", "V2"], t: [["PTR", "V2"]], r: [["PTR", "V1"]], d: { V1: oldValue, V2: newValue } });
  active.delete("R2");
  b.push(`R2が読取区間を抜けた(残り=${active.size}人: R1)。まだR1が旧版を参照しうるので解放できない=グレースピリオド継続`,
    { v: [...active], s: ["PTR", "V2", "R2"], t: [["PTR", "V2"]], d: { V1: oldValue, V2: newValue } });
  active.delete("R1");
  b.push(`R1も区間を抜け、差し替え前に始まった読取が0人になった。グレースピリオド終了を確認`,
    { s: ["PTR", "V2", "R1", "R2"], t: [["PTR", "V2"]], d: { V1: oldValue, V2: newValue } });
  b.push(`結論: 旧版v1(値${oldValue})を安全に解放。読取2人は一度も待たされず、公開後は値${newValue}だけが見える`,
    { s: ["PTR", "V2", "R1", "R2", "W"], t: [["PTR", "V2"], ["R1", "V2"], ["R2", "V2"]], d: { V2: newValue } });
  return b.frames;
}

// ===========================================================================
// 再入可能ロック
// ===========================================================================
function reentrantSteps(): GraphFrame[] {
  const b = new B(DATASETS["reentrant-lock"]);
  let owner: string | null = null;
  let hold = 0;
  const depth = IN.reentrant.nestedDepth;
  b.push(`初期状態: owner=なし、hold_count=0。再帰呼び出しで同じスレッドが重ねて取得する場面を追う`,
    { d: { LOCK: 0 } });
  for (let i = 1; i <= depth; i++) {
    if (owner === null) { owner = "T1"; hold = 1; }
    else if (owner === "T1") hold++;
    b.push(i === 1
      ? `T1が取得: owner=T1、hold_count=${hold}`
      : `T1が再帰の内側で再取得: ownerが自分自身なので待たずにhold_count=${hold}へ増やすだけ(通常のmutexなら自己デッドロック)`,
      { v: ["T1"], s: ["LOCK"], c: [["T1", "LOCK"]], d: { LOCK: hold } });
  }
  b.push(`T2が取得を試みるがowner=T1(hold_count=${hold})なので待機。T1の再取得${depth}回はT2を${depth}回分待たせるわけではない`,
    { v: ["T1", "T2"], s: ["LOCK"], r: [["T2", "LOCK"]], t: [["T1", "LOCK"]], d: { LOCK: hold } });
  while (hold > 0) {
    hold--;
    if (hold === 0) owner = null;
    b.push(hold > 0
      ? `T1が解放: hold_count=${hold}。まだ0でないのでowner=T1のまま、T2は待機継続`
      : `T1が最後の解放: hold_count=0でowner=なしに戻し、待機中のT2へ通知`,
      { v: hold > 0 ? ["T1", "T2"] : ["T2"], s: hold > 0 ? ["LOCK"] : ["T1"],
        c: [["T1", "LOCK"]], d: { LOCK: hold } });
  }
  owner = "T2"; hold = 1;
  b.push(`結論: T2が取得(owner=${owner}、hold_count=${hold})。取得${depth}回と解放${depth}回が対になって初めて所有権が移る`,
    { v: ["T2"], s: ["LOCK", "RES"], t: [["T2", "LOCK"], ["LOCK", "RES"]], d: { LOCK: hold } });
  return b.frames;
}

// ===========================================================================
// Rendezvousハッシュ
// ===========================================================================
/** 決定的ハッシュ(FNV-1a系の混合)。verify側は同じ仕様を独立に再実装して照合する。 */
function rendezvousScore(key: string, server: string): number {
  let h = IN.rendezvous.seed >>> 0;
  const s = `${key}#${server}`;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
    h ^= h >>> 13;
  }
  return h % 1000;
}
function rendezvousSteps(): GraphFrame[] {
  const b = new B(DATASETS["rendezvous-hashing"]);
  const { keys, servers, addedServer } = IN.rendezvous;
  const assign = (pool: string[]) => {
    const m = new Map<string, string>();
    for (const k of keys) {
      let best = pool[0];
      for (const s of pool) if (rendezvousScore(k, s) > rendezvousScore(k, best)) best = s;
      m.set(k, best);
    }
    return m;
  };
  const before = assign(servers);
  b.push(`初期状態: キー${keys.length}個×ノード${servers.length}台。各ペアのhash(キー,ノード)を計算し最大のノードを担当にする`,
    { v: keys });
  for (const k of keys) {
    const scores = servers.map((s) => `${s}=${rendezvousScore(k, s)}`).join(", ");
    b.push(`${k}: 重み ${scores} → 最大の${before.get(k)}(${rendezvousScore(k, before.get(k)!)})が担当`,
      { v: [k], s: [before.get(k)!],
        c: servers.filter((s) => s !== before.get(k)).map((s): Pair => [k, s]),
        t: [[k, before.get(k)!]],
        d: Object.fromEntries(servers.map((s) => [s, rendezvousScore(k, s)])) });
  }
  const after = assign([...servers, addedServer]);
  const moved = keys.filter((k) => before.get(k) !== after.get(k));
  b.push(`ノード${addedServer}を追加。各キーで${addedServer}の重みだけを新規計算し、既存の最大を超えたキーだけが移る`,
    { v: [addedServer], c: keys.map((k): Pair => [k, addedServer]),
      d: Object.fromEntries(keys.map((k) => [k, rendezvousScore(k, addedServer)])) });
  for (const k of keys) {
    const isMoved = before.get(k) !== after.get(k);
    b.push(isMoved
      ? `${k}: ${addedServer}の重み${rendezvousScore(k, addedServer)}が旧最大${rendezvousScore(k, before.get(k)!)}(${before.get(k)})を超えたので${addedServer}へ移動`
      : `${k}: ${addedServer}の重み${rendezvousScore(k, addedServer)}は旧最大${rendezvousScore(k, before.get(k)!)}(${before.get(k)})以下なので担当は不変`,
      { v: [k], s: [after.get(k)!], t: [[k, after.get(k)!]],
        r: isMoved ? [[k, before.get(k)!]] : [[k, addedServer]] });
  }
  b.push(`結論: 追加で移動したのは${moved.length}/${keys.length}キー(${moved.join(", ") || "なし"})だけ。担当は ${keys.map((k) => `${k}→${after.get(k)}`).join(", ")}`,
    { s: [...keys, ...servers, addedServer],
      t: keys.map((k): Pair => [k, after.get(k)!]) });
  return b.frames;
}

// ===========================================================================
// Saga
// ===========================================================================
function sagaSteps(): GraphFrame[] {
  const b = new B(DATASETS["saga-pattern-distributed-transactions"]);
  const { price, initialStock, balance } = IN.saga;
  let stock = initialStock;
  const bal = balance;
  let order = "なし";
  const done: string[] = [];
  b.push(`初期状態: 在庫=${stock}、残高=${bal}円、注文=${order}。価格${price}円の注文をT1注文→T2在庫→T3決済→T4配送の順に、各々即コミットで進める`,
    { v: ["ORC"], d: { STOCK: stock, PAY: bal } });
  order = "確定(仮)"; done.push("ORDER");
  b.push(`T1 注文を作成し即コミット(注文=${order})。ロックは保持しないので他処理は止まらない`,
    { v: ["ORC"], s: ["ORDER"], t: [["ORC", "ORDER"]], d: { STOCK: stock, PAY: bal } });
  stock -= 1; done.push("STOCK");
  b.push(`T2 在庫を1つ引当て即コミット: 在庫${initialStock}→${stock}`,
    { v: ["ORC"], s: done, t: [["ORC", "STOCK"]], d: { STOCK: stock, PAY: bal } });
  const canPay = bal >= price;
  b.push(`T3 決済を試行: 残高${bal}円 < 価格${price}円 で${canPay ? "成功" : "失敗"}。ここでSagaは前進を止め、補償に切り替える`,
    { v: ["ORC", "PAY"], s: done, r: [["ORC", "PAY"]], d: { STOCK: stock, PAY: bal } });
  for (const step of [...done].reverse()) {
    if (step === "STOCK") {
      stock += 1;
      b.push(`補償C2: 在庫の引当てを打ち消す(在庫${stock - 1}→${stock})。失敗したT3より前の分を逆順に補償する`,
        { v: ["ORC"], s: ["ORDER"], c: [["STOCK", "ORC"]], d: { STOCK: stock, PAY: bal } });
    } else {
      order = "取消済";
      b.push(`補償C1: 注文を取り消す(注文=${order})`,
        { v: ["ORC"], c: [["ORDER", "ORC"]], d: { STOCK: stock, PAY: bal } });
    }
  }
  b.push(`結論: 在庫=${stock}(初期${initialStock}に復帰)、残高=${bal}円(不変)、注文=${order}、配送は未実行。長時間ロックなしに結果整合性へ戻した`,
    { s: ["ORC", "ORDER", "STOCK", "PAY"], r: [["ORC", "SHIP"]], d: { STOCK: stock, PAY: bal } });
  return b.frames;
}

// ===========================================================================
// SALSA
// ===========================================================================
function salsaSteps(): GraphFrame[] {
  const b = new B(DATASETS["salsa-algorithm"]);
  const { hubs, authorities, edges: es, iterations } = IN.salsa;
  const indeg = new Map(authorities.map((a) => [a, es.filter(([, t]) => t === a).length]));
  const outdeg = new Map(hubs.map((h) => [h, es.filter(([f]) => f === h).length]));
  const total = es.length;
  let auth = new Map(authorities.map((a) => [a, 1 / authorities.length]));
  const dist = () => Object.fromEntries([...auth].map(([k, v]) => [k, round3(v)]));
  b.push(`初期状態: hub${hubs.length}×authority${authorities.length}の二部グラフ(辺${total}本)。authorityスコアを一様${f3(1 / authorities.length)}から開始し、2ステップ・ランダムウォーク(→hubへ戻り→別のリンク先へ)の定常分布を求める`,
    { v: [...hubs, ...authorities], d: dist() });
  for (let it = 1; it <= iterations; it++) {
    const hubScore = new Map(hubs.map((h) => [h, 0]));
    for (const [h, a] of es) hubScore.set(h, hubScore.get(h)! + auth.get(a)! / indeg.get(a)!);
    const next = new Map(authorities.map((a) => [a, 0]));
    for (const [h, a] of es) next.set(a, next.get(a)! + hubScore.get(h)! / outdeg.get(h)!);
    const delta = Math.max(...authorities.map((a) => Math.abs(next.get(a)! - auth.get(a)!)));
    auth = next;
    b.push(`反復${it}: authority ${authorities.map((a) => `${a}=${f3(auth.get(a)!)}`).join(", ")}(最大変化${f3(delta)})`,
      { v: authorities, s: hubs, c: es, d: dist() });
  }
  const closed = authorities.map((a) => `${a}=入次数${indeg.get(a)}/${total}=${f3(indeg.get(a)! / total)}`).join(", ");
  b.push(`結論: 定常分布は閉じた式 ${closed} に一致。hub側も出次数/辺数(H3=${outdeg.get("H3")}/${total}=${f3(outdeg.get("H3")! / total)}が最大)で、密結合クリークへ集中しにくい`,
    { s: [...hubs, ...authorities], t: es, d: dist() });
  return b.frames;
}

// ===========================================================================
// スキャッター・ギャザー
// ===========================================================================
function scatterSteps(): GraphFrame[] {
  const b = new B(DATASETS["scatter-gather-pattern"]);
  const { data, workers } = IN.scatter;
  const shardSize = Math.ceil(data.length / workers);
  const shards = Array.from({ length: workers }, (_, i) => data.slice(i * shardSize, (i + 1) * shardSize));
  const sums = shards.map((s) => s.reduce((a, x) => a + x, 0));
  const costs = shards.map((s) => s.reduce((a, x) => a + x, 0)); // 処理時間は要素値に比例と仮定
  b.push(`初期状態: 入力[${data.join(",")}](${data.length}要素)を${workers}ワーカーへ${shardSize}要素ずつ分割する`,
    { v: ["COORD"] });
  shards.forEach((s, i) => {
    b.push(`スキャッター: W${i + 1}へ[${s.join(",")}]を送信(ワーカー同士は通信しない)`,
      { v: ["COORD", `W${i + 1}`], c: [["COORD", `W${i + 1}`]],
        l: { [`COORD->W${i + 1}`]: `[${s.join(",")}]` } });
  });
  const order = shards.map((_, i) => i).sort((x, y) => costs[x] - costs[y]);
  let gathered = 0;
  const finished: string[] = [];
  for (const i of order) {
    gathered += sums[i];
    finished.push(`W${i + 1}`);
    b.push(`W${i + 1}が部分和${sums[i]}を返却(処理コスト${costs[i]}で${finished.length}番目に完了)。ギャザー累計=${gathered}`,
      { v: ["COORD"], s: [...finished], t: [[`W${i + 1}`, "COORD"]],
        d: { COORD: gathered, [`W${i + 1}`]: sums[i] },
        l: { [`W${i + 1}->COORD`]: `${sums[i]}` } });
  }
  const total = data.reduce((a, x) => a + x, 0);
  b.push(`結論: 全${workers}件が揃い合計=${gathered}(逐次計算${total}と一致)。待ち時間は最遅ワーカーのコスト${Math.max(...costs)}で決まる`,
    { s: ["COORD", "W1", "W2", "W3", "W4"], d: { COORD: gathered } });
  return b.frames;
}

// ===========================================================================
// シーケンスロック
// ===========================================================================
function seqlockSteps(): GraphFrame[] {
  const b = new B(DATASETS["seqlock"]);
  let seq = 0;
  let [x, y] = IN.seqlock.initial;
  const [nx, ny] = IN.seqlock.updated;
  b.push(`初期状態: seq=${seq}(偶数=安定)、データ(x,y)=(${x},${y})で不変条件y=2xを満たす。読取側はロックを取らない`,
    { s: ["SEQ", "DATA"], d: { SEQ: seq, DATA: x } });
  const s1 = seq;
  b.push(`読取R: 開始時にseqを読む s1=${s1}(偶数なので読み進める)`,
    { v: ["R"], c: [["R", "SEQ"]], d: { SEQ: seq } });
  seq++;
  b.push(`書込Wが割り込みseqを${seq}(奇数=書込中)にしてから更新を始める。ライターは読取側を一切待たない`,
    { v: ["W", "R"], c: [["W", "SEQ"]], d: { SEQ: seq } });
  x = nx;
  b.push(`Wがxだけ先に更新: (x,y)=(${x},${y})。この瞬間の値はy≠2xの「ちぎれた」状態`,
    { v: ["W", "R"], c: [["W", "DATA"]], d: { SEQ: seq, DATA: x } });
  const torn: [number, number] = [x, y];
  b.push(`Rがデータを読み取る: (${torn[0]},${torn[1]})。まだ正しいかどうかは分からない`,
    { v: ["R"], c: [["R", "DATA"]], d: { SEQ: seq, DATA: torn[0] } });
  y = ny; seq++;
  b.push(`Wがy=${y}まで更新しseqを${seq}(偶数)に戻して書込完了`,
    { v: ["W"], s: ["SEQ", "DATA"], c: [["W", "DATA"], ["W", "SEQ"]], d: { SEQ: seq, DATA: x } });
  const s2 = seq;
  b.push(`R: 終了時にseqを再読 s2=${s2}。s1=${s1}≠s2=${s2}なので読取中に書込が割り込んだと検出し、(${torn[0]},${torn[1]})を破棄してリトライ`,
    { v: ["R"], r: [["R", "OUT"]], c: [["R", "SEQ"]], d: { SEQ: seq } });
  const s3 = seq;
  const read: [number, number] = [x, y];
  const s4 = seq;
  b.push(`リトライ: s1'=${s3}→データ(${read[0]},${read[1]})→s2'=${s4}で一致し偶数。書込の割り込みなしと保証される`,
    { v: ["R"], s: ["SEQ", "DATA"], c: [["R", "SEQ"], ["R", "DATA"]], d: { SEQ: seq, DATA: read[0] } });
  b.push(`結論: (${read[0]},${read[1]})を採用(y=2x=${2 * read[0]}を満たす)。検出はseqの前後比較だけで、読取側は一度もロックしていない`,
    { s: ["R", "SEQ", "DATA", "OUT"], t: [["R", "OUT"]], d: { SEQ: seq, OUT: read[0] } });
  return b.frames;
}

// ===========================================================================
// SimRank
// ===========================================================================
function simrankSteps(): GraphFrame[] {
  const b = new B(DATASETS["simrank"]);
  const { nodes, edges: es, decay, iterations } = IN.simrank;
  const inN = new Map(nodes.map((n) => [n, es.filter(([, t]) => t === n).map(([f]) => f)]));
  let sim = new Map(nodes.map((a) => [a, new Map(nodes.map((c) => [c, a === c ? 1 : 0]))]));
  const distA = () => Object.fromEntries(nodes.map((n) => [n, round3(sim.get("A")!.get(n)!)]));
  b.push(`初期状態: sim(a,a)=1、それ以外0。減衰C=${decay}で「似たノードから指されるノードは似ている」を反復する(バッジはsim(A,・))`,
    { v: nodes, d: distA() });
  for (let it = 1; it <= iterations; it++) {
    const next = new Map(nodes.map((a) => [a, new Map<string, number>()]));
    for (const a of nodes) {
      for (const c of nodes) {
        if (a === c) { next.get(a)!.set(c, 1); continue; }
        const ia = inN.get(a)!;
        const ic = inN.get(c)!;
        if (ia.length === 0 || ic.length === 0) { next.get(a)!.set(c, 0); continue; }
        let sum = 0;
        for (const i of ia) for (const j of ic) sum += sim.get(i)!.get(j)!;
        next.get(a)!.set(c, (decay / (ia.length * ic.length)) * sum);
      }
    }
    const delta = Math.max(...nodes.flatMap((a) => nodes.map((c) => Math.abs(next.get(a)!.get(c)! - sim.get(a)!.get(c)!))));
    sim = next;
    if (it === 1 || it === 2 || it === 4 || it === iterations) {
      b.push(`反復${it}: sim(A,B)=${f3(sim.get("A")!.get("B")!)}、sim(A,C)=${f3(sim.get("A")!.get("C")!)}、sim(D,E)=${f3(sim.get("D")!.get("E")!)}(最大変化${f3(delta)})`,
        { v: nodes, c: es, d: distA() });
    }
  }
  b.push(`結論: sim(A,B)=${f3(sim.get("A")!.get("B")!)} > sim(A,C)=${f3(sim.get("A")!.get("C")!)}。AとBは共通の指し手Dを持ち、Cの指し手はFだけなので、直接つながっていなくてもA-Bの方が構造的に似ていると判定される`,
    { s: nodes, t: [["D", "A"], ["D", "B"]], d: distA() });
  return b.frames;
}

// ===========================================================================
// Singleton
// ===========================================================================
function singletonSteps(): GraphFrame[] {
  const b = new B(DATASETS["singleton-pattern"]);
  let instance: { id: number; counter: number } | null = null;
  let created = 0;
  b.push(`初期状態: 実体はまだ無い(生成回数=${created})。コンストラクタは外部から呼べず、getInstance()経由のみ`,
    { v: ["SINGLE"], d: { SINGLE: created } });
  const refs = new Map<string, number>();
  for (const c of IN.singleton.clients) {
    if (instance === null) {
      created++;
      instance = { id: created, counter: 0 };
      refs.set(c, instance.id);
      b.push(`${c}が初回呼び出し: 遅延初期化で実体#${instance.id}を生成(生成回数=${created})`,
        { v: [c, "SINGLE"], s: ["INST"], c: [[c, "SINGLE"]], t: [["SINGLE", "INST"]], d: { INST: instance.counter } });
    } else {
      refs.set(c, instance.id);
      b.push(`${c}が呼び出し: 生成はせず既存の実体#${instance.id}を返す(生成回数=${created}のまま)`,
        { v: [c, "SINGLE"], s: ["INST"], c: [[c, "SINGLE"]], t: [["SINGLE", "INST"]], d: { INST: instance.counter } });
    }
    const before = instance.counter;
    instance.counter++;
    b.push(`${c}が共有カウンタを${before}→${instance.counter}に増やした。次の呼び出し側にもこの値が見える(グローバル状態の共有)`,
      { v: [c], s: ["INST"], t: [[c, "SINGLE"], ["SINGLE", "INST"]], d: { INST: instance.counter } });
  }
  const same = new Set(refs.values()).size === 1;
  b.push(`結論: ${IN.singleton.clients.length}回の呼び出しで生成は${created}回、全員が同一実体#${instance!.id}を参照(同一性=${same ? "成立" : "不成立"})、最終カウンタ=${instance!.counter}`,
    { s: [...IN.singleton.clients, "SINGLE", "INST"],
      t: [["C1", "SINGLE"], ["C2", "SINGLE"], ["C3", "SINGLE"], ["SINGLE", "INST"]],
      d: { INST: instance!.counter } });
  return b.frames;
}

// ===========================================================================
// ロックフリースキップリスト
// ===========================================================================
function skiplistSteps(): GraphFrame[] {
  const b = new B(DATASETS["skip-list-lock-free"]);
  const { keys, levels, insertKey, insertLevel, deleteKey } = IN.skiplist;
  const maxLevel = Math.max(...Object.values(levels));
  // 各層のキー列(HEAD=-inf)。挿入/削除で実際に更新する
  const layers: number[][] = Array.from({ length: maxLevel + 1 }, (_, lv) =>
    keys.filter((k) => levels[String(k)] >= lv).sort((x, y) => x - y));
  const marked = new Set<number>();
  const layerStr = (lv: number) => `L${lv}:[頭,${layers[lv].join(",")}]`;
  b.push(`初期状態: キー[${keys.join(",")}]、高さは固定シードで決定済み。${layers.map((_, lv) => layerStr(lv)).join(" ")}`,
    { v: keys.map(String), d: Object.fromEntries(keys.map((k) => [String(k), levels[String(k)]])) });
  // 挿入位置の探索(上層から)
  const preds: (number | null)[] = [];
  for (let lv = maxLevel; lv >= 0; lv--) {
    let pred: number | null = null;
    for (const k of layers[lv]) if (k < insertKey) pred = k;
    preds[lv] = pred;
    b.push(`挿入${insertKey}の探索 L${lv}: ${pred === null ? "頭" : pred} の次が${insertKey}以上になる位置で下層へ降りる(前任=${pred === null ? "頭" : pred})`,
      { v: [pred === null ? "HEAD" : String(pred)], c: [[pred === null ? "HEAD" : String(pred), String(layers[lv].find((k) => k > insertKey) ?? 31)]] });
  }
  for (let lv = 0; lv <= insertLevel; lv++) {
    const at = layers[lv].findIndex((k) => k > insertKey);
    layers[lv].splice(at === -1 ? layers[lv].length : at, 0, insertKey);
    b.push(lv === 0
      ? `CASでL0へ${insertKey}を挿入。この時点で論理的に存在する(上層が未完でもL0を辿れば見つかる): ${layerStr(0)}`
      : `続けてL${lv}へもCAS挿入: ${layerStr(lv)}(失敗しても正しさはL0で保たれる)`,
      { v: [String(insertKey)], s: lv === insertLevel ? [String(insertKey)] : [],
        t: [[String(preds[lv] ?? "HEAD") === "null" ? "HEAD" : String(preds[lv] ?? "HEAD"), String(insertKey)]] });
  }
  // 削除: 上層からマーク、最下層で論理削除
  for (let lv = levels[String(deleteKey)]; lv >= 0; lv--) {
    if (lv === 0) marked.add(deleteKey);
    b.push(lv > 0
      ? `削除${deleteKey}: まずL${lv}のnextポインタに削除マークを立てる(まだL0では見える)`
      : `削除${deleteKey}: 最後にL0へマーク。この時点で論理的に削除済み(物理的な張り替えは後回し)`,
      { v: [String(deleteKey)], r: [[String(deleteKey), "25"]] });
  }
  // 探索がマーク済みを読み飛ばして物理的に外す
  for (let lv = 0; lv <= maxLevel; lv++) layers[lv] = layers[lv].filter((k) => !marked.has(k));
  b.push(`その後の探索がマーク済み${deleteKey}に出会い、ポインタを張り替えて物理的に除去: ${layers.map((_, lv) => layerStr(lv)).join(" ")}`,
    { v: ["12", "25"], c: [["12", "25"]], r: [["19", "25"]] });
  const finalKeys = layers[0];
  b.push(`結論: L0=[${finalKeys.join(",")}]。挿入${insertKey}は下から、削除${deleteKey}は上から、という非対称な順序でロックなしに期待O(log n)を保つ`,
    { s: ["HEAD", ...finalKeys.map(String)], r: [["19", "25"]] });
  return b.frames;
}

// ===========================================================================
// STM
// ===========================================================================
function stmSteps(): GraphFrame[] {
  const b = new B(DATASETS["software-transactional-memory"]);
  const { transfer, concurrentWithdraw } = IN.stm;
  let x = IN.stm.x;
  let y = IN.stm.y;
  let vx = 1;
  let vy = 1;
  b.push(`初期状態: X=${x}(版${vx})、Y=${y}(版${vy})、合計=${x + y}。T1は「XからYへ${transfer}移す」をatomicブロックで実行する`,
    { s: ["X", "Y"], d: { X: x, Y: y } });
  const readSet = { X: vx, Y: vy };
  const writeSet = { X: x - transfer, Y: y + transfer };
  b.push(`T1開始: 読み取り集合にX(版${readSet.X})・Y(版${readSet.Y})を記録し、書き込みはローカルに保持(X→${writeSet.X}, Y→${writeSet.Y})。共有メモリはまだ不変`,
    { v: ["T1"], c: [["T1", "X"], ["T1", "Y"]], d: { X: x, Y: y } });
  x -= concurrentWithdraw; vx++;
  b.push(`並行するT2が先にコミット: X=${x + concurrentWithdraw}→${x}(版${vx})。合計は${x + y}になった`,
    { v: ["T2"], s: ["X"], t: [["T2", "X"]], d: { X: x, Y: y } });
  const conflict = readSet.X !== vx || readSet.Y !== vy;
  b.push(`T1のコミット検証: Xの版が記録${readSet.X}≠現在${vx}で競合=${conflict ? "あり" : "なし"}。書き込み集合を破棄してロールバック(共有メモリは無傷)`,
    { v: ["T1"], r: [["T1", "X"], ["T1", "Y"]], d: { X: x, Y: y } });
  const read2 = { X: vx, Y: vy };
  const write2 = { X: x - transfer, Y: y + transfer };
  b.push(`T1を自動再実行: X=${x}(版${read2.X})・Y=${y}(版${read2.Y})を読み直し、ローカルにX→${write2.X}, Y→${write2.Y}を用意`,
    { v: ["T1"], c: [["T1", "X"], ["T1", "Y"]], d: { X: x, Y: y } });
  const ok = read2.X === vx && read2.Y === vy;
  if (ok) { x = write2.X; y = write2.Y; vx++; vy++; }
  b.push(`検証成功(版が両方一致)し一括反映: X=${x}(版${vx})、Y=${y}(版${vy})`,
    { v: ["T1"], s: ["X", "Y"], t: [["T1", "X"], ["T1", "Y"]], d: { X: x, Y: y } });
  b.push(`結論: X=${x}、Y=${y}、合計=${x + y}(初期${IN.stm.x + IN.stm.y}からT2の引出${concurrentWithdraw}だけ減少)。ロック順序を考えずに競合を検出・再試行できた`,
    { s: ["T1", "T2", "X", "Y", "LOG"], d: { X: x, Y: y } });
  return b.frames;
}

// ===========================================================================
// SSS*
// ===========================================================================
function sssSteps(): GraphFrame[] {
  const b = new B(DATASETS["sss-star"]);
  const leaves = IN.sss.leaves;
  const INF = 99;
  type Entry = { node: string; merit: number; solved: boolean };
  const open: Entry[] = [{ node: "ROOT", merit: INF, solved: false }];
  const childValue = new Map<string, number>(); // MIN子が確定した値/上界
  const leafSeen = new Map<string, number[]>();
  let expandedLeaves = 0;
  const openStr = () => open.map((e) => `${e.node}:${e.merit >= INF ? "∞" : e.merit}`).join(", ");
  b.push(`初期状態: MAX根の下にMIN子A/B/C、各々に葉2枚。部分解をmerit(上界)の高い順に展開する最良優先探索(OPEN=[${openStr()}])`,
    { v: ["ROOT"] });
  // 根を展開: MAXは子を候補として積む
  open.shift();
  for (const c of ["A", "B", "C"]) open.push({ node: c, merit: INF, solved: false });
  b.push(`根(MAX)を展開し部分解A/B/CをOPENへ(merit=∞)。alpha-betaのように左から深く潜らず、有望な部分解から確定させる`,
    { v: ["A", "B", "C"], c: [["ROOT", "A"], ["ROOT", "B"], ["ROOT", "C"]] });
  let rootValue: number | null = null;
  let guard = 0;
  while (rootValue === null && guard++ < 20) {
    open.sort((p, q) => q.merit - p.merit || p.node.localeCompare(q.node));
    const cur = open[0];
    if (cur.solved) { rootValue = cur.merit; break; }
    // MIN子を展開: 未評価の葉を1枚評価する
    const seen = leafSeen.get(cur.node) ?? [];
    const leafIdx = seen.length;
    const val = leaves[cur.node][leafIdx];
    seen.push(val);
    leafSeen.set(cur.node, seen);
    expandedLeaves++;
    const leafId = `${cur.node}${leafIdx + 1}`;
    const bound = Math.min(...seen);
    childValue.set(cur.node, bound);
    if (seen.length === leaves[cur.node].length) {
      cur.merit = bound;
      cur.solved = true;
      b.push(`${cur.node}の葉を全て評価(${seen.join(",")})しMIN値=${bound}で確定。OPEN=[${openStr()}]`,
        { v: [cur.node], s: [leafId], c: [[cur.node, leafId]], d: { [cur.node]: bound } });
    } else {
      cur.merit = bound;
      b.push(`merit最大の${cur.node}を展開し葉${leafId}=${val}を評価。MINなので${cur.node}の上界は${bound}に下がる(残りの葉がこれを超えても意味がない)。OPEN=[${openStr()}]`,
        { v: [cur.node], s: [leafId], c: [[cur.node, leafId]], d: { [cur.node]: bound } });
    }
    // 確定済みで他を上回るものがあれば根が確定し、残りは枝刈り
    const solvedBest = open.filter((e) => e.solved).sort((p, q) => q.merit - p.merit)[0];
    if (solvedBest && open.every((e) => e === solvedBest || e.merit <= solvedBest.merit)) {
      rootValue = solvedBest.merit;
      const pruned = open.filter((e) => e !== solvedBest).map((e) => `${e.node}(上界${e.merit})`).join(", ");
      b.push(`${solvedBest.node}の確定値${rootValue}が残りの上界(${pruned})以上なので、それらは展開せず枝刈り。根の値が確定`,
        { s: ["ROOT", solvedBest.node], t: [["ROOT", solvedBest.node]],
          r: open.filter((e) => e !== solvedBest).map((e): Pair => ["ROOT", e.node]),
          d: { ROOT: rootValue } });
    }
  }
  const minimax = Math.max(...Object.values(leaves).map(([p, q]) => Math.min(p, q)));
  b.push(`結論: 根の値=${rootValue}(総当たりminimax=${minimax}と一致)。評価した葉は${expandedLeaves}/6枚で、alpha-beta以下しか展開しないことが証明されている`,
    { s: ["ROOT", "C", "C1", "C2"], t: [["ROOT", "C"], ["C", "C2"]], d: { ROOT: rootValue } });
  return b.frames;
}

// ===========================================================================
// Strategy
// ===========================================================================
function strategySteps(): GraphFrame[] {
  const b = new B(DATASETS["strategy-pattern"]);
  const data = IN.strategy.data;
  const bubble = (arr: number[]) => {
    const a = [...arr]; let cmp = 0; let swp = 0;
    for (let i = 0; i < a.length; i++) for (let j = 0; j + 1 < a.length - i; j++) {
      cmp++; if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; swp++; }
    }
    return { a, cmp, swp };
  };
  const quick = (arr: number[]) => {
    let cmp = 0; let swp = 0;
    const qs = (a: number[]): number[] => {
      if (a.length <= 1) return a;
      const pivot = a[a.length - 1];
      const lo: number[] = []; const hi: number[] = [];
      for (const v of a.slice(0, -1)) { cmp++; if (v < pivot) lo.push(v); else { hi.push(v); swp++; } }
      return [...qs(lo), pivot, ...qs(hi)];
    };
    return { a: qs([...arr]), cmp, swp };
  };
  const merge = (arr: number[]) => {
    let cmp = 0;
    const ms = (a: number[]): number[] => {
      if (a.length <= 1) return a;
      const mid = Math.floor(a.length / 2);
      const l = ms(a.slice(0, mid)); const r = ms(a.slice(mid));
      const out: number[] = []; let i = 0; let j = 0;
      while (i < l.length && j < r.length) { cmp++; out.push(l[i] <= r[j] ? l[i++] : r[j++]); }
      return [...out, ...l.slice(i), ...r.slice(j)];
    };
    return { a: ms([...arr]), cmp, swp: 0 };
  };
  const strategies = [
    { id: "BUBBLE", name: "Bubble", run: bubble },
    { id: "QUICK", name: "Quick", run: quick },
    { id: "MERGE", name: "Merge", run: merge },
  ];
  b.push(`初期状態: Contextは整列のやり方を知らず、Strategy参照1つだけを持つ。入力[${data.join(",")}]を同じインターフェースsort()で差し替えて実行する`,
    { v: ["CTX"] });
  const results: string[] = [];
  for (const s of strategies) {
    const r = s.run(data);
    results.push(`${s.name}:比較${r.cmp}回`);
    b.push(`Contextが${s.name}へ委譲: [${data.join(",")}]→[${r.a.join(",")}]、比較${r.cmp}回${s.id === "MERGE" ? "" : `・交換/振分け${r.swp}回`}。Context側のコードは無変更`,
      { v: ["CTX", s.id], s: ["OUT"], t: [["CTX", s.id], [s.id, "OUT"]], d: { [s.id]: r.cmp } });
  }
  const sorted = [...data].sort((x, y) => x - y);
  b.push(`結論: 3戦略とも[${sorted.join(",")}]に一致し、違いは比較回数(${results.join("、")})だけ。実行時の差し替えがContextを変えずにできる`,
    { s: ["CTX", "BUBBLE", "QUICK", "MERGE", "OUT"],
      t: [["CTX", "BUBBLE"], ["CTX", "QUICK"], ["CTX", "MERGE"]] });
  return b.frames;
}

// ===========================================================================
// SWIM
// ===========================================================================
function swimSteps(): GraphFrame[] {
  const b = new B(DATASETS["swim-protocol"]);
  const { nodes, failed, indirectK } = IN.swim;
  let messages = 0;
  const state = new Map(nodes.map((n) => [n, n === failed ? "故障(未検出)" : "生存"]));
  b.push(`初期状態: ${nodes.length}台、うち${failed}が故障しているが未検出。各ラウンドで各ノードはランダムな1台だけをpingする(全対全なら${nodes.length * (nodes.length - 1)}通/ラウンド)`,
    { v: nodes });
  messages += 2;
  b.push(`N1→N2へpingしackが返った(N2生存を確認)。このラウンドのN1の通信は往復${2}通だけ`,
    { v: ["N1"], s: ["N2"], t: [["N1", "N2"]], d: { N1: messages } });
  messages += 1;
  b.push(`次ラウンドでN1→${failed}へpingしたが応答なし。いきなり故障とせず間接pingへ進む`,
    { v: ["N1", failed], r: [["N1", failed]], d: { N1: messages } });
  const helpers = ["N2", "N3"].slice(0, indirectK);
  for (const h of helpers) {
    messages += 2;
    b.push(`間接ping: N1が${h}へ「代わりに${failed}を確認して」と依頼し、${h}→${failed}も無応答。経路の不調ではなく本体故障の可能性が高まる`,
      { v: ["N1", h, failed], c: [["N1", h]], r: [[h, failed]], d: { N1: messages } });
  }
  state.set(failed, "疑わしい(Suspect)");
  b.push(`直接+間接${indirectK}台すべて失敗したので${failed}を「疑わしい」とマークし、ゴシップで伝播を始める(反証の機会を残す)`,
    { v: ["N1", failed], c: [["N1", "N4"]], d: { N1: messages } });
  messages += 2;
  b.push(`ゴシップがN4・N5へ広がった。${failed}自身が生きていれば反証メッセージで疑いを取り消せるが、故障しているので反証は来ない`,
    { v: ["N4", "N5"], s: ["N1", "N2", "N3"], c: [["N4", "N5"]], d: { N1: messages } });
  state.set(failed, "故障(Faulty)確定");
  const alive = nodes.filter((n) => state.get(n) === "生存");
  b.push(`結論: タイムアウトで${failed}を故障確定しメンバーから除外(生存${alive.length}台)。検出までのN1の通信は${messages}通で、ノード数が増えても1台あたりほぼ一定に保たれる`,
    { s: alive, r: [["N1", failed], ["N2", failed], ["N3", failed]], d: { N1: messages } });
  return b.frames;
}

// ===========================================================================
// Template Method
// ===========================================================================
function templateSteps(): GraphFrame[] {
  const b = new B(DATASETS["template-method-pattern"]);
  const { csv, json, steps } = IN.template;
  b.push(`初期状態: 骨格run()は ${steps.join("→")} の順序を固定(final)し、parseだけがサブクラス依存(*印)`,
    { v: ["RUN"] });
  const runs = [
    { id: "CSV", name: "CSV実装", raw: csv },
    { id: "JSON", name: "JSON実装", raw: json },
  ];
  const summaries: string[] = [];
  for (const run of runs) {
    const order: string[] = [];
    let records: number[] = [];
    let sum = 0;
    for (const step of steps) {
      order.push(step);
      if (step === "load") {
        b.push(`${run.name}: load(共通処理)で生データ${run.raw.length}件[${run.raw.join(",")}]を読み込む`,
          { v: [run.id, "LOAD"], c: [["RUN", "LOAD"]] });
      } else if (step === "parse") {
        records = [...run.raw];
        b.push(`${run.name}: parse(可変部分)だけが形式ごとに違う。${records.length}件の数値レコードへ変換`,
          { v: [run.id, "PARSE"], c: [[run.id, "PARSE"], ["LOAD", "PARSE"]], d: { PARSE: records.length } });
      } else if (step === "validate") {
        sum = records.reduce((a, x) => a + x, 0);
        b.push(`${run.name}: validate(共通処理)で合計=${sum}、全件正=${records.every((x) => x > 0)}を検査`,
          { v: [run.id, "VALID"], c: [["PARSE", "VALID"]], d: { VALID: sum } });
      } else {
        summaries.push(`${run.name}=合計${sum}`);
        b.push(`${run.name}: save(共通処理)で合計${sum}を保存。実行順序は ${order.join("→")} で骨格どおり`,
          { v: [run.id], s: ["SAVE"], t: [["VALID", "SAVE"]], d: { SAVE: sum } });
      }
    }
  }
  b.push(`結論: 2実装とも同じ順序(${steps.join("→")})で完走し、結果は${summaries.join("、")}。順序の保証は親クラス、違いはparseだけに閉じ込められた`,
    { s: ["RUN", "LOAD", "PARSE", "VALID", "SAVE", "CSV", "JSON"],
      t: [["RUN", "LOAD"], ["LOAD", "PARSE"], ["PARSE", "VALID"], ["VALID", "SAVE"]] });
  return b.frames;
}

// ===========================================================================
// Theta*
// ===========================================================================
function segmentHitsRect(
  p: [number, number], q: [number, number],
  rect: { x1: number; y1: number; x2: number; y2: number },
): boolean {
  // 線分と矩形(内部)の交差判定: 端点が内部、または4辺のいずれかと交差
  const inside = (a: [number, number]) => a[0] > rect.x1 && a[0] < rect.x2 && a[1] > rect.y1 && a[1] < rect.y2;
  if (inside(p) || inside(q)) return true;
  const seg = (a: [number, number], b2: [number, number], c: [number, number], d: [number, number]) => {
    const cross = (o: [number, number], u: [number, number], v: [number, number]) =>
      (u[0] - o[0]) * (v[1] - o[1]) - (u[1] - o[1]) * (v[0] - o[0]);
    const d1 = cross(c, d, a); const d2 = cross(c, d, b2);
    const d3 = cross(a, b2, c); const d4 = cross(a, b2, d);
    return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
  };
  const corners: [number, number][] = [
    [rect.x1, rect.y1], [rect.x2, rect.y1], [rect.x2, rect.y2], [rect.x1, rect.y2],
  ];
  for (let i = 0; i < 4; i++) if (seg(p, q, corners[i], corners[(i + 1) % 4])) return true;
  return false;
}
function thetaSteps(): GraphFrame[] {
  const b = new B(DATASETS["theta-star"]);
  const { points, obstacle, start, goal } = IN.theta;
  const ids = Object.keys(points);
  const dist = (a: string, c: string) =>
    Math.hypot(points[a][0] - points[c][0], points[a][1] - points[c][1]);
  const los = (a: string, c: string) => !segmentHitsRect(points[a], points[c], obstacle);
  const h = (a: string) => dist(a, goal);
  const run = (useTheta: boolean, record?: (msg: string, cur: string, nb: string, ok: boolean) => void) => {
    const g = new Map(ids.map((id) => [id, Infinity]));
    const parent = new Map<string, string | null>([[start, null]]);
    const closed = new Set<string>();
    g.set(start, 0);
    const open = new Set([start]);
    let expanded = 0;
    while (open.size > 0) {
      const cur = [...open].sort((p, q) => (g.get(p)! + h(p)) - (g.get(q)! + h(q)) || p.localeCompare(q))[0];
      open.delete(cur);
      closed.add(cur);
      expanded++;
      if (cur === goal) break;
      for (const nb of ids) {
        if (nb === cur || closed.has(nb) || dist(cur, nb) > IN.theta.neighborRadius || !los(cur, nb)) continue;
        // Path1: 親経由 / Path2(Theta*): 親の親から直線で見通せれば付け替え
        const par = parent.get(cur);
        let candG = g.get(cur)! + dist(cur, nb);
        let candParent = cur;
        if (useTheta && par !== null && par !== undefined && los(par, nb)) {
          const viaGrand = g.get(par)! + dist(par, nb);
          if (viaGrand < candG) { candG = viaGrand; candParent = par; }
          record?.(
            `${nb}への更新: 親${cur}経由g=${f2(g.get(cur)! + dist(cur, nb))}に対し、親の親${par}から直線で見通せるのでg=${f2(viaGrand)}に短縮し親を${par}へ付け替え`,
            cur, nb, true);
        } else if (useTheta && par) {
          record?.(
            `${nb}への更新: 親の親${par}からは障害物で見通せないので、通常のA*どおり親${cur}経由g=${f2(candG)}`,
            cur, nb, false);
        }
        if (candG < g.get(nb)!) {
          g.set(nb, candG);
          parent.set(nb, candParent);
          open.add(nb);
        }
      }
    }
    const path: string[] = [];
    let cur: string | null = goal;
    while (cur !== null && cur !== undefined) { path.unshift(cur); cur = parent.get(cur) ?? null; }
    return { path, cost: g.get(goal)!, expanded, g };
  };
  b.push(`初期状態: S(0,1)→G(4,1)、近傍移動は距離1.5以内、中央に障害物矩形[${obstacle.x1},${obstacle.x2}]×[${obstacle.y1},${obstacle.y2}]。直線S-Gは障害物に遮られる(見通し=${los(start, goal)})。A*の骨格に「親の親への付け替え」を加える`,
    { v: [start], s: [goal], r: [[start, goal]], d: { S: 0 } });
  const events: { msg: string; cur: string; nb: string; ok: boolean }[] = [];
  const theta = run(true, (msg, cur, nb, ok) => events.push({ msg, cur, nb, ok }));
  const shown = new Set<string>();
  for (const ev of events) {
    const key = `${ev.cur}-${ev.nb}-${ev.ok}`;
    if (shown.has(key)) continue;
    shown.add(key);
    if (b.frames.length > 16) break;
    b.push(ev.msg, { v: [ev.cur, ev.nb], c: [[ev.cur, ev.nb]],
      ...(ev.ok ? { t: [[ev.cur, ev.nb] as Pair] } : {}) });
  }
  const plain = run(false);
  const pathPairs: Pair[] = [];
  for (let i = 0; i + 1 < theta.path.length; i++) pathPairs.push([theta.path[i], theta.path[i + 1]]);
  b.push(`結論: Theta*経路 ${theta.path.join("→")} の長さ=${f2(theta.cost)}(展開${theta.expanded}頂点)。付け替えなしのA*は ${plain.path.join("→")} で長さ=${f2(plain.cost)}。視線が通る区間を直線化して${f2(plain.cost - theta.cost)}短縮した`,
    { s: theta.path, t: pathPairs, d: { G: round3(theta.cost) } });
  return b.frames;
}

// ===========================================================================
// 3相コミット
// ===========================================================================
function threePhaseSteps(): GraphFrame[] {
  const b = new B(DATASETS["three-phase-commit"]);
  const ps = IN.threePhase.participants;
  let messages = 0;
  const state = new Map(ps.map((p) => [p, "初期"]));
  b.push(`初期状態: 調整役1+参加者${ps.length}。2PCのブロッキングを避けるため、投票・合意通知・実行の3相に分ける`,
    { v: ["COORD", ...ps] });
  messages += ps.length;
  b.push(`第1相 CanCommit: 調整役が全員へ「コミットできるか」を問い合わせ(${ps.length}通)`,
    { v: ["COORD"], c: ps.map((p): Pair => ["COORD", p]), d: { COORD: messages } });
  for (const p of ps) state.set(p, "Yes投票");
  messages += ps.length;
  b.push(`全員がYesと応答(${ps.length}/${ps.length})。ただしこの時点では参加者は「他もYesか」を知らない`,
    { v: ps, s: ["COORD"], t: ps.map((p): Pair => [p, "COORD"]), d: { COORD: messages } });
  messages += ps.length;
  for (const p of ps) state.set(p, "PreCommit受領");
  b.push(`第2相 PreCommit: 調整役が「全員同意が確定した」と全員へ通知(${ps.length}通)。まだ実行指示ではないが、判断材料が共有された`,
    { v: ["COORD"], s: ps, t: ps.map((p): Pair => ["COORD", p]), d: { COORD: messages } });
  messages += ps.length;
  b.push(`全員がPreCommitへACK(${ps.length}/${ps.length})。調整役は第3相DoCommitを送る直前に停止したとする`,
    { v: ps, r: ps.map((p): Pair => ["COORD", p]), d: { COORD: messages } });
  const canDecide = ps.every((p) => state.get(p) === "PreCommit受領");
  b.push(`タイムアウト後、各参加者は「全員が同意していた」ことを知っている(共有済み=${canDecide})ので、調整役なしで自律的にコミットへ進める。PreCommit前なら安全に中断できた`,
    { v: ps, c: ps.map((p): Pair => [p, "COORD"]) });
  for (const p of ps) state.set(p, "コミット済");
  b.push(`結論: 全${ps.length}参加者がコミット済で一致(総メッセージ${messages}通)。2PCなら判断できずブロックしていた場面を、合意の周知1相で解消した`,
    { s: ps, r: ps.map((p): Pair => ["COORD", p]), d: { COORD: messages } });
  return b.frames;
}

// ===========================================================================
// チケットロック
// ===========================================================================
function ticketSteps(): GraphFrame[] {
  const b = new B(DATASETS["ticket-lock"]);
  const threads = IN.ticket.threads;
  let nextTicket = 0;
  let nowServing = 0;
  const ticket = new Map<string, number>();
  b.push(`初期状態: next_ticket=${nextTicket}、now_serving=${nowServing}。銀行の整理券方式で厳密なFIFOを保証する`,
    { s: ["LOCK"], d: { LOCK: nowServing } });
  for (const t of threads) {
    ticket.set(t, nextTicket);
    nextTicket++;
    b.push(`${t}がfetch-and-addでチケット${ticket.get(t)}を取得(next_ticket=${nextTicket})。発券順がそのまま入場順になる`,
      { v: [t], c: [[t, "LOCK"]], d: { [t]: ticket.get(t)!, LOCK: nowServing } });
  }
  const entryOrder: string[] = [];
  while (nowServing < threads.length) {
    const holder = threads.find((t) => ticket.get(t) === nowServing)!;
    entryOrder.push(holder);
    const waiting = threads.filter((t) => ticket.get(t)! > nowServing);
    b.push(`now_serving=${nowServing}とチケットが一致した${holder}が入場。待機中は${waiting.map((t) => `${t}(あと${ticket.get(t)! - nowServing}人)`).join(", ") || "なし"}でスピン待機`,
      { v: waiting, s: [holder, "LOCK", "RES"], t: [[holder, "LOCK"], ["LOCK", "RES"]],
        d: { LOCK: nowServing, ...Object.fromEntries(threads.map((t) => [t, ticket.get(t)!])) } });
    nowServing++;
    b.push(`${holder}が解放しnow_serving=${nowServing}へ。次の番号のスレッドだけがスピンを抜ける`,
      { v: threads.filter((t) => ticket.get(t)! >= nowServing), s: [holder],
        c: [[holder, "LOCK"]], d: { LOCK: nowServing } });
  }
  b.push(`結論: 入場順は ${entryOrder.join("→")} で発券順と完全一致(FIFO)。飢餓は起きないが、待機者はスピンでCPUを使う`,
    { s: [...threads, "LOCK", "RES"], d: { LOCK: nowServing } });
  return b.frames;
}

// ===========================================================================
// トピック指向PageRank / TrustRank 共通の反復
// ===========================================================================
function personalizedRank(
  nodes: string[], es: [string, string][], damping: number,
  teleport: Map<string, number>, iterations: number,
  onIter?: (it: number, rank: Map<string, number>, delta: number) => void,
): Map<string, number> {
  const out = new Map(nodes.map((n) => [n, es.filter(([f]) => f === n).map(([, t]) => t)]));
  let rank = new Map(teleport);
  for (let it = 1; it <= iterations; it++) {
    const next = new Map(nodes.map((n) => [n, (1 - damping) * (teleport.get(n) ?? 0)]));
    for (const n of nodes) {
      const outs = out.get(n)!;
      if (outs.length === 0) {
        for (const m of nodes) next.set(m, next.get(m)! + (damping * rank.get(n)!) / nodes.length);
      } else {
        for (const m of outs) next.set(m, next.get(m)! + (damping * rank.get(n)!) / outs.length);
      }
    }
    const delta = Math.max(...nodes.map((n) => Math.abs(next.get(n)! - rank.get(n)!)));
    rank = next;
    onIter?.(it, rank, delta);
  }
  return rank;
}

function topicPagerankSteps(): GraphFrame[] {
  const b = new B(DATASETS["topic-sensitive-pagerank"]);
  const { nodes, edges: es, damping, iterations, topicSeeds, queryWeights } = IN.topicPagerank;
  const topics = Object.keys(topicSeeds);
  b.push(`初期状態: ${nodes.length}ページ、減衰d=${damping}。トピック${topics.map((t) => `${t}(種=${topicSeeds[t].join(",")})`).join("、")}ごとにジャンプ先を偏らせたPageRankを事前計算する`,
    { v: nodes, c: es });
  const vectors = new Map<string, Map<string, number>>();
  for (const topic of topics) {
    const teleport = new Map(nodes.map((n) => [n, topicSeeds[topic].includes(n) ? 1 / topicSeeds[topic].length : 0]));
    const rank = personalizedRank(nodes, es, damping, teleport, iterations, (it, r, delta) => {
      if (it === 1 || it === iterations) {
        b.push(`${topic}ベクトル反復${it}: ${nodes.map((n) => `${n}=${f3(r.get(n)!)}`).join(", ")}(最大変化${f3(delta)})`,
          { v: nodes, s: topicSeeds[topic], c: es,
            d: Object.fromEntries(nodes.map((n) => [n, round3(r.get(n)!)])) });
      }
    });
    vectors.set(topic, rank);
  }
  const combined = new Map(nodes.map((n) => [
    n, topics.reduce((a, t) => a + queryWeights[t] * vectors.get(t)!.get(n)!, 0),
  ]));
  const ranking = [...nodes].sort((p, q) => combined.get(q)! - combined.get(p)!);
  const totalScore = [...combined.values()].reduce((a, x) => a + x, 0);
  b.push(`クエリ文脈から重み ${topics.map((t) => `${t}=${queryWeights[t]}`).join(", ")} と推定し、事前計算ベクトルを線形結合(再計算なし): ${nodes.map((n) => `${n}=${f3(combined.get(n)!)}`).join(", ")}`,
    { v: nodes, s: [ranking[0]], d: Object.fromEntries(nodes.map((n) => [n, round3(combined.get(n)!)])) });
  b.push(`結論: ランキングは ${ranking.map((n) => `${n}(${f3(combined.get(n)!)})`).join(" > ")}、スコア合計=${f3(totalScore)}。クエリ時は加重和だけで文脈に応じた順位が得られる`,
    { s: nodes, t: es, d: Object.fromEntries(nodes.map((n) => [n, round3(combined.get(n)!)])) });
  return b.frames;
}

function trustrankSteps(): GraphFrame[] {
  const b = new B(DATASETS["trustrank"]);
  const { nodes, edges: es, seeds, damping, iterations, spamThreshold } = IN.trustrank;
  const teleport = new Map(nodes.map((n) => [n, seeds.includes(n) ? 1 / seeds.length : 0]));
  b.push(`初期状態: 人手で選んだ信頼シード${seeds.join(",")}に各${f2(1 / seeds.length)}、他は0。S1⇔S2は互いにリンクし合うスパム群で、信頼側からの入口を持たない`,
    { v: nodes, s: seeds, r: [["S1", "S2"], ["S2", "S1"]],
      d: Object.fromEntries(nodes.map((n) => [n, round3(teleport.get(n)!)])) });
  const rank = personalizedRank(nodes, es, damping, teleport, iterations, (it, r, delta) => {
    if (it === 1 || it === 3 || it === iterations) {
      b.push(`反復${it}: ${nodes.map((n) => `${n}=${f3(r.get(n)!)}`).join(", ")}(最大変化${f3(delta)})。信頼はリンクを辿って減衰しながら伝播する`,
        { v: nodes, s: seeds, c: es, d: Object.fromEntries(nodes.map((n) => [n, round3(r.get(n)!)])) });
    }
  });
  const spam = nodes.filter((n) => rank.get(n)! < spamThreshold);
  const ranking = [...nodes].sort((p, q) => rank.get(q)! - rank.get(p)!);
  b.push(`結論: 順位は ${ranking.map((n) => `${n}(${f3(rank.get(n)!)})`).join(" > ")}。閾値${spamThreshold}未満は${spam.join(",")}で、相互リンクで水増ししてもシードから届かないため信頼度はほぼ0に抑えられる`,
    { s: nodes.filter((n) => !spam.includes(n)), r: [["S1", "S2"], ["S2", "S1"]],
      t: es.filter(([f]) => !spam.includes(f)),
      d: Object.fromEntries(nodes.map((n) => [n, round3(rank.get(n)!)])) });
  return b.frames;
}

// ===========================================================================
// Viewstamped Replication
// ===========================================================================
function viewstampedSteps(): GraphFrame[] {
  const b = new B(DATASETS["viewstamped-replication"]);
  const replicas = IN.viewstamped.replicas;
  const quorum = Math.floor(replicas.length / 2) + 1;
  const logs = new Map(replicas.map((r) => [r, [] as string[]]));
  let view = 0;
  const primaryOf = (v: number) => replicas[v % replicas.length];
  b.push(`初期状態: ${replicas.length}台、ビュー${view}のプライマリは規則 v mod n で${primaryOf(view)}。確定には過半数${quorum}台の記録が必要`,
    { v: replicas, s: [primaryOf(view)] });
  const op1 = IN.viewstamped.ops[0];
  const stamp1 = `(${view},1)`;
  logs.get(primaryOf(view))!.push(stamp1);
  b.push(`プライマリ${primaryOf(view)}が操作${op1}にビュー刻印${stamp1}を付け、全バックアップへ複製`,
    { v: [primaryOf(view)], c: replicas.slice(1).map((r): Pair => [primaryOf(view), r]) });
  let acks = 1;
  for (const r of replicas.slice(1, quorum)) {
    logs.get(r)!.push(stamp1);
    acks++;
    b.push(`${r}がログに${stamp1}を記録しACK(記録済み${acks}/${replicas.length}台)`,
      { v: [primaryOf(view)], s: replicas.filter((x) => logs.get(x)!.includes(stamp1)),
        t: [[primaryOf(view), r]] });
  }
  b.push(`過半数${quorum}台に達したので${stamp1}は確定(コミット)。残りの台へは後から伝播してもよい`,
    { s: replicas.filter((x) => logs.get(x)!.includes(stamp1)), v: [primaryOf(view)] });
  const oldPrimary = primaryOf(view);
  view++;
  const newPrimary = primaryOf(view);
  b.push(`${oldPrimary}が故障しハートビートが途絶えた。ビューチェンジでビュー${view}へ移り、新プライマリは${newPrimary}`,
    { v: replicas.filter((r) => r !== oldPrimary), s: [newPrimary], r: [[oldPrimary, newPrimary]] });
  const bestLog = [...logs.entries()]
    .filter(([r]) => r !== oldPrimary)
    .sort((p, q) => q[1].length - p[1].length)[0];
  b.push(`${newPrimary}が各台のログを集約し、最も進んだログ(${bestLog[0]}の[${bestLog[1].join(",")}])を正として採用。確定済み${stamp1}は過半数にあったため失われない`,
    { v: [newPrimary], s: replicas.filter((x) => logs.get(x)!.includes(stamp1)),
      c: replicas.slice(2).map((r): Pair => [newPrimary, r]) });
  for (const r of replicas) if (r !== oldPrimary && !logs.get(r)!.includes(stamp1)) logs.get(r)!.push(stamp1);
  const op2 = IN.viewstamped.ops[1];
  const stamp2 = `(${view},2)`;
  let acks2 = 0;
  for (const r of replicas.filter((x) => x !== oldPrimary).slice(0, quorum)) {
    logs.get(r)!.push(stamp2);
    acks2++;
  }
  b.push(`新プライマリが操作${op2}に刻印${stamp2}を付けて複製し、${acks2}台(過半数${quorum})の記録で確定`,
    { v: [newPrimary], s: replicas.filter((x) => logs.get(x)!.includes(stamp2)),
      t: replicas.filter((x) => x !== oldPrimary && x !== newPrimary).slice(0, quorum - 1)
        .map((r): Pair => [newPrimary, r]) });
  b.push(`結論: ビュー${view}で運用再開し、ログは${stamp1}→${stamp2}の順に全生存台で一致。刻印(ビュー,連番)が故障をまたいだ順序を保証する`,
    { s: replicas.filter((r) => r !== oldPrimary), r: [[oldPrimary, newPrimary]] });
  return b.frames;
}

// ===========================================================================
// 重み付きA*
// ===========================================================================
function weightedAStarSteps(): GraphFrame[] {
  const b = new B(DATASETS["weighted-a-star"]);
  const { nodes, edges: es, heuristic, weight: w, start, goal } = IN.weightedAStar;
  const adj = new Map(nodes.map((n) => [n, es.filter(([f]) => f === n).map(([, t, c]) => ({ t, c }))]));
  const search = (weight: number, record?: (msg: string, cur: string, open: string[], g: Map<string, number>) => void) => {
    const g = new Map(nodes.map((n) => [n, Infinity]));
    const parent = new Map<string, string | null>([[start, null]]);
    const closed = new Set<string>();
    g.set(start, 0);
    const open = new Set([start]);
    let expanded = 0;
    while (open.size > 0) {
      const cur = [...open].sort((p, q) =>
        (g.get(p)! + weight * heuristic[p]) - (g.get(q)! + weight * heuristic[q]) || p.localeCompare(q))[0];
      open.delete(cur);
      closed.add(cur);
      expanded++;
      record?.(
        `${cur}を展開(g=${g.get(cur)}、h=${heuristic[cur]}、f=g+${weight}h=${g.get(cur)! + weight * heuristic[cur]})`,
        cur, [...open], g);
      if (cur === goal) break;
      for (const { t, c } of adj.get(cur)!) {
        if (closed.has(t)) continue;
        if (g.get(cur)! + c < g.get(t)!) {
          g.set(t, g.get(cur)! + c);
          parent.set(t, cur);
          open.add(t);
        }
      }
    }
    const path: string[] = [];
    let cur: string | null = goal;
    while (cur !== null && cur !== undefined) { path.unshift(cur); cur = parent.get(cur) ?? null; }
    return { path, cost: g.get(goal)!, expanded };
  };
  b.push(`初期状態: S→G、hは許容的(過大評価なし)、重みw=${w}でf=g+${w}hとする。h: ${nodes.map((n) => `${n}=${heuristic[n]}`).join(", ")}`,
    { v: [start], s: [goal], d: { S: heuristic[start] * w } });
  const result = search(w, (msg, cur, open, g) => {
    b.push(`${msg}。OPEN=[${open.join(",") || "空"}]`,
      { v: open, s: [cur], c: (adj.get(cur) ?? []).map(({ t }): Pair => [cur, t]),
        d: Object.fromEntries(nodes.map((n) => [n, g.get(n) === Infinity ? null : g.get(n)!])) });
  });
  const optimal = search(1);
  const pairs: Pair[] = [];
  for (let i = 0; i + 1 < result.path.length; i++) pairs.push([result.path[i], result.path[i + 1]]);
  b.push(`結論: 重み付きA*は ${result.path.join("→")} でコスト${result.cost}(展開${result.expanded}頂点)。最適は ${optimal.path.join("→")} の${optimal.cost}で、比${f2(result.cost / optimal.cost)}≤w=${w}の有界な最適性が保たれる代わりに展開が減った`,
    { s: result.path, t: pairs, d: { G: result.cost } });
  return b.frames;
}

// ===========================================================================
// ZAB
// ===========================================================================
function zabSteps(): GraphFrame[] {
  const b = new B(DATASETS["zab-protocol"]);
  const servers = IN.zab.servers;
  const followers = servers.slice(1);
  const quorum = Math.floor(servers.length / 2) + 1;
  const logs = new Map(servers.map((s) => [s, [] as string[]]));
  let epoch = 1;
  b.push(`初期状態: ${servers.length}台、エポック${epoch}のプライマリはL。更新にはzxid=(エポック,連番)を付け、過半数${quorum}台のACKでコミットする`,
    { v: servers, s: ["L"] });
  const proposals = [`(${epoch},1)`, `(${epoch},2)`];
  for (const zxid of proposals) {
    logs.get("L")!.push(zxid);
    b.push(`ブロードキャスト: Lが提案${zxid}を全フォロワーへ送信(全順序はzxidの昇順で決まる)`,
      { v: ["L"], c: followers.map((f): Pair => ["L", f]) });
    let acks = 1;
    for (const f of followers) {
      if (zxid === proposals[1] && f === "F4") continue; // F4は2件目を受け取る前に遅延
      logs.get(f)!.push(zxid);
      acks++;
      if (acks === quorum) {
        b.push(`${f}までのACKで過半数${quorum}/${servers.length}台に達し、Lは${zxid}をコミットとして通知`,
          { v: ["L"], s: servers.filter((s) => logs.get(s)!.includes(zxid)),
            t: followers.filter((x) => logs.get(x)!.includes(zxid)).map((x): Pair => ["L", x]) });
      }
    }
  }
  logs.get("L")!.push(`(${epoch},3)`);
  b.push(`Lが提案(${epoch},3)を自分にだけ書いた直後に故障。これは過半数に届いていない未コミット提案`,
    { v: ["L"], r: followers.map((f): Pair => ["L", f]) });
  epoch++;
  const newLeader = "F1";
  b.push(`発見(Discovery): 残り${followers.length}台がエポック${epoch}を提案し合い、最も新しいログを持つ${newLeader}が新プライマリに選ばれた`,
    { v: followers, s: [newLeader], r: [["L", "F1"]] });
  const committed = proposals;
  for (const f of followers) logs.set(f, [...committed]);
  b.push(`同期(Synchronization): ${newLeader}が全フォロワーのログを[${committed.join(",")}]へ揃える。F4の不足分(${proposals[1]})を補い、未コミットの(${epoch - 1},3)は破棄される`,
    { v: [newLeader], s: followers, t: [["F1", "F2"], ["F1", "F3"], ["F1", "F4"]] });
  const zxid2 = `(${epoch},1)`;
  let acks = 0;
  for (const f of followers) { logs.get(f)!.push(zxid2); acks++; }
  b.push(`ブロードキャスト再開: ${newLeader}が${zxid2}を提案し${acks}台のACK(過半数${quorum}以上)でコミット。旧エポックの提案より必ず後に並ぶ`,
    { v: [newLeader], s: followers, t: [["F1", "F2"], ["F1", "F3"], ["F1", "F4"]] });
  b.push(`結論: 生存台のログは[${[...committed, zxid2].join(",")}]で一致しzxid昇順に適用される。エポックが世代を分け、プライマリ交代後も全順序が崩れない`,
    { s: followers, r: [["L", "F1"]] });
  return b.frames;
}

export const MORE_GRAPH_4_VISUALIZERS: Record<string, () => GraphFrame[]> = {
  "read-copy-update": rcuSteps,
  "reentrant-lock": reentrantSteps,
  "rendezvous-hashing": rendezvousSteps,
  "saga-pattern-distributed-transactions": sagaSteps,
  "salsa-algorithm": salsaSteps,
  "scatter-gather-pattern": scatterSteps,
  "seqlock": seqlockSteps,
  "simrank": simrankSteps,
  "singleton-pattern": singletonSteps,
  "skip-list-lock-free": skiplistSteps,
  "software-transactional-memory": stmSteps,
  "sss-star": sssSteps,
  "strategy-pattern": strategySteps,
  "swim-protocol": swimSteps,
  "template-method-pattern": templateSteps,
  "theta-star": thetaSteps,
  "three-phase-commit": threePhaseSteps,
  "ticket-lock": ticketSteps,
  "topic-sensitive-pagerank": topicPagerankSteps,
  "trustrank": trustrankSteps,
  "viewstamped-replication": viewstampedSteps,
  "weighted-a-star": weightedAStarSteps,
  "zab-protocol": zabSteps,
};

export const MORE_GRAPH_4_DATASETS: Record<string, GraphDataset> = DATASETS;
