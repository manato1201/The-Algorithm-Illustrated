import type {
  GraphDataset,
  GraphEdgeState,
  GraphFrame,
  GraphNodeState,
} from "./graph-visualizers.ts";

/**
 * graph-3 バッチ(24件)。入口レジストリへの登録は統合担当が行う。
 * 全て固定入力・固定シードで実際の計算をシミュレートする。
 * 状態色の意味: idle=未処理 / visited=注目・処理中 / settled=確定、
 * checking=検査中 / relaxed=更新成功 / rejected=棄却・無効 / tree=採用された関係。
 */

type NodeDef = [string, string, number, number];
type EdgeDef = [string, string, string, number?];

function ds(nodes: NodeDef[], edges: EdgeDef[], directed: boolean): GraphDataset {
  return {
    nodes: nodes.map(([id, label, x, y]) => ({ id, label, x, y })),
    edges: edges.map(([id, from, to, weight]) => ({ id, from, to, weight: weight ?? 1 })),
    directed,
  };
}

type FrameOpts = {
  v?: string[];
  s?: string[];
  idleN?: string[];
  checking?: string[];
  tree?: string[];
  rejected?: string[];
  relaxed?: string[];
  idleE?: string[];
  dist?: Record<string, number | null>;
  labels?: Record<string, string>;
};

class Sim {
  readonly frames: GraphFrame[] = [];
  private readonly ns: Record<string, GraphNodeState> = {};
  private readonly es: Record<string, GraphEdgeState> = {};
  private readonly dataset: GraphDataset;
  constructor(dataset: GraphDataset) {
    this.dataset = dataset;
    for (const n of dataset.nodes) this.ns[n.id] = "idle";
    for (const e of dataset.edges) this.es[e.id] = "idle";
  }
  f(description: string, o: FrameOpts = {}): void {
    for (const id of o.idleN ?? []) if (id in this.ns) this.ns[id] = "idle";
    for (const id of o.v ?? []) if (id in this.ns) this.ns[id] = "visited";
    for (const id of o.s ?? []) if (id in this.ns) this.ns[id] = "settled";
    for (const id of o.idleE ?? []) if (id in this.es) this.es[id] = "idle";
    for (const id of o.rejected ?? []) if (id in this.es) this.es[id] = "rejected";
    for (const id of o.relaxed ?? []) if (id in this.es) this.es[id] = "relaxed";
    for (const id of o.checking ?? []) if (id in this.es) this.es[id] = "checking";
    for (const id of o.tree ?? []) if (id in this.es) this.es[id] = "tree";
    let distances: Record<string, number | null> = {};
    if (o.dist) {
      distances = {};
      for (const n of this.dataset.nodes) distances[n.id] = o.dist[n.id] ?? null;
    }
    this.frames.push({
      nodeStates: { ...this.ns },
      edgeStates: { ...this.es },
      distances,
      ...(o.labels ? { edgeLabels: { ...o.labels } } : {}),
      description,
    });
  }
  resetEdges(): void {
    for (const e of this.dataset.edges) this.es[e.id] = "idle";
  }
}

const r2 = (x: number): number => Math.round(x * 100) / 100;
const r3 = (x: number): number => Math.round(x * 1000) / 1000;
const r4 = (x: number): number => Math.round(x * 10000) / 10000;

/** 固定シード乱数(mulberry32)。 */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** ヒープ添字の完全二分木データセット。葉ラベルは任意。 */
function binaryTreeDataset(
  prefix: string,
  depth: number,
  leafLabels: string[] | null,
  directed: boolean,
): GraphDataset {
  const count = 2 ** (depth + 1) - 1;
  const leafStart = 2 ** depth - 1;
  const nodes: NodeDef[] = [];
  const edges: EdgeDef[] = [];
  for (let i = 0; i < count; i++) {
    const d = Math.floor(Math.log2(i + 1));
    const pos = i - (2 ** d - 1);
    const x = (pos + 0.5) / 2 ** d;
    const y = depth === 0 ? 0.5 : 0.1 + (0.8 * d) / depth;
    const label =
      leafLabels && i >= leafStart ? leafLabels[i - leafStart] : `${prefix}${i}`;
    nodes.push([`${prefix}${i}`, label, 0.04 + 0.92 * x, y]);
    if (i > 0) edges.push([`e${Math.floor((i - 1) / 2)}_${i}`, `${prefix}${Math.floor((i - 1) / 2)}`, `${prefix}${i}`]);
  }
  return ds(nodes, edges, directed);
}

// ===========================================================================
// 1. Lazy Theta*
// ===========================================================================

// 5x3グリッド、(2,1)が障害物。開始(0,1) ゴール(4,1)。
const LT_COLS = 5;
const LT_ROWS = 3;
const LT_OBSTACLE: [number, number] = [2, 1];
const LT_START = "c0r1";
const LT_GOAL = "c4r1";
const ltId = (c: number, r: number): string => `c${c}r${r}`;
const ltPos = new Map<string, [number, number]>();
const ltNodes: NodeDef[] = [];
for (let r = 0; r < LT_ROWS; r++) {
  for (let c = 0; c < LT_COLS; c++) {
    if (c === LT_OBSTACLE[0] && r === LT_OBSTACLE[1]) continue;
    ltPos.set(ltId(c, r), [c, r]);
    ltNodes.push([ltId(c, r), `${c},${r}`, 0.08 + 0.21 * c, 0.16 + 0.34 * r]);
  }
}
const ltNeighbors = (id: string): string[] => {
  const [c, r] = ltPos.get(id)!;
  const out: string[] = [];
  for (let dc = -1; dc <= 1; dc++) {
    for (let dr = -1; dr <= 1; dr++) {
      if (dc === 0 && dr === 0) continue;
      const nid = ltId(c + dc, r + dr);
      if (ltPos.has(nid)) out.push(nid);
    }
  }
  return out;
};
const ltEdges: EdgeDef[] = [];
for (const n of ltNodes) {
  for (const nb of ltNeighbors(n[0])) {
    if (n[0] < nb) {
      const [c1, r1] = ltPos.get(n[0])!;
      const [c2, r2v] = ltPos.get(nb)!;
      ltEdges.push([`e_${n[0]}_${nb}`, n[0], nb, r2(Math.hypot(c1 - c2, r1 - r2v))]);
    }
  }
}
const LAZY_THETA_DATASET = ds(ltNodes, ltEdges, false);
const ltEdgeId = (a: string, b: string): string => (a < b ? `e_${a}_${b}` : `e_${b}_${a}`);
const ltDist = (a: string, b: string): number => {
  const [c1, r1] = ltPos.get(a)!;
  const [c2, r2v] = ltPos.get(b)!;
  return Math.hypot(c1 - c2, r1 - r2v);
};
/** 線分が障害物セルの内部と交わるか(スラブ法)。 */
function ltLosBlocked(a: string, b: string): boolean {
  const [x1, y1] = ltPos.get(a)!;
  const [x2, y2] = ltPos.get(b)!;
  const lo: [number, number] = [LT_OBSTACLE[0] - 0.5, LT_OBSTACLE[1] - 0.5];
  const hi: [number, number] = [LT_OBSTACLE[0] + 0.5, LT_OBSTACLE[1] + 0.5];
  let tMin = 0;
  let tMax = 1;
  const p: [number, number] = [x1, y1];
  const d: [number, number] = [x2 - x1, y2 - y1];
  for (let axis = 0; axis < 2; axis++) {
    if (Math.abs(d[axis]) < 1e-12) {
      if (p[axis] <= lo[axis] || p[axis] >= hi[axis]) return false;
    } else {
      let t1 = (lo[axis] - p[axis]) / d[axis];
      let t2 = (hi[axis] - p[axis]) / d[axis];
      if (t1 > t2) [t1, t2] = [t2, t1];
      tMin = Math.max(tMin, t1);
      tMax = Math.min(tMax, t2);
      if (tMin >= tMax) return false;
    }
  }
  return tMax - tMin > 1e-9;
}

function lazyThetaStarSteps(): GraphFrame[] {
  const sim = new Sim(LAZY_THETA_DATASET);
  const g = new Map<string, number>(ltNodes.map((n) => [n[0], Infinity]));
  const parent = new Map<string, string>();
  g.set(LT_START, 0);
  parent.set(LT_START, LT_START);
  const closed = new Set<string>();
  const open: string[] = [LT_START];
  let losChecks = 0;
  let thetaChecks = 0; // Theta*なら毎回の隣接更新で判定する回数
  let repairs = 0;
  const distMap = (): Record<string, number | null> => {
    const out: Record<string, number | null> = {};
    for (const n of ltNodes) out[n[0]] = g.get(n[0]) === Infinity ? null : r2(g.get(n[0])!);
    return out;
  };
  sim.f(
    `初期状態: 5×3グリッド、障害物は(2,1)、開始(0,1)からゴール(4,1)へ。直線距離は4だが障害物で塞がれている。g(開始)=0、他は∞。Lazy Theta*は視線判定を展開時まで先延ばしする`,
    { v: [LT_START], s: [LT_GOAL], dist: distMap() },
  );
  while (open.length > 0) {
    open.sort((a, b) => g.get(a)! + ltDist(a, LT_GOAL) - (g.get(b)! + ltDist(b, LT_GOAL)) || g.get(a)! - g.get(b)!);
    const s = open.shift()!;
    if (closed.has(s)) continue;
    // 展開時に初めて親への視線判定を行う
    if (s !== LT_START) {
      losChecks++;
      const p = parent.get(s)!;
      if (ltLosBlocked(p, s)) {
        repairs++;
        let bestNb = "";
        let bestVal = Infinity;
        for (const nb of ltNeighbors(s)) {
          if (!closed.has(nb)) continue;
          const cand = g.get(nb)! + ltDist(nb, s);
          if (cand < bestVal) {
            bestVal = cand;
            bestNb = nb;
          }
        }
        const oldG = g.get(s)!;
        parent.set(s, bestNb);
        g.set(s, bestVal);
        sim.f(
          `展開時に視線判定(${losChecks}回目): 親${p}→${s}は障害物(2,1)に遮られていた。楽観的仮定が外れたので、確定済み隣接の中で最小の${bestNb}経由に付け替え、gを${r2(oldG)}→${r2(bestVal)}に補正`,
          { v: [s], checking: [ltEdgeId(bestNb, s)], dist: distMap() },
        );
      } else {
        sim.f(
          `展開時に視線判定(${losChecks}回目): 親${p}→${s}は見通せる。仮定どおりg=${r2(g.get(s)!)}で確定する`,
          { v: [s], dist: distMap() },
        );
      }
    }
    closed.add(s);
    if (s === LT_GOAL) break;
    const p = parent.get(s)!;
    const updates: string[] = [];
    const checking: string[] = [];
    for (const nb of ltNeighbors(s)) {
      if (closed.has(nb)) continue;
      thetaChecks++;
      checking.push(ltEdgeId(s, nb));
      // 親の親から直接見えると仮定して、視線判定なしで更新
      const cand = g.get(p)! + ltDist(p, nb);
      if (cand < g.get(nb)! - 1e-9) {
        g.set(nb, cand);
        parent.set(nb, p);
        if (!open.includes(nb)) open.push(nb);
        updates.push(`${nb}:g=${r2(cand)}(親=${p}と仮定)`);
      }
    }
    sim.f(
      `${s}を展開(f=${r2(g.get(s)! + ltDist(s, LT_GOAL))})。隣接には視線判定をせず「親${p}から直接見える」と仮定して更新: ${updates.length ? updates.join("、") : "更新なし"}`,
      { s: [s], checking, dist: distMap() },
    );
    sim.resetEdges();
  }
  const path: string[] = [];
  let cur = LT_GOAL;
  while (cur !== LT_START) {
    path.unshift(cur);
    cur = parent.get(cur)!;
  }
  path.unshift(LT_START);
  const pathEdges: string[] = [];
  for (let i = 0; i + 1 < path.length; i++) {
    const eid = ltEdgeId(path[i], path[i + 1]);
    if (ltEdges.some((e) => e[0] === eid)) pathEdges.push(eid);
  }
  sim.f(
    `結論: 経路 ${path.join(" → ")}、経路長=${r2(g.get(LT_GOAL)!)}。視線判定は${losChecks}回だけ(Theta*方式なら隣接更新のたびに判定して${thetaChecks}回)。補正は${repairs}回で、格子に沿うだけの経路(約4.83)より短い任意角度の経路が得られた`,
    { s: path, tree: pathEdges, dist: distMap() },
  );
  return sim.frames;
}

// ===========================================================================
// 2. リースベース分散ロック
// ===========================================================================

const LEASE_DATASET = ds(
  [
    ["A", "保持者A", 0.12, 0.2],
    ["B", "待機者B", 0.12, 0.8],
    ["S", "ロックサーバ", 0.5, 0.5],
    ["R", "共有資源", 0.88, 0.5],
  ],
  [
    ["eAS", "A", "S"],
    ["eBS", "B", "S"],
    ["eSR", "S", "R"],
    ["eAR", "A", "R"],
    ["eBR", "B", "R"],
  ],
  true,
);
const LEASE_TTL = 10;
const LEASE_SKEW = 1; // クロックスキュー安全マージン

function leaseLockSteps(): GraphFrame[] {
  const sim = new Sim(LEASE_DATASET);
  let holder = "";
  let expiry = -Infinity;
  let token = 0;
  let maxTokenSeenByResource = 0;
  const acquire = (who: string, t: number): boolean => {
    if (t < expiry) return false;
    holder = who;
    expiry = t + LEASE_TTL;
    token++;
    return true;
  };
  sim.f(
    `初期状態: リース期間${LEASE_TTL}秒、クロックスキュー安全マージン${LEASE_SKEW}秒。保持者は期限の${LEASE_SKEW}秒前から資源を使ってはいけない。保持者なし、フェンシングトークン=0`,
    {},
  );
  acquire("A", 0);
  sim.f(
    `t=0: Aがリース取得(トークン=${token})。有効期限はt=${expiry}、安全のためAが使えるのはt=${expiry - LEASE_SKEW}まで`,
    { s: ["A"], tree: ["eAS"], labels: { eAS: `期限t=${expiry}` } },
  );
  expiry = 6 + LEASE_TTL;
  sim.f(
    `t=6: Aが更新に成功し期限はt=${expiry}に延長(使用可能はt=${expiry - LEASE_SKEW}まで)。更新が間に合う限り排他は続く`,
    { v: ["A", "S"], checking: ["eAS"], labels: { eAS: `期限t=${expiry}` } },
  );
  sim.f(
    `t=8: Aがクラッシュ。解放通知は来ないが、リースには期限t=${expiry}があるので永久ブロックにはならない`,
    { v: ["A"], rejected: ["eAS"], labels: { eAS: "無応答" } },
  );
  const denied = !acquire("B", 12);
  sim.f(
    `t=12: Bが取得を試みるが、期限t=${expiry}前なので拒否=${denied}。Aが生きていて期限内かもしれない以上、まだ奪えない`,
    { v: ["B"], rejected: ["eBS"], labels: { eBS: "拒否" } },
  );
  sim.f(
    `t=${expiry}: リース失効。保持者${holder}の権利は自動的に消えた`,
    { idleN: ["A"], idleE: ["eAS"] },
  );
  acquire("B", expiry);
  sim.f(
    `t=${expiry - LEASE_TTL}: Bが取得(トークン=${token}、新しい期限t=${expiry})。トークンは単調増加するので、古い保持者と区別できる`,
    { s: ["B"], tree: ["eBS"], labels: { eBS: `期限t=${expiry}` } },
  );
  maxTokenSeenByResource = Math.max(maxTokenSeenByResource, token);
  sim.f(
    `t=${expiry + 1}: Bが資源へ書き込み(トークン=${token})成功。資源は見た最大トークン=${maxTokenSeenByResource}を記録`,
    { s: ["B", "R"], tree: ["eBR"], labels: { eBR: `token=${token}` } },
  );
  const staleToken = 1;
  const staleAccepted = staleToken >= maxTokenSeenByResource;
  sim.f(
    `t=${expiry + 2}: 復活したAが「自分はまだ保持者だ」と思い込み古いトークン=${staleToken}で書き込みを試みるが、資源の最大トークン=${maxTokenSeenByResource}より小さいので受理=${staleAccepted}。フェンシングで二重書き込みを防げた`,
    { v: ["A"], rejected: ["eAR"], labels: { eAR: `token=${staleToken} 拒否` } },
  );
  sim.f(
    `結論: 最終保持者=${holder}、トークン=${token}、期限t=${expiry}。クラッシュした保持者は期限で自動失効し、古いトークンの書き込みは資源側で弾かれた`,
    { s: ["B", "S", "R"], tree: ["eBS", "eBR"] },
  );
  return sim.frames;
}

// ===========================================================================
// 3. Harrisロックフリー連結リスト
// ===========================================================================

const HARRIS_DATASET = ds(
  [
    ["H", "Head", 0.06, 0.5],
    ["n10", "10", 0.2, 0.5],
    ["n20", "20", 0.34, 0.22],
    ["n25", "25", 0.48, 0.5],
    ["n30", "30", 0.62, 0.5],
    ["n35", "35", 0.76, 0.78],
    ["n40", "40", 0.76, 0.22],
    ["T", "Tail", 0.94, 0.5],
  ],
  [
    ["eH10", "H", "n10"],
    ["e1020", "n10", "n20"],
    ["e2030", "n20", "n30"],
    ["e1030", "n10", "n30"],
    ["e1025", "n10", "n25"],
    ["e2530", "n25", "n30"],
    ["e3040", "n30", "n40"],
    ["e40T", "n40", "T"],
    ["e3035", "n30", "n35"],
    ["e35T", "n35", "T"],
    ["e30T", "n30", "T"],
  ],
  true,
);

function harrisSteps(): GraphFrame[] {
  const sim = new Sim(HARRIS_DATASET);
  // 実リスト: key -> {next, marked(nextポインタのマークビット)}
  const next = new Map<string, string>([
    ["H", "n10"], ["n10", "n20"], ["n20", "n30"], ["n30", "n40"], ["n40", "T"],
    ["n25", ""], ["n35", ""],
  ]);
  const marked = new Set<string>();
  const keyOf = (id: string): number => (id === "H" ? -Infinity : id === "T" ? Infinity : Number(id.slice(1)));
  const liveList = (): number[] => {
    const out: number[] = [];
    let cur = next.get("H")!;
    while (cur !== "T") {
      if (!marked.has(cur)) out.push(keyOf(cur));
      cur = next.get(cur)!;
    }
    return out;
  };
  const chainEdges = (): string[] => {
    const out: string[] = [];
    let cur = "H";
    while (cur !== "T") {
      const nx = next.get(cur)!;
      const eid = HARRIS_DATASET.edges.find((e) => e.from === cur && e.to === nx)?.id;
      if (eid) out.push(eid);
      cur = nx;
    }
    return out;
  };
  const show = (desc: string, extra: FrameOpts = {}): void => {
    sim.resetEdges();
    sim.f(desc, { tree: chainEdges(), ...extra });
  };
  show(`初期状態: リスト [${liveList().join(", ")}]。削除は「nextポインタにマークを付ける」論理削除と、後でつなぎ替える物理削除の2段階で行う`, { s: ["H", "T"] });
  marked.add("n20");
  show(`スレッド1が20を削除: まず20.nextにマークを付ける(CAS成功)。この時点で20は論理削除済みだが、まだリストから辿れる。実効リスト=[${liveList().join(", ")}]`, {
    v: ["n20"],
    labels: { e2030: "30|mark" },
  });
  // 巡回スレッドが手伝って物理削除(CAS 10.next: 20 -> 30)
  next.set("n10", "n30");
  show(`巡回中のスレッド2がマークを見つけ手伝う: CASで10.nextを20→30につなぎ替え、20を物理的に外した。誰が外してもよいのがロックフリーの肝`, {
    idleN: ["n20"],
    rejected: ["e1020", "e2030"],
  });
  // 25挿入: pred=10, succ=30, CAS成功
  next.set("n25", "n30");
  next.set("n10", "n25");
  show(`25を挿入: pred=10、succ=30を確認し、25.next=30としてCAS(10.next: 30→25)成功。リスト=[${liveList().join(", ")}]`, { v: ["n25"] });
  // 35挿入の途中で40がマークされ、CASが失敗してリトライ
  marked.add("n40");
  show(`35を挿入しようとpred=30、succ=40を読んだ直後、別スレッドが40.nextにマークを付けた。実効リスト=[${liveList().join(", ")}]`, {
    v: ["n35", "n40"],
    labels: { e40T: "Tail|mark" },
  });
  const casOk = !marked.has(next.get("n30")!);
  show(`CAS(30.next: 40→35)を試みるが、succ=40がマーク済みなので成功=${casOk}。古いsuccの先に挿入すると削除済みノードの後ろに消えてしまうため、失敗して最初からやり直す`, {
    checking: ["e3035"],
    rejected: ["e3040"],
  });
  next.set("n30", "T");
  show(`リトライ前に40を手伝って物理削除: CASで30.nextを40→Tailにつなぎ替えた`, {
    idleN: ["n40"],
    rejected: ["e3040", "e40T"],
  });
  next.set("n35", "T");
  next.set("n30", "n35");
  show(`再探索してpred=30、succ=Tail。CAS(30.next: Tail→35)成功。リスト=[${liveList().join(", ")}]`, { v: ["n35"] });
  sim.f(
    `結論: 最終リスト=[${liveList().join(", ")}]。ロックなしでも、マークビット+CAS+他スレッドの手伝い(helping)で、削除済み20と40は残らず順序も保たれた`,
    { s: ["H", "n10", "n25", "n30", "n35", "T"], tree: chainEdges() },
  );
  return sim.frames;
}

// ===========================================================================
// 4. 最大節約法(系統樹)
// ===========================================================================

const PARSIMONY_SEQS: Record<string, string> = {
  A: "ACGTAC",
  B: "ACGTAT",
  C: "TGCATA",
  D: "TGCATG",
};
type PTree = string | [PTree, PTree];
const PARSIMONY_TOPOLOGIES: { name: string; tree: PTree }[] = [
  { name: "((A,B),(C,D))", tree: [["A", "B"], ["C", "D"]] },
  { name: "((A,C),(B,D))", tree: [["A", "C"], ["B", "D"]] },
  { name: "((A,D),(B,C))", tree: [["A", "D"], ["B", "C"]] },
];
function fitch(tree: PTree, site: number): { set: Set<string>; cost: number } {
  if (typeof tree === "string") return { set: new Set([PARSIMONY_SEQS[tree][site]]), cost: 0 };
  const l = fitch(tree[0], site);
  const r = fitch(tree[1], site);
  const inter = new Set([...l.set].filter((c) => r.set.has(c)));
  if (inter.size > 0) return { set: inter, cost: l.cost + r.cost };
  return { set: new Set([...l.set, ...r.set]), cost: l.cost + r.cost + 1 };
}
const PARSIMONY_DATASET = ds(
  [
    ["A", "A", 0.12, 0.12],
    ["B", "B", 0.12, 0.38],
    ["C", "C", 0.12, 0.62],
    ["D", "D", 0.12, 0.88],
    ["X", "祖先X", 0.55, 0.25],
    ["Y", "祖先Y", 0.55, 0.75],
    ["R", "共通祖先", 0.9, 0.5],
  ],
  [
    ["eXA", "X", "A"], ["eXB", "X", "B"], ["eYC", "Y", "C"], ["eYD", "Y", "D"],
    ["eRX", "R", "X"], ["eRY", "R", "Y"],
  ],
  false,
);

function parsimonySteps(): GraphFrame[] {
  const sim = new Sim(PARSIMONY_DATASET);
  const sites = PARSIMONY_SEQS.A.length;
  sim.f(
    `初期状態: 4種×${sites}サイト。A=${PARSIMONY_SEQS.A}、B=${PARSIMONY_SEQS.B}、C=${PARSIMONY_SEQS.C}、D=${PARSIMONY_SEQS.D}。4種の無根系統樹は3通りしかないので全て評価する`,
    { v: ["A", "B", "C", "D"] },
  );
  const scores: { name: string; total: number; perSite: number[] }[] = [];
  for (const topo of PARSIMONY_TOPOLOGIES) {
    const perSite: number[] = [];
    for (let s = 0; s < sites; s++) perSite.push(fitch(topo.tree, s).cost);
    const total = perSite.reduce((a, b) => a + b, 0);
    scores.push({ name: topo.name, total, perSite });
    sim.f(
      `トポロジー${topo.name}: Fitch法(子の塩基集合の共通部分が空なら+1)でサイト別コスト=[${perSite.join(",")}]、合計=${total}回の置換が必要`,
      { v: ["A", "B", "C", "D"], checking: ["eXA", "eXB", "eYC", "eYD"] },
    );
    sim.resetEdges();
  }
  const best = scores.reduce((a, b) => (b.total < a.total ? b : a));
  // 最良樹の内部ノードの塩基集合
  const xSets: string[] = [];
  const ySets: string[] = [];
  for (let s = 0; s < sites; s++) {
    xSets.push([...fitch(["A", "B"], s).set].sort().join(""));
    ySets.push([...fitch(["C", "D"], s).set].sort().join(""));
  }
  sim.f(
    `最良は${best.name}でスコア=${best.total}。内部ノードの推定塩基集合はX=[${xSets.join(",")}]、Y=[${ySets.join(",")}]。集合が1文字のサイトは祖先が一意に決まる`,
    { v: ["X", "Y"], tree: ["eXA", "eXB", "eYC", "eYD"] },
  );
  sim.f(
    `結論: 最大節約樹=${best.name}、最小置換数=${best.total}(他は${scores.filter((s) => s !== best).map((s) => `${s.name}=${s.total}`).join("、")})。最も少ない進化イベントで説明できる樹を選んだ`,
    {
      s: ["A", "B", "C", "D", "X", "Y", "R"],
      tree: ["eXA", "eXB", "eYC", "eYD", "eRX", "eRY"],
      labels: { eRX: `score=${best.total}` },
    },
  );
  return sim.frames;
}

// ===========================================================================
// 5. MCSロック
// ===========================================================================

const MCS_DATASET = ds(
  [
    ["T1", "T1", 0.14, 0.5],
    ["T2", "T2", 0.36, 0.5],
    ["T3", "T3", 0.58, 0.5],
    ["T4", "T4", 0.8, 0.5],
    ["L", "ロック(tail)", 0.5, 0.12],
  ],
  [
    ["e12", "T1", "T2"], ["e23", "T2", "T3"], ["e34", "T3", "T4"],
    ["e1L", "T1", "L"], ["e2L", "T2", "L"], ["e3L", "T3", "L"], ["e4L", "T4", "L"],
  ],
  true,
);

function mcsSteps(): GraphFrame[] {
  const sim = new Sim(MCS_DATASET);
  const threads = ["T1", "T2", "T3", "T4"];
  let tail: string | null = null;
  const next = new Map<string, string | null>();
  const locked = new Map<string, boolean>(); // 自分のノードのフラグでスピン
  const order: string[] = [];
  sim.f(`初期状態: tail=null、キューは空。各スレッドは自分のノードのlockedフラグだけを見てスピンするので、キャッシュ競合が起きない`, { v: ["L"] });
  for (const t of threads) {
    const pred = tail;
    tail = t;
    next.set(t, null);
    if (pred === null) {
      locked.set(t, false);
      order.push(t);
      sim.f(`${t}がtailを交換: 前任者なし(pred=null)なので即座にロック取得。保持者=${t}`, {
        s: [t],
        tree: [`e${t[1]}L`],
        labels: { [`e${t[1]}L`]: "保持中" },
      });
    } else {
      locked.set(t, true);
      next.set(pred, t);
      sim.f(`${t}がtailを交換: 前任者は${pred}。${pred}.next=${t}とつなぎ、自分のlocked=trueでスピン待機(他人のフラグは見ない)`, {
        v: [t],
        tree: [`e${pred[1]}${t[1]}`],
        labels: { [`e${pred[1]}${t[1]}`]: "next" },
      });
    }
  }
  // 解放を順に
  let holder = "T1";
  while (holder) {
    const nx = next.get(holder) ?? null;
    if (nx) {
      locked.set(nx, false);
      order.push(nx);
      sim.f(`${holder}が解放: 次の${nx}がいるので${nx}.locked=falseと書き込むだけ。${nx}は自分のフラグの変化に気づいて取得。保持者=${nx}`, {
        s: [nx],
        idleN: [holder],
        tree: [`e${nx[1]}L`],
        labels: { [`e${nx[1]}L`]: "保持中" },
      });
      holder = nx;
    } else {
      tail = null;
      sim.f(`${holder}が解放: 次がいないのでtailをCASでnullに戻して完了`, { idleN: [holder], idleE: [`e${holder[1]}L`] });
      holder = "";
    }
  }
  sim.f(
    `結論: 取得順=${order.join(" → ")}と到着順どおりのFIFOで公平。各スレッドは自分のフラグだけをスピンしたので、解放時のキャッシュ無効化は次の1人分だけ`,
    { s: threads },
  );
  return sim.frames;
}

// ===========================================================================
// 6. モニタ
// ===========================================================================

const MONITOR_DATASET = ds(
  [
    ["P1", "生産者P1", 0.12, 0.2],
    ["P2", "生産者P2", 0.12, 0.8],
    ["C1", "消費者C1", 0.88, 0.5],
    ["M", "モニタ", 0.5, 0.5],
    ["BUF", "バッファ(容量2)", 0.5, 0.88],
    ["COND", "条件変数", 0.5, 0.12],
  ],
  [
    ["eP1M", "P1", "M"], ["eP2M", "P2", "M"], ["eC1M", "C1", "M"],
    ["eMB", "M", "BUF"], ["eMC", "M", "COND"],
  ],
  false,
);
const MONITOR_CAP = 2;

function monitorSteps(): GraphFrame[] {
  const sim = new Sim(MONITOR_DATASET);
  let buffer = 0;
  let produced = 0;
  let consumed = 0;
  let owner = "";
  const waitNotFull: string[] = [];
  const waitNotEmpty: string[] = [];
  const entry: string[] = [];
  const state = (): string =>
    `バッファ=${buffer}/${MONITOR_CAP}、保持者=${owner || "なし"}、notFull待機=[${waitNotFull.join(",")}]、notEmpty待機=[${waitNotEmpty.join(",")}]、入口待機=[${entry.join(",")}]`;
  sim.f(`初期状態: 容量${MONITOR_CAP}の有界バッファをモニタで守る。${state()}`, { v: ["M", "BUF"] });
  const enter = (t: string, why: string): void => {
    owner = t;
    sim.f(`${t}がモニタに入る(${why})。${state()}`, { v: [t, "M"], tree: [`e${t}M`] });
  };
  const exit = (t: string): void => {
    owner = "";
    sim.f(`${t}がモニタを出る。${state()}`, { idleN: [t], idleE: [`e${t}M`] });
    if (entry.length > 0) {
      const nx = entry.shift()!;
      owner = nx;
      sim.f(`入口で待っていた${nx}がモニタを再取得し、条件を再チェックする(Mesa意味論ではsignal後も条件が崩れている可能性がある)。${state()}`, {
        v: [nx, "M"],
        tree: [`e${nx}M`],
      });
    }
  };
  enter("P1", "空いている");
  buffer++; produced++;
  sim.f(`P1が生産: バッファ=${buffer}/${MONITOR_CAP}。notEmptyに待機者はいないのでsignal不要`, { checking: ["eMB"], labels: { eMB: `${buffer}/${MONITOR_CAP}` } });
  buffer++; produced++;
  sim.f(`P1がもう1つ生産: バッファ=${buffer}/${MONITOR_CAP}で満杯`, { labels: { eMB: `${buffer}/${MONITOR_CAP}` } });
  // P1 wait notFull
  waitNotFull.push("P1");
  owner = "";
  sim.f(`P1は満杯なのでnotFullでwait: モニタを手放して眠る(waitは保持したまま眠らない)。${state()}`, {
    v: ["COND"],
    idleN: ["P1"],
    idleE: ["eP1M"],
    tree: ["eMC"],
  });
  enter("C1", "P1が手放した");
  buffer--; consumed++;
  sim.f(`C1が消費: バッファ=${buffer}/${MONITOR_CAP}。空きができたのでnotFullへsignalする`, { v: ["C1"], labels: { eMB: `${buffer}/${MONITOR_CAP}` } });
  entry.push(waitNotFull.shift()!);
  sim.f(`signalでP1がnotFull待機から入口待機へ移動(すぐには実行されず、C1がモニタを出るまで待つ)。${state()}`, { checking: ["eMC"] });
  exit("C1");
  // P1 reacquired, recheck and produce
  if (buffer < MONITOR_CAP) {
    buffer++; produced++;
    sim.f(`P1が再チェック: バッファ=${buffer - 1}<${MONITOR_CAP}なので生産してバッファ=${buffer}/${MONITOR_CAP}`, { labels: { eMB: `${buffer}/${MONITOR_CAP}` } });
  }
  exit("P1");
  enter("C1", "空いている");
  buffer--; consumed++;
  sim.f(`C1が消費: バッファ=${buffer}/${MONITOR_CAP}`, { labels: { eMB: `${buffer}/${MONITOR_CAP}` } });
  buffer--; consumed++;
  sim.f(`C1がもう1つ消費: バッファ=${buffer}/${MONITOR_CAP}で空`, { labels: { eMB: `${buffer}/${MONITOR_CAP}` } });
  waitNotEmpty.push("C1");
  owner = "";
  sim.f(`C1は空なのでnotEmptyでwaitしモニタを手放す。${state()}`, { idleN: ["C1"], idleE: ["eC1M"], v: ["COND"] });
  enter("P2", "空いている");
  buffer++; produced++;
  sim.f(`P2が生産: バッファ=${buffer}/${MONITOR_CAP}。notEmptyへsignalする`, { labels: { eMB: `${buffer}/${MONITOR_CAP}` } });
  entry.push(waitNotEmpty.shift()!);
  sim.f(`signalでC1が入口待機へ移動。${state()}`, { checking: ["eMC"] });
  exit("P2");
  buffer--; consumed++;
  sim.f(`C1が再取得して再チェック後消費: バッファ=${buffer}/${MONITOR_CAP}`, { labels: { eMB: `${buffer}/${MONITOR_CAP}` } });
  exit("C1");
  sim.f(
    `結論: 生産=${produced}、消費=${consumed}、最終バッファ=${buffer}(生産=消費+バッファが成立)。満杯・空のときはwaitでモニタを手放し、signal+再チェックで安全に再開できた`,
    { s: ["M", "BUF"] },
  );
  return sim.frames;
}

// ===========================================================================
// 7. NegaScout / PVS
// ===========================================================================

const PVS_LEAVES = [8, 9, 9, 5, 7, 9, 0, 3];
const PVS_DATASET = binaryTreeDataset("t", 3, PVS_LEAVES.map(String), true);

function negascoutSteps(): GraphFrame[] {
  const sim = new Sim(PVS_DATASET);
  let leafVisits = 0;
  let researches = 0;
  const known = new Map<number, number>();
  const distMap = (): Record<string, number | null> => {
    const out: Record<string, number | null> = {};
    for (const [i, v] of known) out[`t${i}`] = v;
    return out;
  };
  sim.f(
    `初期状態: 深さ3の二分ゲーム木、葉の評価値(MAX視点)=[${PVS_LEAVES.join(",")}]。最初の子だけ全窓で読み、残りは幅1のnull窓で「alphaを超えるか」だけを試す`,
    { v: ["t0"] },
  );
  // negamax: 戻り値は手番側視点。葉は深さ3なので手番=MIN、値は符号反転。
  const pvs = (i: number, depth: number, alpha: number, beta: number): number => {
    if (depth === 3) {
      leafVisits++;
      const val = -PVS_LEAVES[i - 7];
      known.set(i, PVS_LEAVES[i - 7]);
      sim.f(`葉t${i}を評価: MAX視点${PVS_LEAVES[i - 7]}、手番(MIN)視点では${val}(葉評価${leafVisits}回目)`, {
        v: [`t${i}`],
        dist: distMap(),
      });
      return val;
    }
    let best = -Infinity;
    let a = alpha;
    const children = [2 * i + 1, 2 * i + 2];
    for (const [idx, c] of children.entries()) {
      let score: number;
      if (idx === 0) {
        score = -pvs(c, depth + 1, -beta, -a);
      } else {
        // null窓探索: alphaを超えるかどうかだけ
        score = -pvs(c, depth + 1, -a - 1, -a);
        sim.f(
          `t${i}の第2子t${c}をnull窓(${a},${a + 1})で試した結果=${score}。${score > a && score < beta ? "alphaを超えたので全窓で再探索が必要" : "alphaを超えなかったので枝刈り確定(再探索不要)"}`,
          { v: [`t${i}`], checking: [`e${i}_${c}`], dist: distMap() },
        );
        if (score > a && score < beta) {
          researches++;
          score = -pvs(c, depth + 1, -beta, -a);
          sim.f(`t${c}を全窓で再探索(${researches}回目): 確定値=${score}`, {
            v: [`t${i}`],
            relaxed: [`e${i}_${c}`],
            dist: distMap(),
          });
        }
      }
      if (score > best) best = score;
      if (best > a) a = best;
      if (a >= beta) break; // betaカット
    }
    known.set(i, depth % 2 === 0 ? best : -best);
    sim.f(
      `t${i}(${depth % 2 === 0 ? "MAX" : "MIN"}手番)の値が確定: 手番視点${best}、MAX視点${depth % 2 === 0 ? best : -best}`,
      { s: [`t${i}`], dist: distMap() },
    );
    return best;
  };
  const rootVal = pvs(0, 0, -Infinity, Infinity);
  sim.f(
    `結論: 根の値=${rootVal}(MAX視点)。葉評価=${leafVisits}回/全${PVS_LEAVES.length}葉、再探索=${researches}回。良い手が先に並んでいればnull窓で大半を安く棄却できる`,
    { s: ["t0"], dist: distMap() },
  );
  return sim.frames;
}

// ===========================================================================
// 8. ヌルムーブ枝刈り
// ===========================================================================

// X(MAX手番, beta=6)。実手m1..m3の先の相手応手と、パスした先の応手。
const NULLMOVE_BETA = 6;
const NULLMOVE_MOVES: Record<string, number[]> = { m1: [7, 9], m2: [8, 10], m3: [6, 12] };
const NULLMOVE_PASS_REPLIES = [7, 11];
const NULLMOVE_DATASET = ds(
  [
    ["X", "局面X(MAX)", 0.5, 0.1],
    ["N", "パス後(MIN)", 0.14, 0.42],
    ["m1", "手m1(MIN)", 0.38, 0.42],
    ["m2", "手m2(MIN)", 0.62, 0.42],
    ["m3", "手m3(MIN)", 0.86, 0.42],
    ["n1", "7", 0.07, 0.85],
    ["n2", "11", 0.21, 0.85],
    ["a1", "7", 0.31, 0.85],
    ["a2", "9", 0.45, 0.85],
    ["b1", "8", 0.55, 0.85],
    ["b2", "10", 0.69, 0.85],
    ["c1", "6", 0.79, 0.85],
    ["c2", "12", 0.93, 0.85],
  ],
  [
    ["eXN", "X", "N"], ["eXm1", "X", "m1"], ["eXm2", "X", "m2"], ["eXm3", "X", "m3"],
    ["eNn1", "N", "n1"], ["eNn2", "N", "n2"],
    ["em1a1", "m1", "a1"], ["em1a2", "m1", "a2"],
    ["em2b1", "m2", "b1"], ["em2b2", "m2", "b2"],
    ["em3c1", "m3", "c1"], ["em3c2", "m3", "c2"],
  ],
  true,
);

function nullMoveSteps(): GraphFrame[] {
  const sim = new Sim(NULLMOVE_DATASET);
  sim.f(
    `初期状態: 局面XはMAX手番で、親からbeta=${NULLMOVE_BETA}が渡されている(Xの値が${NULLMOVE_BETA}以上なら親はこの枝を切る)。実手はm1,m2,m3の3つ`,
    { v: ["X"] },
  );
  // ヌルムーブ: パスして相手手番を浅い深さ(R=2削減)で探索
  let visited = 0;
  let nullScore = Infinity;
  for (const [idx, v] of NULLMOVE_PASS_REPLIES.entries()) {
    visited++;
    nullScore = Math.min(nullScore, v);
    sim.f(
      `ヌルムーブ探索: 1手パスして相手の応手を調べる。応手${idx + 1}の評価=${v}、現在の最小=${nullScore}(深さを2減らした浅い探索)`,
      { v: ["N", `n${idx + 1}`], checking: ["eXN", `eNn${idx + 1}`], dist: { N: nullScore } },
    );
  }
  sim.f(
    `パスしても相手は${nullScore}までしか下げられない。${nullScore} >= beta=${NULLMOVE_BETA}なので、「実手を指せばもっと良いはず」という仮定のもとX全体を枝刈りする`,
    { s: ["N"], tree: ["eXN"], dist: { X: nullScore, N: nullScore } },
  );
  sim.f(
    `実手m1,m2,m3は1つも読まない(葉評価は${visited}回だけ。全探索なら実手の先の葉6回)。ただしこれは「パスが実手より悪くない」仮定で、パスが最善になるツークツワンク局面では誤って刈る危険がある`,
    { rejected: ["eXm1", "eXm2", "eXm3"], dist: { X: nullScore } },
  );
  // 検証用に真の値を計算して結論で述べる(探索自体はしていない)
  const trueVal = Math.max(...Object.values(NULLMOVE_MOVES).map((r) => Math.min(...r)));
  sim.f(
    `結論: Xは下限${nullScore}でbeta=${NULLMOVE_BETA}を超えたため枝刈り(葉評価=${visited}回)。参考までに全探索した真の値は${trueVal}で、今回の仮定は正しかった`,
    { s: ["X"], dist: { X: nullScore } },
  );
  return sim.frames;
}

// ===========================================================================
// 9. Null Object
// ===========================================================================

const NULLOBJ_DATASET = ds(
  [
    ["C", "クライアント", 0.14, 0.5],
    ["I", "Logger interface", 0.45, 0.5],
    ["R", "実Logger", 0.82, 0.22],
    ["N", "NullLogger", 0.82, 0.78],
  ],
  [
    ["eCI", "C", "I"], ["eIR", "I", "R"], ["eIN", "I", "N"],
  ],
  true,
);
const NULLOBJ_CALLS: { configured: boolean; msg: string }[] = [
  { configured: true, msg: "開始" },
  { configured: true, msg: "処理中" },
  { configured: false, msg: "警告" },
  { configured: false, msg: "終了" },
];

function nullObjectSteps(): GraphFrame[] {
  const sim = new Sim(NULLOBJ_DATASET);
  let realWrites = 0;
  let nullCalls = 0;
  let nullChecksAvoided = 0;
  sim.f(
    `初期状態: クライアントはlog()を${NULLOBJ_CALLS.length}回呼ぶ。ロガーが未設定の場面でも、nullチェックの代わりに「何もしないNullLogger」を差し込む`,
    { v: ["C", "I"] },
  );
  for (const [i, call] of NULLOBJ_CALLS.entries()) {
    nullChecksAvoided++;
    if (call.configured) {
      realWrites++;
      sim.f(
        `呼び出し${i + 1}「${call.msg}」: 実Loggerが設定されているので実際に書き込む(書き込み累計=${realWrites})。クライアント側のコードは同じ1行`,
        { v: ["R"], tree: ["eCI", "eIR"], rejected: ["eIN"], dist: { R: realWrites, N: nullCalls } },
      );
    } else {
      nullCalls++;
      sim.f(
        `呼び出し${i + 1}「${call.msg}」: 未設定だがNullLoggerが受けて何もせず正常に戻る(Null呼び出し累計=${nullCalls})。if(logger!=null)チェックは不要で、NullPointerExceptionも起きない`,
        { v: ["N"], tree: ["eCI", "eIN"], rejected: ["eIR"], dist: { R: realWrites, N: nullCalls } },
      );
    }
  }
  sim.f(
    `結論: 全${NULLOBJ_CALLS.length}回の呼び出しが同一コードで処理され、実書き込み=${realWrites}回、Null呼び出し=${nullCalls}回、回避できたnullチェック=${nullChecksAvoided}箇所。「不在」をオブジェクトとして表現したのが要点`,
    { s: ["C", "I", "R", "N"], dist: { R: realWrites, N: nullCalls } },
  );
  return sim.frames;
}

// ===========================================================================
// 10. Object Pool
// ===========================================================================

const POOL_DATASET = ds(
  [
    ["P", "プール", 0.5, 0.14],
    ["O1", "O1", 0.2, 0.5],
    ["O2", "O2", 0.5, 0.5],
    ["O3", "O3", 0.8, 0.5],
    ["C1", "利用者1", 0.2, 0.88],
    ["C2", "利用者2", 0.5, 0.88],
    ["C3", "利用者3", 0.8, 0.88],
  ],
  [
    ["ePO1", "P", "O1"], ["ePO2", "P", "O2"], ["ePO3", "P", "O3"],
    ["eO1C1", "O1", "C1"], ["eO2C2", "O2", "C2"], ["eO3C3", "O3", "C3"],
    ["eO1C2", "O1", "C2"], ["eO2C3", "O2", "C3"], ["eO3C1", "O3", "C1"],
    ["eO1C3", "O1", "C3"], ["eO2C1", "O2", "C1"], ["eO3C2", "O3", "C2"],
  ],
  false,
);
const POOL_MAX = 3;
// [利用者, acquire/release]
const POOL_EVENTS: [string, "acquire" | "release"][] = [
  ["C1", "acquire"], ["C2", "acquire"], ["C3", "acquire"],
  ["C1", "release"], ["C2", "release"],
  ["C1", "acquire"], ["C3", "release"], ["C3", "acquire"],
  ["C2", "acquire"], ["C1", "release"], ["C2", "release"], ["C3", "release"],
];

function objectPoolSteps(): GraphFrame[] {
  const sim = new Sim(POOL_DATASET);
  const free: string[] = [];
  const inUse = new Map<string, string>(); // 利用者 -> オブジェクト
  const dirty = new Map<string, number>(); // オブジェクト -> 使用回数(状態)
  let allocations = 0;
  let reuses = 0;
  let resets = 0;
  let requests = 0;
  sim.f(
    `初期状態: プールは空、上限${POOL_MAX}個。生成コストの高いオブジェクトを捨てずに再利用する`,
    { v: ["P"] },
  );
  for (const [user, op] of POOL_EVENTS) {
    if (op === "acquire") {
      requests++;
      let obj: string;
      if (free.length > 0) {
        obj = free.pop()!;
        reuses++;
        resets++;
        dirty.set(obj, 0);
        sim.f(
          `${user}が取得(要求${requests}回目): 空きの${obj}を再利用(再利用累計=${reuses})。貸し出し前に状態をリセットした(リセット累計=${resets})。新規生成はしていない`,
          { v: [obj, user], tree: [`e${obj}${user}`], dist: { P: allocations } },
        );
      } else if (allocations < POOL_MAX) {
        allocations++;
        obj = `O${allocations}`;
        dirty.set(obj, 0);
        sim.f(
          `${user}が取得(要求${requests}回目): 空きがないので${obj}を新規生成(生成累計=${allocations}/${POOL_MAX})`,
          { v: [obj, user], tree: [`eP${obj}`, `e${obj}${user}`], dist: { P: allocations } },
        );
      } else {
        sim.f(`${user}が取得(要求${requests}回目): 上限${POOL_MAX}個すべて使用中で空きなし。待つか失敗させるしかない`, {
          v: [user],
          rejected: ["ePO1", "ePO2", "ePO3"],
        });
        continue;
      }
      inUse.set(user, obj);
      dirty.set(obj, (dirty.get(obj) ?? 0) + 1);
    } else {
      const obj = inUse.get(user)!;
      inUse.delete(user);
      free.push(obj);
      sim.f(
        `${user}が${obj}を返却: 破棄せずプールへ戻す(空き=${free.length}個、使用中=${inUse.size}個)。次に借りる人のために状態は貸し出し時に消す`,
        { idleN: [user], idleE: [`e${obj}${user}`], tree: [`eP${obj}`], dist: { P: allocations } },
      );
    }
  }
  sim.f(
    `結論: 要求=${requests}回に対し新規生成=${allocations}回、再利用=${reuses}回(生成+再利用=要求)。同時使用のピーク分だけ作れば、あとは使い回せる`,
    { s: ["P", "O1", "O2", "O3"], dist: { P: allocations } },
  );
  return sim.frames;
}

// ===========================================================================
// 11. 楽観的並行性制御 (OCC)
// ===========================================================================

const OCC_DATASET = ds(
  [
    ["T1", "T1", 0.14, 0.16],
    ["T2", "T2", 0.14, 0.5],
    ["T3", "T3", 0.14, 0.84],
    ["X", "レコードX", 0.82, 0.3],
    ["Y", "レコードY", 0.82, 0.7],
    ["V", "検証器", 0.5, 0.5],
  ],
  [
    ["eT1X", "T1", "X"], ["eT2X", "T2", "X"], ["eT3Y", "T3", "Y"],
    ["eT1V", "T1", "V"], ["eT2V", "T2", "V"], ["eT3V", "T3", "V"],
  ],
  true,
);

function occSteps(): GraphFrame[] {
  const sim = new Sim(OCC_DATASET);
  const store = new Map<string, { value: number; version: number }>([
    ["X", { value: 10, version: 1 }],
    ["Y", { value: 100, version: 1 }],
  ]);
  let commits = 0;
  let aborts = 0;
  const distMap = (): Record<string, number | null> => ({ X: store.get("X")!.value, Y: store.get("Y")!.value });
  sim.f(
    `初期状態: X=${store.get("X")!.value}(v${store.get("X")!.version})、Y=${store.get("Y")!.value}(v${store.get("Y")!.version})。ロックは取らず、各自が私的ワークスペースで読み書きし、コミット時に検証する`,
    { v: ["X", "Y"], dist: distMap() },
  );
  // 読み取り集合を記録
  const readSet = new Map<string, Map<string, number>>();
  const read = (tx: string, rec: string): void => {
    if (!readSet.has(tx)) readSet.set(tx, new Map());
    readSet.get(tx)!.set(rec, store.get(rec)!.version);
    sim.f(
      `${tx}が${rec}=${store.get(rec)!.value}(v${store.get(rec)!.version})を読む。ロックは取らないので他トランザクションを止めない`,
      { v: [tx], checking: [`e${tx}${rec}`], dist: distMap() },
    );
  };
  const validateAndCommit = (tx: string, rec: string, newValue: number): boolean => {
    const readVersion = readSet.get(tx)!.get(rec)!;
    const cur = store.get(rec)!;
    if (cur.version !== readVersion) {
      aborts++;
      sim.f(
        `${tx}の検証: 読んだ${rec}はv${readVersion}だが現在はv${cur.version}。競合が起きていたのでアボート(累計${aborts}回)し、書き込み${newValue}は捨てる`,
        { v: [tx, "V"], rejected: [`e${tx}V`], dist: distMap() },
      );
      return false;
    }
    store.set(rec, { value: newValue, version: cur.version + 1 });
    commits++;
    sim.f(
      `${tx}の検証: ${rec}は読んだときと同じv${readVersion}。競合なしとしてコミットし、${rec}=${newValue}(v${cur.version + 1})になる(コミット累計${commits}回)`,
      { s: [tx], tree: [`e${tx}V`, `e${tx}${rec}`], dist: distMap() },
    );
    return true;
  };
  read("T1", "X");
  read("T2", "X");
  read("T3", "Y");
  sim.f(`T1は私的コピーでX=11、T2はX=15、T3はY=101を用意した(まだ共有ストアには書いていない)`, {
    v: ["T1", "T2", "T3"],
    dist: distMap(),
  });
  validateAndCommit("T1", "X", 11);
  validateAndCommit("T2", "X", 15);
  validateAndCommit("T3", "Y", 101);
  // T2 リトライ
  readSet.delete("T2");
  read("T2", "X");
  validateAndCommit("T2", "X", 12);
  sim.f(
    `結論: X=${store.get("X")!.value}(v${store.get("X")!.version})、Y=${store.get("Y")!.value}(v${store.get("Y")!.version})、コミット=${commits}回、アボート=${aborts}回。競合が稀ならロックなしで速く、競合した側だけがやり直す`,
    { s: ["X", "Y", "V"], dist: distMap() },
  );
  return sim.frames;
}

// ===========================================================================
// 12. OLC法(オーバーラップ・レイアウト・コンセンサス)
// ===========================================================================

const OLC_GENOME = "ACGTACGTTGCAAGTCCTGA";
const OLC_READ_LEN = 8;
const OLC_READS: string[] = [0, 4, 8, 12].map((s) => OLC_GENOME.slice(s, s + OLC_READ_LEN));
const OLC_MIN_OVERLAP = 3;
const OLC_DATASET = ds(
  OLC_READS.map((r, i): NodeDef => [`R${i + 1}`, `R${i + 1}:${r}`, 0.14 + 0.24 * i, i % 2 === 0 ? 0.3 : 0.7]),
  (() => {
    const edges: EdgeDef[] = [];
    for (let i = 0; i < OLC_READS.length; i++) {
      for (let j = 0; j < OLC_READS.length; j++) {
        if (i !== j) edges.push([`e${i + 1}${j + 1}`, `R${i + 1}`, `R${j + 1}`]);
      }
    }
    return edges;
  })(),
  true,
);
function overlapLen(a: string, b: string): number {
  for (let k = Math.min(a.length, b.length - 1); k >= 1; k--) {
    if (a.endsWith(b.slice(0, k))) return k;
  }
  return 0;
}

function olcSteps(): GraphFrame[] {
  const sim = new Sim(OLC_DATASET);
  sim.f(
    `初期状態: 長さ${OLC_READ_LEN}のリード${OLC_READS.length}本 [${OLC_READS.join(", ")}]。接尾辞と接頭辞が${OLC_MIN_OVERLAP}塩基以上重なる組を探す(Overlap)`,
    { v: OLC_READS.map((_, i) => `R${i + 1}`) },
  );
  // Overlap: 全ペア計算
  const overlaps = new Map<string, number>();
  const labels: Record<string, string> = {};
  const checking: string[] = [];
  const rejected: string[] = [];
  for (let i = 0; i < OLC_READS.length; i++) {
    for (let j = 0; j < OLC_READS.length; j++) {
      if (i === j) continue;
      const ov = overlapLen(OLC_READS[i], OLC_READS[j]);
      overlaps.set(`${i}->${j}`, ov);
      labels[`e${i + 1}${j + 1}`] = ov >= OLC_MIN_OVERLAP ? `${ov}` : "";
      if (ov >= OLC_MIN_OVERLAP) checking.push(`e${i + 1}${j + 1}`);
      else rejected.push(`e${i + 1}${j + 1}`);
    }
  }
  const good = [...overlaps.entries()].filter(([, v]) => v >= OLC_MIN_OVERLAP);
  sim.f(
    `Overlap計算: 全${OLC_READS.length * (OLC_READS.length - 1)}ペア中、${OLC_MIN_OVERLAP}塩基以上重なるのは${good.length}組 (${good.map(([k, v]) => `R${Number(k[0]) + 1}→R${Number(k[3]) + 1}:${v}`).join("、")})`,
    { checking, rejected, labels },
  );
  // Layout: 入次数0から貪欲に最大オーバーラップを辿る
  const hasIncoming = new Set(good.map(([k]) => Number(k[3])));
  let cur = OLC_READS.findIndex((_, i) => !hasIncoming.has(i));
  if (cur < 0) cur = 0;
  const order = [cur];
  const usedEdges: string[] = [];
  sim.f(`Layout開始: 入ってくる辺がないR${cur + 1}が先頭候補。最大オーバーラップの辺を辿って並べる`, {
    v: [`R${cur + 1}`],
    checking,
    rejected,
    labels,
  });
  while (order.length < OLC_READS.length) {
    let bestJ = -1;
    let bestOv = -1;
    for (let j = 0; j < OLC_READS.length; j++) {
      if (order.includes(j)) continue;
      const ov = overlaps.get(`${cur}->${j}`)!;
      if (ov > bestOv) {
        bestOv = ov;
        bestJ = j;
      }
    }
    usedEdges.push(`e${cur + 1}${bestJ + 1}`);
    sim.f(
      `R${cur + 1}の次はオーバーラップ最大のR${bestJ + 1}(${bestOv}塩基)。並び=[${[...order, bestJ].map((i) => `R${i + 1}`).join(" → ")}]`,
      { v: [`R${bestJ + 1}`], tree: [...usedEdges], rejected, labels },
    );
    order.push(bestJ);
    cur = bestJ;
  }
  // Consensus: 重なりを潰してつなぐ
  let contig = OLC_READS[order[0]];
  for (let k = 1; k < order.length; k++) {
    const ov = overlaps.get(`${order[k - 1]}->${order[k]}`)!;
    contig += OLC_READS[order[k]].slice(ov);
    sim.f(
      `Consensus: R${order[k] + 1}を${ov}塩基重ねて接続 → 現在のコンティグ「${contig}」(長さ${contig.length})`,
      { tree: [...usedEdges], rejected, labels },
    );
  }
  sim.f(
    `結論: 並び=[${order.map((i) => `R${i + 1}`).join(" → ")}]、復元コンティグ=「${contig}」(長さ${contig.length})。リード同士の重なりだけで元の配列を組み立てられた`,
    { s: OLC_READS.map((_, i) => `R${i + 1}`), tree: usedEdges, rejected, labels },
  );
  return sim.frames;
}

// ===========================================================================
// 13. 並列リデュース
// ===========================================================================

const REDUCE_VALUES = [5, 2, 8, 1, 9, 3, 7, 4];
const REDUCE_DATASET = binaryTreeDataset(
  "r",
  3,
  REDUCE_VALUES.map(String),
  false,
);

function parallelReduceSteps(): GraphFrame[] {
  const sim = new Sim(REDUCE_DATASET);
  const vals = new Map<number, number>();
  REDUCE_VALUES.forEach((v, i) => vals.set(7 + i, v));
  const distMap = (): Record<string, number | null> => {
    const out: Record<string, number | null> = {};
    for (const [i, v] of vals) out[`r${i}`] = v;
    return out;
  };
  sim.f(
    `初期状態: ${REDUCE_VALUES.length}個の値 [${REDUCE_VALUES.join(",")}] の合計を木状に並列計算する。逐次なら${REDUCE_VALUES.length - 1}ステップかかる`,
    { v: REDUCE_VALUES.map((_, i) => `r${7 + i}`), dist: distMap() },
  );
  let adds = 0;
  for (let level = 2; level >= 0; level--) {
    const parents: number[] = [];
    const edges: string[] = [];
    const parts: string[] = [];
    for (let i = 2 ** level - 1; i < 2 ** (level + 1) - 1; i++) {
      const l = vals.get(2 * i + 1)!;
      const r = vals.get(2 * i + 2)!;
      vals.set(i, l + r);
      adds++;
      parents.push(i);
      edges.push(`e${i}_${2 * i + 1}`, `e${i}_${2 * i + 2}`);
      parts.push(`${l}+${r}=${l + r}`);
    }
    sim.f(
      `レベル${3 - level}: ${parents.length}組の加算を同時に実行(${parts.join("、")})。この段の所要は1ステップ`,
      { v: parents.map((i) => `r${i}`), tree: edges, dist: distMap() },
    );
  }
  const total = vals.get(0)!;
  sim.f(
    `結論: 合計=${total}。加算の総数(仕事量)=${adds}回は逐次と同じだが、段数(スパン)=3ステップで済む。プロセッサが十分あれば約${r2((REDUCE_VALUES.length - 1) / 3)}倍速い`,
    { s: ["r0"], dist: distMap() },
  );
  return sim.frames;
}

// ===========================================================================
// 14. パラノイド探索
// ===========================================================================

// 葉の利得ベクトル [P1,P2,P3]。根=P1、次=P2、最下段=P3の手番。
const PARANOID_LEAVES: [number, number, number][] = [
  [2, 10, 0], [2, 0, 10], [-5, -1, 10], [-5, 0, 0],
  [0, 5, 5], [0, 6, 4], [0, 4, 6], [0, 5, 5],
];
const PARANOID_DATASET = binaryTreeDataset(
  "g",
  3,
  PARANOID_LEAVES.map((v) => v.join("/")),
  true,
);

function paranoidSteps(): GraphFrame[] {
  const sim = new Sim(PARANOID_DATASET);
  sim.f(
    `初期状態: 3人ゲーム。根は自分(P1)、次はP2、最下段はP3の手番。葉ラベルは利得[P1/P2/P3]。パラノイド探索は「敵全員が結託してP1を潰しにくる」と仮定する`,
    { v: ["g0"] },
  );
  const known = new Map<number, number>();
  const distMap = (): Record<string, number | null> => {
    const out: Record<string, number | null> = {};
    for (const [i, v] of known) out[`g${i}`] = v;
    return out;
  };
  // パラノイド値: P1は最大化、P2/P3はP1の利得を最小化
  const paranoid = (i: number, depth: number): number => {
    if (depth === 3) {
      known.set(i, PARANOID_LEAVES[i - 7][0]);
      return PARANOID_LEAVES[i - 7][0];
    }
    const l = paranoid(2 * i + 1, depth + 1);
    const r = paranoid(2 * i + 2, depth + 1);
    const val = depth === 0 ? Math.max(l, r) : Math.min(l, r);
    known.set(i, val);
    sim.f(
      depth === 0
        ? `根(P1): 左=${l}、右=${r}。結託を仮定した最悪ケース同士を比べて大きい方=${val}を選ぶ`
        : `g${i}(P${depth + 1}手番): 子のP1利得は${l}と${r}。パラノイド仮定ではP${depth + 1}はP1を潰す方=${val}を選ぶとみなす`,
      { v: [`g${i}`], checking: [`e${i}_${2 * i + 1}`, `e${i}_${2 * i + 2}`], dist: distMap() },
    );
    return val;
  };
  const pVal = paranoid(0, 0);
  const pChoice = known.get(1)! >= known.get(2)! ? "左" : "右";
  // max^n: 各自が自分の利得を最大化
  const maxn = (i: number, depth: number): [number, number, number] => {
    if (depth === 3) return PARANOID_LEAVES[i - 7];
    const l = maxn(2 * i + 1, depth + 1);
    const r = maxn(2 * i + 2, depth + 1);
    return l[depth] >= r[depth] ? l : r;
  };
  const maxnLeft = maxn(1, 1);
  const maxnRight = maxn(2, 1);
  sim.f(
    `比較(max^n): 各自が自分の利得だけを最大化すると、左枝の結果は[${maxnLeft.join(",")}]、右枝は[${maxnRight.join(",")}]。P2/P3は自分の得を優先するので、左枝でもP1は${maxnLeft[0]}を得られる`,
    { v: ["g1", "g2"], dist: distMap() },
  );
  sim.f(
    `結論: パラノイド探索は${pChoice}枝を選び保証値=${pVal}。左枝はmax^nならP1=${maxnLeft[0]}だが、結託されるとP1=${known.get(1)}まで落ちる。安全側に倒す代わりに、敵が利己的なだけなら機会を逃す`,
    { s: ["g0", pChoice === "左" ? "g1" : "g2"], dist: distMap() },
  );
  return sim.frames;
}

// ===========================================================================
// 15. PBFT
// ===========================================================================

const PBFT_N = 4;
const PBFT_F = 1;
const PBFT_DATASET = ds(
  [
    ["C", "クライアント", 0.08, 0.5],
    ["R0", "R0(プライマリ)", 0.42, 0.16],
    ["R1", "R1", 0.42, 0.84],
    ["R2", "R2", 0.82, 0.16],
    ["R3", "R3(ビザンチン)", 0.82, 0.84],
  ],
  [
    ["eCR0", "C", "R0"],
    ["eR0R1", "R0", "R1"], ["eR0R2", "R0", "R2"], ["eR0R3", "R0", "R3"],
    ["eR1R2", "R1", "R2"], ["eR1R3", "R1", "R3"], ["eR2R3", "R2", "R3"],
    ["eR1C", "R1", "C"], ["eR2C", "R2", "C"], ["eR3C", "R3", "C"],
  ],
  true,
);

function pbftSteps(): GraphFrame[] {
  const sim = new Sim(PBFT_DATASET);
  const quorum = 2 * PBFT_F + 1;
  let messages = 0;
  sim.f(
    `初期状態: レプリカn=${PBFT_N}台、うち最大f=${PBFT_F}台がビザンチン(任意の嘘をつく)。合意には2f+1=${quorum}台の一致が必要で、クォーラム同士は必ず${2 * quorum - PBFT_N}台以上重なる`,
    { v: ["R0", "R1", "R2", "R3"] },
  );
  messages += 1;
  sim.f(`クライアントが「x=1に設定」をプライマリR0へ依頼(メッセージ累計=${messages})`, {
    v: ["C", "R0"],
    tree: ["eCR0"],
  });
  messages += PBFT_N - 1;
  sim.f(
    `Pre-prepare: R0が連番1を割り当てて全バックアップへ配布(${PBFT_N - 1}通、累計=${messages})。R3は別の値を主張する嘘のPrepareを送るつもりだ`,
    { v: ["R0"], tree: ["eR0R1", "eR0R2", "eR0R3"], labels: { eR0R1: "seq=1", eR0R2: "seq=1", eR0R3: "seq=1" } },
  );
  // Prepare: バックアップが互いに送る。R3は嘘の値。
  const prepareVotes = new Map<string, number>([["x=1", 1]]); // プライマリ分
  prepareVotes.set("x=1", prepareVotes.get("x=1")! + 2); // R1,R2の正直な票
  prepareVotes.set("x=999", 1); // R3の嘘
  messages += (PBFT_N - 1) * (PBFT_N - 1);
  sim.f(
    `Prepare: バックアップ同士で投票を交換(${(PBFT_N - 1) * (PBFT_N - 1)}通、累計=${messages})。「x=1」は${prepareVotes.get("x=1")}票で2f+1=${quorum}に到達、「x=999」(R3の嘘)は${prepareVotes.get("x=999")}票だけ。R0,R1,R2はprepared状態になる`,
    {
      v: ["R1", "R2"],
      checking: ["eR1R2", "eR0R1", "eR0R2"],
      rejected: ["eR1R3", "eR2R3"],
      labels: { eR1R3: "x=999", eR2R3: "x=999" },
    },
  );
  messages += PBFT_N * (PBFT_N - 1);
  sim.f(
    `Commit: preparedになった${quorum}台が互いにCommitを送る(${PBFT_N * (PBFT_N - 1)}通の枠、累計=${messages})。2f+1=${quorum}台のCommitが集まれば、どの正直なレプリカも同じ順序で実行することが保証される`,
    { v: ["R0", "R1", "R2"], tree: ["eR0R1", "eR0R2", "eR1R2"] },
  );
  const replies = ["x=1", "x=1", "x=999"]; // R1,R2,R3
  const matchCount = replies.filter((r) => r === "x=1").length;
  messages += replies.length;
  sim.f(
    `Reply: クライアントへ返信が${replies.length}通届く(累計=${messages})。うち「x=1」が${matchCount}通で、f+1=${PBFT_F + 1}通の一致を確認できたので結果を確定する。R3の嘘の返信は少数派として無視される`,
    {
      s: ["C"],
      tree: ["eR1C", "eR2C"],
      rejected: ["eR3C"],
      labels: { eR1C: "x=1", eR2C: "x=1", eR3C: "x=999" },
    },
  );
  sim.f(
    `結論: ビザンチン${PBFT_F}台がいても「x=1」で合意・実行完了。総メッセージ=${messages}通。n=3f+1=${3 * PBFT_F + 1}台が必要なのは、クォーラムの重なり(${2 * quorum - PBFT_N}台)に必ず正直なレプリカが含まれるため`,
    { s: ["C", "R0", "R1", "R2"], tree: ["eR0R1", "eR0R2", "eR1R2"] },
  );
  return sim.frames;
}

// ===========================================================================
// 16. パーソナライズドPageRank
// ===========================================================================

const PPR_NODES = ["S", "A", "B", "C", "D", "E"];
const PPR_EDGES: [string, string][] = [
  ["S", "A"], ["S", "B"], ["A", "C"], ["B", "C"], ["C", "A"], ["C", "D"], ["D", "B"], ["E", "D"],
];
const PPR_SEED = "S";
const PPR_ALPHA = 0.85;
const PPR_DATASET = ds(
  [
    ["S", "S(種)", 0.12, 0.5],
    ["A", "A", 0.42, 0.18],
    ["B", "B", 0.42, 0.82],
    ["C", "C", 0.72, 0.5],
    ["D", "D", 0.9, 0.82],
    ["E", "E", 0.9, 0.18],
  ],
  PPR_EDGES.map(([a, b]): EdgeDef => [`e${a}${b}`, a, b]),
  true,
);

function personalizedPagerankSteps(): GraphFrame[] {
  const sim = new Sim(PPR_DATASET);
  const outDeg = new Map<string, number>(PPR_NODES.map((n) => [n, 0]));
  for (const [a] of PPR_EDGES) outDeg.set(a, outDeg.get(a)! + 1);
  let rank = new Map<string, number>(PPR_NODES.map((n) => [n, n === PPR_SEED ? 1 : 0]));
  const distMap = (): Record<string, number | null> => {
    const out: Record<string, number | null> = {};
    for (const n of PPR_NODES) out[n] = r4(rank.get(n)!);
    return out;
  };
  sim.f(
    `初期状態: 種ノード${PPR_SEED}に確率1を置く。減衰係数α=${PPR_ALPHA}でリンクを辿り、確率${r2(1 - PPR_ALPHA)}で必ず種${PPR_SEED}へ戻る(通常PageRankとの違い)`,
    { s: [PPR_SEED], dist: distMap() },
  );
  let iter = 0;
  let delta = Infinity;
  while (delta > 0.001 && iter < 40) {
    const next = new Map<string, number>(PPR_NODES.map((n) => [n, n === PPR_SEED ? 1 - PPR_ALPHA : 0]));
    for (const [a, b] of PPR_EDGES) {
      next.set(b, next.get(b)! + (PPR_ALPHA * rank.get(a)!) / outDeg.get(a)!);
    }
    delta = PPR_NODES.reduce((acc, n) => acc + Math.abs(next.get(n)! - rank.get(n)!), 0);
    rank = next;
    iter++;
    if (iter <= 3 || delta <= 0.001) {
      sim.f(
        `反復${iter}: r ← (1-α)e_S + α·Pᵀr を適用。変化量(L1)=${delta.toFixed(5)}。現在の順位は ${[...PPR_NODES].sort((a, b) => rank.get(b)! - rank.get(a)!).map((n) => `${n}=${r3(rank.get(n)!)}`).join(" > ")}`,
        { v: [PPR_SEED], checking: PPR_EDGES.map(([a, b]) => `e${a}${b}`), dist: distMap() },
      );
      sim.resetEdges();
    }
  }
  const sorted = [...PPR_NODES].sort((a, b) => rank.get(b)! - rank.get(a)!);
  const sum = PPR_NODES.reduce((acc, n) => acc + rank.get(n)!, 0);
  sim.f(
    `結論: ${iter}反復で変化量${delta.toFixed(5)}<0.001に収束。種${PPR_SEED}からの近さ順は ${sorted.map((n) => `${n}=${r4(rank.get(n)!)}`).join(" > ")}(合計=${r4(sum)})。種から辿れないEは0のまま`,
    { s: sorted.slice(0, 3), dist: distMap() },
  );
  return sim.frames;
}

// ===========================================================================
// 17. φ増加型故障検知器
// ===========================================================================

const PHI_INTERVALS_MS = [980, 1020, 990, 1010, 1005, 995, 1030, 970, 1000, 1015];
const PHI_THRESHOLD = 8;
const PHI_DATASET = ds(
  [
    ["M", "監視ノード", 0.16, 0.5],
    ["A", "ノードA", 0.82, 0.16],
    ["B", "ノードB", 0.82, 0.5],
    ["C", "ノードC", 0.82, 0.84],
  ],
  [
    ["eAM", "A", "M"], ["eBM", "B", "M"], ["eCM", "C", "M"],
  ],
  true,
);
/** 標準正規分布の上側確率(誤差関数の近似)。 */
function normalTail(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const poly = t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  const tail = Math.exp(-(z * z) / 2) / Math.sqrt(2 * Math.PI) * poly;
  return z >= 0 ? tail : 1 - tail;
}

function phiAccrualSteps(): GraphFrame[] {
  const sim = new Sim(PHI_DATASET);
  const mean = PHI_INTERVALS_MS.reduce((a, b) => a + b, 0) / PHI_INTERVALS_MS.length;
  const variance = PHI_INTERVALS_MS.reduce((a, b) => a + (b - mean) ** 2, 0) / PHI_INTERVALS_MS.length;
  const std = Math.sqrt(variance);
  // ばらつきが小さすぎるとφが跳ね上がるため、実運用同様に最小標準偏差を設ける
  const effStd = Math.max(std, 100);
  sim.f(
    `初期状態: Aのハートビート間隔${PHI_INTERVALS_MS.length}回分から平均=${r2(mean)}ms、標準偏差=${r2(std)}msを推定(実効標準偏差は下限100msで${r2(effStd)}ms)。φ=-log10(「これ以上遅れる確率」)で疑わしさを連続値で表す`,
    { v: ["M", "A"], checking: ["eAM"] },
  );
  let suspectAt = -1;
  for (let elapsed = 1000; elapsed <= 2400; elapsed += 100) {
    const z = (elapsed - mean) / effStd;
    const tail = normalTail(z);
    const phi = -Math.log10(Math.max(tail, 1e-300));
    const suspect = phi >= PHI_THRESHOLD;
    if (suspect && suspectAt < 0) suspectAt = elapsed;
    sim.f(
      `Aから最後のハートビート後${elapsed}ms経過(z=${r2(z)}): これ以上遅れる確率は約${tail.toExponential(1)}、φ=${r2(phi)}。閾値${PHI_THRESHOLD}に${suspect ? "達したので故障と判定" : "未達なのでまだ様子見"}。BとCは通常通り届いている`,
      {
        v: suspect ? ["A"] : ["M"],
        s: ["B", "C"],
        rejected: suspect ? ["eAM"] : [],
        checking: suspect ? [] : ["eAM"],
        labels: { eAM: `φ=${r2(phi)}` },
        dist: { A: r2(phi) },
      },
    );
    if (suspect) break;
  }
  sim.f(
    `結論: 経過${suspectAt}msでφが閾値${PHI_THRESHOLD}を超え、Aを故障と判定した。「何msで死んだことにするか」という固定タイムアウトではなく、間隔のばらつきに応じた疑わしさで判定できるのが利点`,
    { s: ["M", "B", "C"], rejected: ["eAM"], dist: { A: PHI_THRESHOLD } },
  );
  return sim.frames;
}

// ===========================================================================
// 18. 優先順位付き掃引法
// ===========================================================================

const PS_STATES = ["S0", "S1", "S2", "S3", "S4", "G"];
const PS_GAMMA = 0.9;
const PS_DATASET = ds(
  PS_STATES.map((s, i): NodeDef => [s, s === "G" ? "G(目標)" : s, 0.08 + 0.17 * i, 0.5]),
  PS_STATES.slice(0, -1).map((s, i): EdgeDef => [`e${i}`, s, PS_STATES[i + 1]]),
  true,
);

function prioritizedSweepingSteps(): GraphFrame[] {
  const sim = new Sim(PS_DATASET);
  const V = new Map<string, number>(PS_STATES.map((s) => [s, 0]));
  // モデル: Si --右--> S(i+1)、S4->Gで報酬1。先行状態も記録済みとする。
  const reward = (s: string): number => (s === "S4" ? 1 : 0);
  const succ = (s: string): string => PS_STATES[PS_STATES.indexOf(s) + 1];
  const distMap = (): Record<string, number | null> => {
    const out: Record<string, number | null> = {};
    for (const s of PS_STATES) out[s] = r3(V.get(s)!);
    return out;
  };
  sim.f(
    `初期状態: 一列の状態S0〜S4と目標G(γ=${PS_GAMMA})。S4→Gで報酬1、他は0。遷移モデルと先行状態は学習済みで、全V=0`,
    { v: ["S0"], s: ["G"], dist: distMap() },
  );
  // 優先度キュー(最大ヒープを配列で代用)
  const queue: { state: string; priority: number }[] = [];
  const pushQ = (state: string, priority: number): void => {
    const ex = queue.find((q) => q.state === state);
    if (ex) ex.priority = Math.max(ex.priority, priority);
    else queue.push({ state, priority });
    queue.sort((a, b) => b.priority - a.priority);
  };
  // 経験: S4->G, r=1 を観測
  const tdError = Math.abs(reward("S4") + PS_GAMMA * V.get("G")! - V.get("S4")!);
  pushQ("S4", tdError);
  sim.f(
    `経験S4→G(報酬1)を観測: TD誤差=|1+${PS_GAMMA}×0-0|=${r3(tdError)}と大きいので、S4を優先度${r3(tdError)}でキューに入れる`,
    { v: ["S4"], checking: ["e4"], dist: distMap() },
  );
  let backups = 0;
  while (queue.length > 0) {
    const { state, priority } = queue.shift()!;
    const oldV = V.get(state)!;
    const newV = reward(state) + PS_GAMMA * V.get(succ(state))!;
    V.set(state, newV);
    backups++;
    const idx = PS_STATES.indexOf(state);
    const pred = idx > 0 ? PS_STATES[idx - 1] : null;
    let predMsg = "先行状態なし";
    if (pred) {
      const pErr = Math.abs(reward(pred) + PS_GAMMA * V.get(state)! - V.get(pred)!);
      if (pErr > 0.001) {
        pushQ(pred, pErr);
        predMsg = `先行状態${pred}のTD誤差が${r3(pErr)}に増えたので優先度付きでキューへ`;
      }
    }
    sim.f(
      `バックアップ${backups}回目: 優先度最大の${state}(優先度${r3(priority)})を更新 V=${r3(oldV)}→${r3(newV)}。${predMsg}。キュー=[${queue.map((q) => `${q.state}:${r3(q.priority)}`).join(",")}]`,
      { v: [state], tree: [`e${idx}`], dist: distMap() },
    );
  }
  sim.f(
    `結論: バックアップ${backups}回でV=[${PS_STATES.slice(0, 5).map((s) => `${s}=${r3(V.get(s)!)}`).join(", ")}]に収束。価値の変化が大きい所から伝播させるので、全状態を何周も掃く価値反復(この並び順では約25回)よりずっと少ない`,
    { s: PS_STATES, tree: ["e0", "e1", "e2", "e3", "e4"], dist: distMap() },
  );
  return sim.frames;
}

// ===========================================================================
// 19. 手続き型クエスト生成(グラフ文法)
// ===========================================================================

const QUEST_SEED = 42;
const QUEST_DATASET = ds(
  [
    ["Q", "クエスト", 0.5, 0.08],
    ["NPC", "NPCに話す", 0.14, 0.34],
    ["T", "現地へ移動", 0.38, 0.34],
    ["D", "敵を倒す", 0.62, 0.34],
    ["COL", "アイテム収集", 0.86, 0.34],
    ["RET", "報告に戻る", 0.38, 0.72],
    ["REW", "報酬", 0.68, 0.72],
  ],
  [
    ["eQNPC", "Q", "NPC"], ["eQT", "Q", "T"], ["eTD", "T", "D"], ["eTCOL", "T", "COL"],
    ["eDCOL", "D", "COL"], ["eCOLRET", "COL", "RET"], ["eRETREW", "RET", "REW"],
    ["eNPCT", "NPC", "T"],
  ],
  true,
);

function questGenerationSteps(): GraphFrame[] {
  const sim = new Sim(QUEST_DATASET);
  const rng = mulberry32(QUEST_SEED);
  sim.f(
    `初期状態: 開始記号「クエスト」1つから、グラフ文法の書き換え規則でクエスト木を展開する(シード=${QUEST_SEED}で再現可能)`,
    { v: ["Q"] },
  );
  // 規則1: クエスト -> NPCに話す + 現地へ移動 + 収集 + 報告 + 報酬
  const deps: [string, string][] = [["NPC", "T"], ["T", "COL"], ["COL", "RET"], ["RET", "REW"]];
  const xp = new Map<string, number>([["NPC", 5], ["T", 10], ["COL", 20], ["RET", 10], ["REW", 50]]);
  sim.f(
    `規則「クエスト→話す+移動+収集+報告+報酬」を適用: 5つのサブ目標が生まれ、依存辺が${deps.length}本張られた`,
    { v: ["NPC", "T", "COL", "RET", "REW"], tree: ["eQNPC", "eQT"] },
  );
  // 規則2: 収集の前に戦闘を挟むか、乱数で決める
  const roll = rng();
  const withBattle = roll < 0.7;
  if (withBattle) {
    deps.splice(1, 1, ["T", "D"], ["D", "COL"]);
    xp.set("D", 30);
  }
  sim.f(
    `規則選択: 乱数=${r3(roll)}${withBattle ? "<0.7なので「収集の前に敵を倒す」を挿入し、依存は移動→戦闘→収集に変わった" : ">=0.7なので戦闘なしの平和なクエストになった"}`,
    { v: withBattle ? ["D"] : ["COL"], tree: withBattle ? ["eTD", "eDCOL"] : ["eTCOL"] },
  );
  // 報酬の微調整も乱数で
  const bonus = Math.floor(rng() * 20);
  xp.set("REW", xp.get("REW")! + bonus);
  sim.f(`報酬調整: 乱数でボーナス+${bonus}XPが付き、報酬は${xp.get("REW")}XPになった`, {
    v: ["REW"],
    dist: Object.fromEntries([...xp.entries()]),
  });
  // トポロジカルソート(Kahn)で実行順を決め、循環がないか検査
  const nodes = [...xp.keys()];
  const indeg = new Map<string, number>(nodes.map((n) => [n, 0]));
  for (const [, b] of deps) indeg.set(b, indeg.get(b)! + 1);
  const ready = nodes.filter((n) => indeg.get(n) === 0);
  const order: string[] = [];
  while (ready.length > 0) {
    const n = ready.shift()!;
    order.push(n);
    for (const [a, b] of deps) {
      if (a === n) {
        indeg.set(b, indeg.get(b)! - 1);
        if (indeg.get(b) === 0) ready.push(b);
      }
    }
    sim.f(
      `実行順の決定(Kahn法): 入次数0の${n}を次に実行できる。確定順=[${order.join(" → ")}]、残り${nodes.length - order.length}個`,
      { s: [...order], dist: Object.fromEntries([...xp.entries()]) },
    );
  }
  const totalXp = [...xp.values()].reduce((a, b) => a + b, 0);
  const acyclic = order.length === nodes.length;
  sim.f(
    `結論: 生成クエストの実行順=[${order.join(" → ")}]、総XP=${totalXp}(${[...xp.entries()].map(([k, v]) => `${k}=${v}`).join("+")})、循環なし=${acyclic}。文法で構造を保証しつつ、乱数で毎回少し違うクエストになる`,
    {
      s: ["Q", ...order],
      tree: ["eQNPC", "eNPCT", ...(withBattle ? ["eTD", "eDCOL"] : ["eTCOL"]), "eCOLRET", "eRETREW"],
      dist: Object.fromEntries([...xp.entries()]),
    },
  );
  return sim.frames;
}

// ===========================================================================
// 20. 証明数探索
// ===========================================================================

// 根OR -> AND a,b -> OR a1,a2,b1,b2 -> 葉8枚。葉の真理値(評価して初めて分かる)。
const PN_LEAF_TRUTH: boolean[] = [false, true, false, true, true, false, false, true];
const PN_DATASET = binaryTreeDataset("p", 3, PN_LEAF_TRUTH.map(() => "?"), true);

function proofNumberSteps(): GraphFrame[] {
  const sim = new Sim(PN_DATASET);
  type Status = "unknown" | "proven" | "disproven";
  const status = new Map<number, Status>();
  for (let i = 0; i < 15; i++) status.set(i, "unknown");
  const revealed = new Set<number>();
  // pn/dn を再帰計算。OR: pn=min, dn=sum / AND: pn=sum, dn=min
  const pnDn = (i: number, depth: number): [number, number] => {
    const st = status.get(i)!;
    if (st === "proven") return [0, Infinity];
    if (st === "disproven") return [Infinity, 0];
    if (depth === 3) return [1, 1];
    const [lp, ld] = pnDn(2 * i + 1, depth + 1);
    const [rp, rd] = pnDn(2 * i + 2, depth + 1);
    return depth % 2 === 0 ? [Math.min(lp, rp), ld + rd] : [lp + rp, Math.min(ld, rd)];
  };
  const fmt = (x: number): string => (x === Infinity ? "∞" : String(x));
  const distMap = (): Record<string, number | null> => {
    const out: Record<string, number | null> = {};
    for (let i = 0; i < 15; i++) {
      const depth = Math.floor(Math.log2(i + 1));
      const [pn] = pnDn(i, depth);
      out[`p${i}`] = pn === Infinity ? 99 : pn;
    }
    return out;
  };
  sim.f(
    `初期状態: 根はOR(攻撃側の手番)、次はAND(防御側)、その次はOR、葉は未評価。証明数pn=証明に必要な葉の最小数、反証数dn=反証に必要な葉の最小数。根はpn=${fmt(pnDn(0, 0)[0])}、dn=${fmt(pnDn(0, 0)[1])}`,
    { v: ["p0"], dist: distMap() },
  );
  let expansions = 0;
  while (pnDn(0, 0)[0] > 0 && pnDn(0, 0)[1] > 0 && expansions < 8) {
    // 最も証明しやすい葉を選ぶ: ORではpn最小の子、ANDではdn最小の子
    let cur = 0;
    let depth = 0;
    const pathTaken = [0];
    while (depth < 3) {
      const l = 2 * cur + 1;
      const r = 2 * cur + 2;
      const [lp, ld] = pnDn(l, depth + 1);
      const [rp, rd] = pnDn(r, depth + 1);
      cur = depth % 2 === 0 ? (lp <= rp ? l : r) : ld <= rd ? l : r;
      depth++;
      pathTaken.push(cur);
    }
    expansions++;
    const truth = PN_LEAF_TRUTH[cur - 7];
    status.set(cur, truth ? "proven" : "disproven");
    revealed.add(cur);
    // 内部ノードの確定を伝播
    for (let i = 6; i >= 0; i--) {
      const d = Math.floor(Math.log2(i + 1));
      const [pn, dn] = pnDn(i, d);
      if (pn === 0) status.set(i, "proven");
      else if (dn === 0) status.set(i, "disproven");
    }
    const [rootPn, rootDn] = pnDn(0, 0);
    sim.f(
      `展開${expansions}回目: 最も証明しやすい経路 ${pathTaken.map((i) => `p${i}`).join("→")} の葉を評価 → ${truth ? "証明できた(pn=0)" : "反証された(dn=0)"}。根はpn=${fmt(rootPn)}、dn=${fmt(rootDn)}に更新`,
      {
        v: pathTaken.map((i) => `p${i}`),
        s: [...revealed].filter((i) => status.get(i) === "proven").map((i) => `p${i}`),
        checking: pathTaken.slice(1).map((c, k) => `e${pathTaken[k]}_${c}`),
        dist: distMap(),
      },
    );
    sim.resetEdges();
  }
  const [rootPn, rootDn] = pnDn(0, 0);
  sim.f(
    `結論: 葉評価${expansions}回で根のpn=${fmt(rootPn)}、dn=${fmt(rootDn)}となり${rootPn === 0 ? "根が証明された(攻撃側の勝ちが確定)" : "根が反証された"}。全8葉を読まず、証明に効く葉だけを優先して読んだ`,
    { s: ["p0"], dist: distMap() },
  );
  return sim.frames;
}

// ===========================================================================
// 21. Prototype
// ===========================================================================

const PROTOTYPE_DATASET = ds(
  [
    ["REG", "レジストリ", 0.14, 0.5],
    ["PC", "円Prototype", 0.46, 0.22],
    ["PR", "矩形Prototype", 0.46, 0.78],
    ["C1", "円クローン1", 0.84, 0.1],
    ["C2", "円クローン2", 0.84, 0.38],
    ["R1", "矩形クローン1", 0.84, 0.78],
  ],
  [
    ["eREGPC", "REG", "PC"], ["eREGPR", "REG", "PR"],
    ["ePCC1", "PC", "C1"], ["ePCC2", "PC", "C2"], ["ePRR1", "PR", "R1"],
  ],
  true,
);

function prototypeSteps(): GraphFrame[] {
  const sim = new Sim(PROTOTYPE_DATASET);
  type Shape = { kind: string; color: string; points: number[] };
  const registry = new Map<string, Shape>();
  const deepClone = (s: Shape): Shape => ({ kind: s.kind, color: s.color, points: [...s.points] });
  registry.set("circle", { kind: "円", color: "赤", points: [0, 0, 10] });
  registry.set("rect", { kind: "矩形", color: "青", points: [0, 0, 20, 5] });
  sim.f(
    `初期状態: レジストリにPrototypeを${registry.size}個登録(円: 赤・半径10、矩形: 青・20×5)。生成はコンストラクタではなく複製で行う`,
    { v: ["REG", "PC", "PR"], tree: ["eREGPC", "eREGPR"] },
  );
  const clones = new Map<string, Shape>();
  clones.set("C1", deepClone(registry.get("circle")!));
  sim.f(`円クローン1を生成: Prototypeを深いコピーした(color=${clones.get("C1")!.color}、points=[${clones.get("C1")!.points.join(",")}])`, {
    v: ["C1"],
    tree: ["ePCC1"],
  });
  clones.set("C2", deepClone(registry.get("circle")!));
  sim.f(`円クローン2を生成: 同じPrototypeからもう1つ。クラスを増やさずに同種オブジェクトを量産できる`, {
    v: ["C2"],
    tree: ["ePCC2"],
  });
  clones.set("R1", deepClone(registry.get("rect")!));
  sim.f(`矩形クローン1を生成(color=${clones.get("R1")!.color})。生成側は具体クラスを知らなくてよい`, {
    v: ["R1"],
    tree: ["ePRR1"],
  });
  // クローンを変更してもPrototypeに影響しないこと(深いコピー)を確認
  clones.get("C1")!.color = "緑";
  clones.get("C1")!.points[2] = 99;
  const proto = registry.get("circle")!;
  const independent = proto.color === "赤" && proto.points[2] === 10 && clones.get("C2")!.points[2] === 10;
  sim.f(
    `クローン1を変更: color=緑、半径=99。Prototypeはcolor=${proto.color}、半径=${proto.points[2]}のまま、クローン2も半径=${clones.get("C2")!.points[2]}。独立性=${independent}(浅いコピーだと配列pointsを共有して全部変わってしまう)`,
    { v: ["C1"], checking: ["ePCC1", "ePCC2"] },
  );
  sim.f(
    `結論: Prototype${registry.size}個からクローン${clones.size}個を生成。最終状態は円Prototype=赤/半径10、クローン1=緑/半径99、クローン2=赤/半径10、矩形クローン1=青。複製元は不変のまま使い回せる`,
    { s: ["REG", "PC", "PR", "C1", "C2", "R1"] },
  );
  return sim.frames;
}

// ===========================================================================
// 22. Proxy
// ===========================================================================

const PROXY_DATASET = ds(
  [
    ["C", "クライアント", 0.1, 0.5],
    ["P", "Proxy", 0.42, 0.5],
    ["R", "実オブジェクト", 0.84, 0.24],
    ["CA", "キャッシュ", 0.84, 0.76],
  ],
  [
    ["eCP", "C", "P"], ["ePR", "P", "R"], ["ePCA", "P", "CA"],
  ],
  true,
);
const PROXY_REQUESTS: { user: string; arg: string }[] = [
  { user: "guest", arg: "report" },
  { user: "admin", arg: "report" },
  { user: "admin", arg: "report" },
  { user: "admin", arg: "invoice" },
  { user: "admin", arg: "invoice" },
];

function proxySteps(): GraphFrame[] {
  const sim = new Sim(PROXY_DATASET);
  let creations = 0;
  let realCalls = 0;
  let cacheHits = 0;
  let denied = 0;
  const cache = new Map<string, string>();
  sim.f(
    `初期状態: 実オブジェクトはまだ生成されていない(生成=${creations}回)。Proxyがアクセス制御・遅延生成・キャッシュを肩代わりする`,
    { v: ["C", "P"] },
  );
  for (const [i, req] of PROXY_REQUESTS.entries()) {
    if (req.user !== "admin") {
      denied++;
      sim.f(
        `要求${i + 1}: ${req.user}が「${req.arg}」を要求 → Proxyが権限なしと判定して拒否(拒否累計=${denied})。実オブジェクトには届いていない`,
        { v: ["P"], rejected: ["ePR"], dist: { R: realCalls, CA: cacheHits } },
      );
      continue;
    }
    if (cache.has(req.arg)) {
      cacheHits++;
      sim.f(
        `要求${i + 1}: adminが「${req.arg}」を要求 → キャッシュにヒット(ヒット累計=${cacheHits})。実オブジェクトは呼ばない(実呼び出し=${realCalls}回のまま)`,
        { v: ["CA"], tree: ["eCP", "ePCA"], dist: { R: realCalls, CA: cacheHits } },
      );
      continue;
    }
    if (creations === 0) {
      creations++;
      sim.f(
        `要求${i + 1}: 初めて本当に必要になったので、Proxyが実オブジェクトを遅延生成した(生成=${creations}回)`,
        { v: ["R"], tree: ["ePR"], labels: { ePR: "遅延生成" } },
      );
    }
    realCalls++;
    cache.set(req.arg, `${req.arg}の結果`);
    sim.f(
      `要求${i + 1}: adminが「${req.arg}」を要求 → 実オブジェクトへ転送(実呼び出し累計=${realCalls})し、結果をキャッシュに保存`,
      { v: ["R"], tree: ["eCP", "ePR", "ePCA"], dist: { R: realCalls, CA: cacheHits } },
    );
  }
  sim.f(
    `結論: 要求=${PROXY_REQUESTS.length}回、拒否=${denied}回、実生成=${creations}回、実呼び出し=${realCalls}回、キャッシュヒット=${cacheHits}回。クライアントは実オブジェクトと全く同じ顔のProxyだけを見ている`,
    { s: ["C", "P", "R", "CA"], dist: { R: realCalls, CA: cacheHits } },
  );
  return sim.frames;
}

// ===========================================================================
// 23. 静止探索 (Quiescence Search)
// ===========================================================================

// 局面木: standPat=その局面で手を止めた評価(MAX視点)、子=捕獲手のみ。
type QNode = { id: string; label: string; standPat: number; children: string[] };
const Q_NODES: QNode[] = [
  { id: "R", label: "根", standPat: 20, children: ["A", "B"] },
  { id: "A", label: "QxP", standPat: 120, children: ["A1"] },
  { id: "B", label: "NxP", standPat: 80, children: ["B1"] },
  { id: "A1", label: "QxQ取返し", standPat: -780, children: ["A1a"] },
  { id: "B1", label: "退避", standPat: 60, children: [] },
  { id: "A1a", label: "PxP取返し", standPat: -700, children: [] },
];
const Q_DATASET = ds(
  [
    ["R", "根(MAX)", 0.5, 0.1],
    ["A", "QxP(MIN)", 0.26, 0.38],
    ["B", "NxP(MIN)", 0.74, 0.38],
    ["A1", "取返し(MAX)", 0.26, 0.66],
    ["B1", "退避(MAX)", 0.74, 0.66],
    ["A1a", "取返し(MIN)", 0.26, 0.92],
  ],
  [
    ["eRA", "R", "A"], ["eRB", "R", "B"], ["eAA1", "A", "A1"],
    ["eBB1", "B", "B1"], ["eA1A1a", "A1", "A1a"],
  ],
  true,
);

function quiescenceSteps(): GraphFrame[] {
  const sim = new Sim(Q_DATASET);
  const byId = new Map(Q_NODES.map((n) => [n.id, n]));
  let visited = 0;
  const known = new Map<string, number>();
  const distMap = (): Record<string, number | null> => Object.fromEntries(known.entries());
  sim.f(
    `初期状態: 通常探索の深さ上限に達した根(stand-pat評価=${byId.get("R")!.standPat})。捕獲の応酬の途中で評価すると地平線効果で誤るので、捕獲手だけを静かになるまで読み続ける`,
    { v: ["R"], dist: { R: byId.get("R")!.standPat } },
  );
  sim.f(
    `地平線の罠: QxPの直後は評価${byId.get("A")!.standPat}と良く見えるが、相手の取返しがまだ読まれていない`,
    { v: ["A"], checking: ["eRA"], dist: { A: byId.get("A")!.standPat } },
  );
  const qsearch = (id: string, depth: number, alpha: number, beta: number): number => {
    visited++;
    const node = byId.get(id)!;
    const isMax = depth % 2 === 0;
    // stand-pat: 手を止める選択肢
    let best = node.standPat;
    let a = alpha;
    let b = beta;
    if (isMax) a = Math.max(a, best);
    else b = Math.min(b, best);
    for (const childId of node.children) {
      const v = qsearch(childId, depth + 1, a, b);
      if (isMax) {
        best = Math.max(best, v);
        a = Math.max(a, best);
      } else {
        best = Math.min(best, v);
        b = Math.min(b, best);
      }
      if (a >= b) break;
    }
    known.set(id, best);
    sim.f(
      `${node.label}(${id}): stand-pat=${node.standPat}と捕獲手の結果を比べて${isMax ? "最大" : "最小"}の${best}を採用(訪問${visited}局面目)`,
      { v: [id], dist: distMap() },
    );
    return best;
  };
  const rootVal = qsearch("R", 0, -Infinity, Infinity);
  const bestMove = known.get("A")! > known.get("B")! ? "QxP" : "NxP";
  sim.f(
    `結論: 静止探索の根の値=${rootVal}、最善手=${bestMove}。QxPは取返しまで読むと${known.get("A")}まで落ちることが分かり、地平線効果による大悪手を回避できた(訪問=${visited}局面、捕獲手のみ)`,
    { s: ["R", bestMove === "QxP" ? "A" : "B"], dist: distMap() },
  );
  return sim.frames;
}

// ===========================================================================
// 24. R-max法
// ===========================================================================

const RMAX_GAMMA = 0.9;
const RMAX_R = 1;
const RMAX_M = 2;
const RMAX_DATASET = ds(
  [
    ["A", "状態A", 0.16, 0.5],
    ["B", "状態B", 0.5, 0.5],
    ["C", "状態C(目標)", 0.84, 0.5],
    ["U", "未知状態s_max", 0.5, 0.12],
  ],
  [
    ["eAB", "A", "B"], ["eBC", "B", "C"], ["eAA", "A", "A"], ["eBA", "B", "A"],
    ["eAU", "A", "U"], ["eBU", "B", "U"],
  ],
  true,
);
// 真の環境: [次状態, 報酬]
const RMAX_ENV: Record<string, Record<string, [string, number]>> = {
  A: { right: ["B", 0], left: ["A", 0] },
  B: { right: ["C", 1], left: ["A", 0] },
};

function rMaxSteps(): GraphFrame[] {
  const sim = new Sim(RMAX_DATASET);
  const actions = ["right", "left"];
  const counts = new Map<string, number>();
  const model = new Map<string, [string, number]>();
  const key = (s: string, a: string): string => `${s}:${a}`;
  for (const s of ["A", "B"]) for (const a of actions) counts.set(key(s, a), 0);
  const unknownQ = RMAX_R / (1 - RMAX_GAMMA); // s_maxで報酬Rmaxを受け続ける価値
  const valueIteration = (): Map<string, number> => {
    const V = new Map<string, number>([["A", 0], ["B", 0], ["C", 0]]);
    for (let it = 0; it < 200; it++) {
      let delta = 0;
      for (const s of ["A", "B"]) {
        const q = actions.map((a) => {
          const m = model.get(key(s, a));
          return m ? m[1] + RMAX_GAMMA * V.get(m[0])! : unknownQ;
        });
        const nv = Math.max(...q);
        delta = Math.max(delta, Math.abs(nv - V.get(s)!));
        V.set(s, nv);
      }
      if (delta < 1e-9) break;
    }
    return V;
  };
  const qOf = (s: string, a: string, V: Map<string, number>): number => {
    const m = model.get(key(s, a));
    return m ? m[1] + RMAX_GAMMA * V.get(m[0])! : unknownQ;
  };
  sim.f(
    `初期状態: 状態A,Bと目標C(γ=${RMAX_GAMMA})。未知の状態行動対は「報酬Rmax=${RMAX_R}を受け続ける未知状態s_maxへ行く」と楽観的に仮定し、Q=${r2(unknownQ)}とする。m=${RMAX_M}回観測したら既知になる`,
    { v: ["A", "U"], checking: ["eAU", "eBU"], dist: { A: r2(unknownQ), B: r2(unknownQ) } },
  );
  let state = "A";
  let steps = 0;
  const allKnown = (): boolean => [...counts.values()].every((c) => c >= RMAX_M);
  while (!allKnown() && steps < 40) {
    const V = valueIteration();
    // 楽観的Q最大の行動。同点なら観測回数が少ない方。
    const sorted = [...actions].sort((x, y) => {
      const dq = qOf(state, y, V) - qOf(state, x, V);
      if (Math.abs(dq) > 1e-9) return dq;
      return counts.get(key(state, x))! - counts.get(key(state, y))!;
    });
    const action = sorted[0];
    const wasKnown = model.has(key(state, action));
    const [nextState, reward] = RMAX_ENV[state][action];
    counts.set(key(state, action), counts.get(key(state, action))! + 1);
    steps++;
    let becameKnown = false;
    if (counts.get(key(state, action))! >= RMAX_M && !wasKnown) {
      model.set(key(state, action), [nextState, reward]);
      becameKnown = true;
    }
    const V2 = valueIteration();
    sim.f(
      `ステップ${steps}: ${state}で${action}を選択(Q=${r2(qOf(state, action, V))}${wasKnown ? "、既知" : "、未知なので楽観的"}) → ${nextState}、報酬${reward}。観測回数=${counts.get(key(state, action))}/${RMAX_M}${becameKnown ? "に達し既知化。モデルが更新され価値反復をやり直す" : ""}。V(A)=${r2(V2.get("A")!)}、V(B)=${r2(V2.get("B")!)}`,
      {
        v: [state, nextState],
        checking: becameKnown ? [] : ["eAU", "eBU"],
        dist: { A: r2(V2.get("A")!), B: r2(V2.get("B")!), C: 0 },
      },
    );
    state = nextState === "C" ? "A" : nextState;
    if (nextState === "C") {
      sim.f(`目標Cに到達したのでエピソードをリセットしてAから再開(ステップ${steps}までで既知化=${model.size}/4)`, {
        s: ["C"],
        v: ["A"],
      });
    }
  }
  const V = valueIteration();
  const policy = ["A", "B"].map((s) => {
    const best = [...actions].sort((x, y) => qOf(s, y, V) - qOf(s, x, V))[0];
    return `${s}→${best}`;
  });
  sim.f(
    `結論: ${steps}ステップで全4つの状態行動対が既知化=${model.size}個。最終方策=[${policy.join(", ")}]、V(A)=${r2(V.get("A")!)}、V(B)=${r2(V.get("B")!)}。楽観的仮定が自然に未探索の行動へ誘導し、探索ボーナスなしで最適方策に到達した`,
    { s: ["A", "B", "C"], tree: ["eAB", "eBC"], rejected: ["eAU", "eBU"], dist: { A: r2(V.get("A")!), B: r2(V.get("B")!), C: 0 } },
  );
  return sim.frames;
}

// ===========================================================================
// レジストリと入力定数(verify用: 入力の共有は可、計算は共有しない)
// ===========================================================================

export const MORE_GRAPH_3_VISUALIZERS: Record<string, () => GraphFrame[]> = {
  "lazy-theta-star": lazyThetaStarSteps,
  "lease-based-distributed-lock": leaseLockSteps,
  "lock-free-linked-list-harris": harrisSteps,
  "maximum-parsimony": parsimonySteps,
  "mcs-lock": mcsSteps,
  "monitor-pattern": monitorSteps,
  "negascout-pvs": negascoutSteps,
  "null-move-pruning": nullMoveSteps,
  "null-object-pattern": nullObjectSteps,
  "object-pool-pattern": objectPoolSteps,
  "optimistic-concurrency-control": occSteps,
  "overlap-layout-consensus": olcSteps,
  "parallel-reduce": parallelReduceSteps,
  "paranoid-search": paranoidSteps,
  pbft: pbftSteps,
  "personalized-pagerank": personalizedPagerankSteps,
  "phi-accrual-failure-detector": phiAccrualSteps,
  "prioritized-sweeping": prioritizedSweepingSteps,
  "procedural-quest-generation": questGenerationSteps,
  "proof-number-search": proofNumberSteps,
  "prototype-pattern": prototypeSteps,
  "proxy-pattern": proxySteps,
  "quiescence-search": quiescenceSteps,
  "r-max-algorithm": rMaxSteps,
};

export const MORE_GRAPH_3_DATASETS: Record<string, GraphDataset> = {
  "lazy-theta-star": LAZY_THETA_DATASET,
  "lease-based-distributed-lock": LEASE_DATASET,
  "lock-free-linked-list-harris": HARRIS_DATASET,
  "maximum-parsimony": PARSIMONY_DATASET,
  "mcs-lock": MCS_DATASET,
  "monitor-pattern": MONITOR_DATASET,
  "negascout-pvs": PVS_DATASET,
  "null-move-pruning": NULLMOVE_DATASET,
  "null-object-pattern": NULLOBJ_DATASET,
  "object-pool-pattern": POOL_DATASET,
  "optimistic-concurrency-control": OCC_DATASET,
  "overlap-layout-consensus": OLC_DATASET,
  "parallel-reduce": REDUCE_DATASET,
  "paranoid-search": PARANOID_DATASET,
  pbft: PBFT_DATASET,
  "personalized-pagerank": PPR_DATASET,
  "phi-accrual-failure-detector": PHI_DATASET,
  "prioritized-sweeping": PS_DATASET,
  "procedural-quest-generation": QUEST_DATASET,
  "proof-number-search": PN_DATASET,
  "prototype-pattern": PROTOTYPE_DATASET,
  "proxy-pattern": PROXY_DATASET,
  "quiescence-search": Q_DATASET,
  "r-max-algorithm": RMAX_DATASET,
};

export const G3_INPUTS = {
  lazyTheta: { cols: LT_COLS, rows: LT_ROWS, obstacle: LT_OBSTACLE, start: LT_START, goal: LT_GOAL },
  lease: { ttl: LEASE_TTL, skew: LEASE_SKEW },
  parsimonySeqs: PARSIMONY_SEQS,
  monitorCap: MONITOR_CAP,
  pvsLeaves: PVS_LEAVES,
  nullMove: { beta: NULLMOVE_BETA, moves: NULLMOVE_MOVES, passReplies: NULLMOVE_PASS_REPLIES },
  nullObjectCalls: NULLOBJ_CALLS,
  pool: { max: POOL_MAX, events: POOL_EVENTS },
  olc: { genome: OLC_GENOME, reads: OLC_READS, minOverlap: OLC_MIN_OVERLAP },
  reduceValues: REDUCE_VALUES,
  paranoidLeaves: PARANOID_LEAVES,
  pbft: { n: PBFT_N, f: PBFT_F },
  ppr: { nodes: PPR_NODES, edges: PPR_EDGES, seed: PPR_SEED, alpha: PPR_ALPHA },
  phi: { intervals: PHI_INTERVALS_MS, threshold: PHI_THRESHOLD },
  prioritizedSweeping: { states: PS_STATES, gamma: PS_GAMMA },
  questSeed: QUEST_SEED,
  proofLeafTruth: PN_LEAF_TRUTH,
  proxyRequests: PROXY_REQUESTS,
  quiescenceNodes: Q_NODES,
  rmax: { gamma: RMAX_GAMMA, rMax: RMAX_R, m: RMAX_M, env: RMAX_ENV },
};
