import { GRAPH_EXTRA_DATASETS, GRAPH_EXTRA_VISUALIZERS } from "./graph-extra-visualizers.ts";
import { MORE_GRAPH_1_DATASETS, MORE_GRAPH_1_VISUALIZERS } from "./more-graph-1-visualizers.ts";
import { MORE_GRAPH_2_DATASETS, MORE_GRAPH_2_VISUALIZERS } from "./more-graph-2-visualizers.ts";
import { MORE_GRAPH_3_DATASETS, MORE_GRAPH_3_VISUALIZERS } from "./more-graph-3-visualizers.ts";
import { MORE_GRAPH_4_DATASETS, MORE_GRAPH_4_VISUALIZERS } from "./more-graph-4-visualizers.ts";
import { ZUKAN4_B05_DATASETS, ZUKAN4_B05_VISUALIZERS } from "./zukan4-b05-visualizers.ts";
import { ZUKAN4_B06_DATASETS, ZUKAN4_B06_VISUALIZERS } from "./zukan4-b06-visualizers.ts";

export type GraphNodeState = "idle" | "visited" | "settled";
export type GraphEdgeState =
  "idle" | "checking" | "relaxed" | "rejected" | "tree";

export type GraphNode = {
  id: string;
  label: string;
  /** 0〜1に正規化した座標。描画側でcanvasサイズに合わせて拡大する。 */
  x: number;
  y: number;
};

export type GraphEdge = {
  id: string;
  from: string;
  to: string;
  weight: number;
};

export type GraphFrame = {
  nodeStates: Record<string, GraphNodeState>;
  edgeStates: Record<string, GraphEdgeState>;
  /** 頂点ごとの現在の距離(ベルマン・フォード法のみ使用)。未対応のアルゴリズムでは空オブジェクト。 */
  distances: Record<string, number | null>;
  /** 辺の表示ラベルを動的に上書きする(最大流アルゴリズムの「流量/容量」表示用)。未設定の辺は既定のweight表示のまま。 */
  edgeLabels?: Record<string, string>;
  description: string;
};

const NODE_IDS = ["A", "B", "C", "D", "E", "F"];

function circleLayout(ids: string[]): GraphNode[] {
  const n = ids.length;
  return ids.map((id, i) => {
    const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
    return {
      id,
      label: id,
      x: 0.5 + 0.4 * Math.cos(angle),
      y: 0.5 + 0.42 * Math.sin(angle),
    };
  });
}

/**
 * 負の辺(D→E: -3)を1本含む有向グラフ。ダイクストラ法では正しく解けない例として使う。
 * content/algorithms/bellman-ford.md の説明文と対応させている。
 */
export const SHORTEST_PATH_NODES: GraphNode[] = circleLayout(NODE_IDS);
export const SHORTEST_PATH_START = "A";
export const SHORTEST_PATH_EDGES: GraphEdge[] = [
  { id: "AB", from: "A", to: "B", weight: 6 },
  { id: "AC", from: "A", to: "C", weight: 3 },
  { id: "CB", from: "C", to: "B", weight: 2 },
  { id: "BD", from: "B", to: "D", weight: 1 },
  { id: "CD", from: "C", to: "D", weight: 5 },
  { id: "DE", from: "D", to: "E", weight: -3 },
  { id: "CE", from: "C", to: "E", weight: 7 },
  { id: "EF", from: "E", to: "F", weight: 2 },
  { id: "DF", from: "D", to: "F", weight: 8 },
];

/** 最小全域木(プリム法・クラスカル法)用の無向グラフ。全辺が正の重みを持つ。 */
export const MST_NODES: GraphNode[] = circleLayout(NODE_IDS);
export const MST_EDGES: GraphEdge[] = [
  { id: "AB", from: "A", to: "B", weight: 4 },
  { id: "AC", from: "A", to: "C", weight: 3 },
  { id: "BC", from: "B", to: "C", weight: 2 },
  { id: "BD", from: "B", to: "D", weight: 5 },
  { id: "CD", from: "C", to: "D", weight: 6 },
  { id: "CE", from: "C", to: "E", weight: 7 },
  { id: "DE", from: "D", to: "E", weight: 1 },
  { id: "DF", from: "D", to: "F", weight: 8 },
  { id: "EF", from: "E", to: "F", weight: 3 },
];

function initNodeStates(
  nodes: GraphNode[],
  value: GraphNodeState,
): Record<string, GraphNodeState> {
  const states: Record<string, GraphNodeState> = {};
  nodes.forEach((n) => {
    states[n.id] = value;
  });
  return states;
}

function initEdgeStates(
  edges: GraphEdge[],
  value: GraphEdgeState,
): Record<string, GraphEdgeState> {
  const states: Record<string, GraphEdgeState> = {};
  edges.forEach((e) => {
    states[e.id] = value;
  });
  return states;
}

function initDistances(
  nodes: GraphNode[],
  start: string,
): Record<string, number | null> {
  const distances: Record<string, number | null> = {};
  nodes.forEach((n) => {
    distances[n.id] = n.id === start ? 0 : null;
  });
  return distances;
}

/**
 * ベルマン・フォード法のステップ列を生成する。
 * 全辺を頂点数-1回繰り返し緩和し、負の辺(D→E)があっても正しく最短距離が求まる様子を可視化する。
 */
export function bellmanFordSteps(): GraphFrame[] {
  const nodes = SHORTEST_PATH_NODES;
  const edges = SHORTEST_PATH_EDGES;
  const start = SHORTEST_PATH_START;
  const dist = initDistances(nodes, start);
  const nodeStates = initNodeStates(nodes, "idle");
  nodeStates[start] = "settled";
  const edgeStates = initEdgeStates(edges, "idle");

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: { ...dist },
      description: `初期状態(開始頂点${start}の距離を0、他を∞に設定)`,
    },
  ];

  const passCount = nodes.length - 1;
  for (let pass = 1; pass <= passCount; pass++) {
    let changedInPass = false;
    for (const edge of edges) {
      edgeStates[edge.id] = "checking";
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: { ...dist },
        description: `[パス${pass}/${passCount}] 辺${edge.from}→${edge.to}(重み${edge.weight})を緩和できるか検査`,
      });

      const fromDist = dist[edge.from];
      const candidate = fromDist === null ? null : fromDist + edge.weight;
      if (
        candidate !== null &&
        (dist[edge.to] === null || candidate < dist[edge.to]!)
      ) {
        dist[edge.to] = candidate;
        edgeStates[edge.id] = "relaxed";
        nodeStates[edge.to] = "visited";
        changedInPass = true;
        frames.push({
          nodeStates: { ...nodeStates },
          edgeStates: { ...edgeStates },
          distances: { ...dist },
          description: `緩和成功: dist[${edge.to}] を ${candidate} に更新`,
        });
      } else {
        edgeStates[edge.id] = "idle";
      }
    }
    if (!changedInPass) {
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: { ...dist },
        description: `[パス${pass}/${passCount}] 更新なし(既に収束)`,
      });
      break;
    }
  }

  nodes.forEach((n) => {
    nodeStates[n.id] = dist[n.id] !== null ? "settled" : "idle";
  });
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: { ...dist },
    description:
      "計算完了(負の閉路は検出されませんでした。負の辺があっても正しい最短距離が求まった)",
  });

  return frames;
}

function otherEnd(edge: GraphEdge, nodeId: string): string {
  return edge.from === nodeId ? edge.to : edge.from;
}

/**
 * プリム法のステップ列を生成する。
 * 木に含まれる頂点集合を1つずつ広げ、木と外側を結ぶ最小コストの辺を毎回選ぶ。
 */
export function primSteps(): GraphFrame[] {
  const nodes = MST_NODES;
  const edges = MST_EDGES;
  const start = nodes[0].id;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const inTree = new Set<string>([start]);
  nodeStates[start] = "settled";

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `頂点${start}を初期頂点として木に追加`,
    },
  ];

  const adjacency = (nodeId: string) =>
    edges.filter((e) => e.from === nodeId || e.to === nodeId);

  while (inTree.size < nodes.length) {
    const candidates = [...inTree].flatMap((nodeId) =>
      adjacency(nodeId).filter((e) => !inTree.has(otherEnd(e, nodeId))),
    );

    const highlightEdges = { ...edgeStates };
    for (const e of candidates) highlightEdges[e.id] = "checking";
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: highlightEdges,
      distances: {},
      description: `木と外側を結ぶ${candidates.length}本の辺のコストを比較`,
    });

    const best = candidates.reduce((min, e) =>
      e.weight < min.weight ? e : min,
    );
    edgeStates[best.id] = "tree";
    const fromInTree = inTree.has(best.from) ? best.from : best.to;
    const newNode = otherEnd(best, fromInTree);
    inTree.add(newNode);
    nodeStates[newNode] = "settled";

    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `最小コストの辺${best.from}-${best.to}(重み${best.weight})を採用し、頂点${newNode}を木に追加`,
    });
  }

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: "最小全域木が完成",
  });

  return frames;
}

/**
 * クラスカル法のステップ列を生成する。
 * 辺をコストの小さい順に見ていき、Union-Findで閉路ができないか判定しながら採用する。
 */
export function kruskalSteps(): GraphFrame[] {
  const nodes = MST_NODES;
  const sortedEdges = [...MST_EDGES].sort((a, b) => a.weight - b.weight);
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(MST_EDGES, "idle");

  const parent = new Map<string, string>();
  nodes.forEach((n) => parent.set(n.id, n.id));
  const find = (id: string): string => {
    let root = id;
    while (parent.get(root) !== root) root = parent.get(root)!;
    return root;
  };
  const union = (a: string, b: string) => parent.set(find(a), find(b));

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `辺をコストの小さい順にソート: ${sortedEdges.map((e) => `${e.from}-${e.to}(${e.weight})`).join(", ")}`,
    },
  ];

  let adopted = 0;
  for (const edge of sortedEdges) {
    edgeStates[edge.id] = "checking";
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `辺${edge.from}-${edge.to}(重み${edge.weight})を検討`,
    });

    if (find(edge.from) !== find(edge.to)) {
      union(edge.from, edge.to);
      edgeStates[edge.id] = "tree";
      nodeStates[edge.from] = "settled";
      nodeStates[edge.to] = "settled";
      adopted++;
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: {},
        description: `採用(閉路を作らない)。採用済み ${adopted}/${nodes.length - 1} 本`,
      });
    } else {
      edgeStates[edge.id] = "rejected";
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: {},
        description:
          "棄却(既に同じグループに属しており、採用すると閉路ができる)",
      });
    }

    if (adopted === nodes.length - 1) break;
  }

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: "最小全域木が完成",
  });

  return frames;
}

/**
 * DFSベースのトポロジカルソートのステップ列を生成する。
 * bellman-ford.mdと同じ有向非巡回グラフ(DAG)を使い回す。
 * 各頂点の子を全て訪問し終えた時点で順序リストの先頭に追加する(帰りがけ順の逆順)。
 */
export function topologicalSortSteps(): GraphFrame[] {
  const nodes = SHORTEST_PATH_NODES;
  const edges = SHORTEST_PATH_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const visited = new Set<string>();
  const order: string[] = [];

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: "DFSベースのトポロジカルソートを開始",
    },
  ];

  const outgoing = (nodeId: string) => edges.filter((e) => e.from === nodeId);

  const visit = (nodeId: string) => {
    visited.add(nodeId);
    nodeStates[nodeId] = "visited";
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `頂点${nodeId}を訪問`,
    });

    for (const edge of outgoing(nodeId)) {
      if (visited.has(edge.to)) continue;
      edgeStates[edge.id] = "tree";
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: {},
        description: `辺${edge.from}→${edge.to}をたどる`,
      });
      visit(edge.to);
    }

    order.unshift(nodeId);
    nodeStates[nodeId] = "settled";
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `頂点${nodeId}の子を全て訪問し終えたので順序リストの先頭に追加(現在の順序: ${order.join(" → ")})`,
    });
  };

  for (const node of nodes) {
    if (!visited.has(node.id)) visit(node.id);
  }

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: `トポロジカルソート完了: ${order.join(" → ")}`,
  });

  return frames;
}

/**
 * カーンのアルゴリズム(BFSベースのトポロジカルソート)のステップ列を生成する。
 * `topologicalSortSteps`(DFSの帰りがけ順)と同じ有向非巡回グラフ(DAG)を使い回すが、
 * アプローチは対照的: 各頂点の入次数(自分に向かう辺の本数)を数えておき、
 * 入次数0の頂点(＝まだ処理されていない依存先を持たない頂点)から順に取り除いては、
 * その頂点から出る辺を除去して行き先の入次数を減らし、新たに入次数0になった頂点を
 * キューに追加する、という処理をキューが空になるまで繰り返す。
 */
export function kahnSteps(): GraphFrame[] {
  const nodes = SHORTEST_PATH_NODES;
  const edges = SHORTEST_PATH_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");

  const indegree = new Map<string, number>();
  nodes.forEach((n) => indegree.set(n.id, 0));
  edges.forEach((e) => indegree.set(e.to, (indegree.get(e.to) ?? 0) + 1));

  const indegreeDisplay = (): Record<string, number | null> =>
    Object.fromEntries(nodes.map((n) => [n.id, indegree.get(n.id)!]));

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: indegreeDisplay(),
      description: "各頂点の入次数を計算(頂点下の数字が入次数)。カーンのアルゴリズムを開始",
    },
  ];

  const queue: string[] = nodes.filter((n) => indegree.get(n.id) === 0).map((n) => n.id);
  const order: string[] = [];
  const outgoing = (id: string) => edges.filter((e) => e.from === id);

  while (queue.length > 0) {
    const cur = queue.shift()!;
    order.push(cur);
    nodeStates[cur] = "settled";
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: indegreeDisplay(),
      description: `入次数0の頂点${cur}を順序リストに追加(現在の順序: ${order.join(" → ")})`,
    });

    for (const edge of outgoing(cur)) {
      edgeStates[edge.id] = "tree";
      indegree.set(edge.to, indegree.get(edge.to)! - 1);
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: indegreeDisplay(),
        description: `辺${edge.from}→${edge.to}を除去。頂点${edge.to}の入次数を${indegree.get(edge.to)}に更新`,
      });
      if (indegree.get(edge.to) === 0) {
        queue.push(edge.to);
        nodeStates[edge.to] = "visited";
        frames.push({
          nodeStates: { ...nodeStates },
          edgeStates: { ...edgeStates },
          distances: indegreeDisplay(),
          description: `頂点${edge.to}の入次数が0になったのでキューに追加`,
        });
      }
    }
  }

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: `カーンのアルゴリズム完了: ${order.join(" → ")}`,
  });

  return frames;
}

/**
 * ジョンソンのアルゴリズムのステップ列を生成する。bellman-ford.mdと同じグラフ(負の辺D→E: -3を含む)
 * を使い、フロイド・ワーシャル法と同じ「全点対最短経路」を求める点は同じだが、アプローチは全く異なる:
 * (1) 全頂点に重み0の辺でつながる仮想始点を考え、そこからベルマン・フォード法で
 *     各頂点への最短距離h(v)を求める(負の辺があっても計算できるのがベルマン・フォード法の強み)、
 * (2) 各辺(u,v)をw'(u,v)=w(u,v)+h(u)-h(v)で再重み付けすると全ての辺が非負になることが保証される
 *     (三角不等式 h(v)≤h(u)+w(u,v) より w'(u,v)≥0)、
 * (3) 非負になった辺なら高速なダイクストラ法が使えるので、全頂点を始点に1回ずつダイクストラ法を実行し、
 *     得られた距離を dist = d' - h(始点) + h(終点) で実際の距離に変換する。
 * 疎なグラフではO(V²logV + VE)とフロイド・ワーシャル法のO(V³)より高速になるのが利点。
 * 同じグラフに対して求まる全点対最短距離は、フロイド・ワーシャル法の結果と完全に一致する
 * (node --experimental-strip-typesで検証済み)。
 */
export function johnsonSteps(): GraphFrame[] {
  const nodes = SHORTEST_PATH_NODES;
  const edges = SHORTEST_PATH_EDGES;

  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const originalLabels = (): Record<string, string> =>
    Object.fromEntries(edges.map((e) => [e.id, String(e.weight)]));

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: originalLabels(),
      description: "ジョンソンのアルゴリズムを開始。負の辺(D→E: -3)を含むグラフの全点対最短経路を求める",
    },
  ];

  const h = new Map<string, number>();
  nodes.forEach((n) => h.set(n.id, 0));
  for (let i = 0; i < nodes.length - 1; i++) {
    for (const e of edges) {
      if (h.get(e.from)! + e.weight < h.get(e.to)!) {
        h.set(e.to, h.get(e.from)! + e.weight);
      }
    }
  }
  const hDisplay: Record<string, number | null> = Object.fromEntries(
    nodes.map((n) => [n.id, h.get(n.id)!]),
  );
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: hDisplay,
    edgeLabels: originalLabels(),
    description:
      "[フェーズ1] 全頂点に重み0の辺でつながる仮想始点からベルマン・フォード法で最短距離h(v)を計算(頂点下の数字がh)。これを使って負の辺を打ち消す",
  });

  const reweighted = new Map<string, number>();
  edges.forEach((e) => reweighted.set(e.id, e.weight + h.get(e.from)! - h.get(e.to)!));
  const reweightedLabels = Object.fromEntries(
    edges.map((e) => [
      e.id,
      `${e.weight}+${h.get(e.from)}-${h.get(e.to)}=${reweighted.get(e.id)}`,
    ]),
  );
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: hDisplay,
    edgeLabels: reweightedLabels,
    description:
      "[フェーズ2] 各辺をw'(u,v)=w(u,v)+h(u)-h(v)で再重み付け。全ての辺が非負になり、ダイクストラ法が使えるようになる",
  });

  const adjacency = new Map<string, string[]>();
  nodes.forEach((n) => adjacency.set(n.id, edges.filter((e) => e.from === n.id).map((e) => e.to)));
  const edgeIdBetween = (a: string, b: string): string =>
    edges.find((e) => e.from === a && e.to === b)!.id;

  const allPairsSummary: string[] = [];

  for (const source of nodes) {
    const distPrime = new Map<string, number | null>();
    nodes.forEach((n) => distPrime.set(n.id, n.id === source.id ? 0 : null));
    const visited = new Set<string>();
    const localNodeStates = initNodeStates(nodes, "idle");
    localNodeStates[source.id] = "settled";
    const idleEdges = initEdgeStates(edges, "idle");
    frames.push({
      nodeStates: { ...localNodeStates },
      edgeStates: { ...idleEdges },
      distances: Object.fromEntries([...distPrime.entries()]),
      edgeLabels: reweightedLabels,
      description: `[フェーズ3] 頂点${source.id}を始点にダイクストラ法(再重み付けしたグラフ上)を実行`,
    });

    while (visited.size < nodes.length) {
      let u: string | null = null;
      let best = Infinity;
      nodes.forEach((n) => {
        const d = distPrime.get(n.id);
        if (!visited.has(n.id) && typeof d === "number" && d < best) {
          best = d;
          u = n.id;
        }
      });
      if (u === null) break;
      const uid: string = u;
      visited.add(uid);
      localNodeStates[uid] = "settled";
      for (const v of adjacency.get(uid) ?? []) {
        if (visited.has(v)) continue;
        const w = reweighted.get(edgeIdBetween(uid, v))!;
        const cand = distPrime.get(uid)! + w;
        if (distPrime.get(v) === null || cand < distPrime.get(v)!) {
          distPrime.set(v, cand);
          if (localNodeStates[v] !== "settled") localNodeStates[v] = "visited";
        }
      }
      frames.push({
        nodeStates: { ...localNodeStates },
        edgeStates: { ...idleEdges },
        distances: Object.fromEntries([...distPrime.entries()]),
        edgeLabels: reweightedLabels,
        description: `頂点${uid}を確定。隣接頂点の距離を更新`,
      });
    }

    const realDist: Record<string, number | null> = {};
    nodes.forEach((n) => {
      const dp = distPrime.get(n.id);
      realDist[n.id] = typeof dp === "number" ? dp - h.get(source.id)! + h.get(n.id)! : null;
    });
    allPairsSummary.push(
      `${source.id}→{${nodes.map((n) => `${n.id}:${realDist[n.id] ?? "∞"}`).join(",")}}`,
    );
    frames.push({
      nodeStates: { ...localNodeStates },
      edgeStates: { ...idleEdges },
      distances: realDist,
      edgeLabels: reweightedLabels,
      description: `頂点${source.id}からの実際の最短距離に変換完了(dist=d'-h(始点)+h(終点)): ${nodes
        .map((n) => `${n.id}=${realDist[n.id] ?? "∞"}`)
        .join(", ")}`,
    });
  }

  frames.push({
    nodeStates: initNodeStates(nodes, "settled"),
    edgeStates: initEdgeStates(edges, "idle"),
    distances: {},
    edgeLabels: originalLabels(),
    description: `計算完了。全点対の最短距離: ${allPairsSummary.join(" / ")}`,
  });

  return frames;
}

/**
 * ボルーフカ法のステップ列を生成する。
 * 全ての木(最初は各頂点1つずつ)が、他の木へ出る最小コストの辺を同時に選んで統合する、
 * というラウンド制の進め方がプリム法・クラスカル法との違い。
 */
export function boruvkaSteps(): GraphFrame[] {
  const nodes = MST_NODES;
  const edges = MST_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");

  const parent = new Map<string, string>();
  nodes.forEach((n) => parent.set(n.id, n.id));
  const find = (id: string): string => {
    let root = id;
    while (parent.get(root) !== root) root = parent.get(root)!;
    return root;
  };
  const union = (a: string, b: string) => parent.set(find(a), find(b));

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: "各頂点を1つの木として開始",
    },
  ];

  let numComponents = nodes.length;
  let round = 0;
  while (numComponents > 1) {
    round++;
    const cheapest = new Map<string, GraphEdge>();
    for (const edge of edges) {
      const compFrom = find(edge.from);
      const compTo = find(edge.to);
      if (compFrom === compTo) continue;
      const currentFrom = cheapest.get(compFrom);
      if (!currentFrom || edge.weight < currentFrom.weight) cheapest.set(compFrom, edge);
      const currentTo = cheapest.get(compTo);
      if (!currentTo || edge.weight < currentTo.weight) cheapest.set(compTo, edge);
    }

    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `[ラウンド${round}] 各木ごとに他の木へ出る最小コストの辺を探す`,
    });

    let merged = false;
    for (const edge of cheapest.values()) {
      if (find(edge.from) === find(edge.to)) continue;
      union(edge.from, edge.to);
      edgeStates[edge.id] = "tree";
      nodeStates[edge.from] = "settled";
      nodeStates[edge.to] = "settled";
      numComponents--;
      merged = true;
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: {},
        description: `辺${edge.from}-${edge.to}(重み${edge.weight})を採用して2つの木を統合`,
      });
    }
    if (!merged) break;
  }

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: "最小全域木が完成",
  });

  return frames;
}

type HuffmanInternalNode = {
  id: string;
  freq: number;
  char: string | null;
  left: string | null;
  right: string | null;
};

/** ハフマン符号化の例題。Wikipedia等で広く引用される古典的な6文字の頻度分布。 */
export const HUFFMAN_FREQUENCIES: [string, number][] = [
  ["A", 5],
  ["B", 9],
  ["C", 12],
  ["D", 13],
  ["E", 16],
  ["F", 45],
];

function buildHuffmanTree(): {
  nodes: Record<string, HuffmanInternalNode>;
  rootId: string;
  mergeOrder: { leftId: string; rightId: string; newId: string }[];
} {
  const nodes: Record<string, HuffmanInternalNode> = {};
  HUFFMAN_FREQUENCIES.forEach(([char, freq]) => {
    nodes[char] = { id: char, freq, char, left: null, right: null };
  });

  let pool = HUFFMAN_FREQUENCIES.map(([char]) => char);
  const mergeOrder: { leftId: string; rightId: string; newId: string }[] = [];
  let nextInternalId = 1;

  while (pool.length > 1) {
    pool = [...pool].sort((a, b) => nodes[a].freq - nodes[b].freq);
    const leftId = pool[0];
    const rightId = pool[1];
    const newId = `I${nextInternalId}`;
    nextInternalId++;
    nodes[newId] = {
      id: newId,
      freq: nodes[leftId].freq + nodes[rightId].freq,
      char: null,
      left: leftId,
      right: rightId,
    };
    mergeOrder.push({ leftId, rightId, newId });
    pool = [newId, ...pool.slice(2)];
  }

  return { nodes, rootId: pool[0], mergeOrder };
}

function computeHuffmanLayout(
  nodes: Record<string, HuffmanInternalNode>,
  rootId: string,
): Record<string, { x: number; y: number }> {
  const positions: Record<string, { x: number; y: number }> = {};
  let counter = 0;
  let maxDepth = 0;

  const visit = (id: string, depth: number) => {
    const node = nodes[id];
    maxDepth = Math.max(maxDepth, depth);
    if (node.left === null && node.right === null) {
      positions[id] = { x: counter, y: depth };
      counter++;
      return;
    }
    if (node.left !== null) visit(node.left, depth + 1);
    if (node.right !== null) visit(node.right, depth + 1);
    const childIds = [node.left, node.right].filter((v): v is string => v !== null);
    const childXs = childIds.map((cid) => positions[cid].x);
    positions[id] = { x: (Math.min(...childXs) + Math.max(...childXs)) / 2, y: depth };
  };
  visit(rootId, 0);

  const totalLeaves = counter;
  Object.keys(positions).forEach((id) => {
    positions[id] = {
      x: totalLeaves > 1 ? positions[id].x / (totalLeaves - 1) : 0.5,
      y: maxDepth > 0 ? positions[id].y / maxDepth : 0,
    };
  });
  return positions;
}

const HUFFMAN_TREE = buildHuffmanTree();
const HUFFMAN_LAYOUT = computeHuffmanLayout(HUFFMAN_TREE.nodes, HUFFMAN_TREE.rootId);

export const HUFFMAN_NODES: GraphNode[] = Object.values(HUFFMAN_TREE.nodes).map((n) => ({
  id: n.id,
  label: n.char ?? "",
  x: HUFFMAN_LAYOUT[n.id].x,
  y: HUFFMAN_LAYOUT[n.id].y,
}));
export const HUFFMAN_EDGES: GraphEdge[] = Object.values(HUFFMAN_TREE.nodes).flatMap((n) => {
  const edges: GraphEdge[] = [];
  if (n.left !== null) edges.push({ id: `${n.id}-${n.left}`, from: n.id, to: n.left, weight: 1 });
  if (n.right !== null) edges.push({ id: `${n.id}-${n.right}`, from: n.id, to: n.right, weight: 1 });
  return edges;
});

/**
 * ハフマン符号化(ハフマン木の構築)のステップ列を生成する。GraphVisualizerを再利用しているが、
 * 他のグラフアルゴリズムと違い、木構造自体をこのアルゴリズムの実行結果として一度構築してから
 * その最終形をノードリンク図の固定レイアウトとして使い、貪欲法による構築過程を辺・頂点の
 * 状態遷移で再現する(最小全域木アルゴリズム(プリム法・クラスカル法)と同じ「全体を先に表示し
 * 採用済み辺をハイライトする」表現方法)。毎回「頻度が最小の2つの木を1つに併合する」操作を
 * 繰り返すだけで、出現頻度の低い文字ほど根から遠い(=符号が長い)木が自動的にできあがる。
 */
export function huffmanCodingSteps(): GraphFrame[] {
  const { nodes, mergeOrder } = HUFFMAN_TREE;
  const graphNodes = HUFFMAN_NODES;
  const graphEdges = HUFFMAN_EDGES;

  const nodeStates = initNodeStates(graphNodes, "idle");
  const edgeStates = initEdgeStates(graphEdges, "idle");
  const freqs: Record<string, number | null> = {};
  HUFFMAN_FREQUENCIES.forEach(([char, freq]) => {
    freqs[char] = freq;
  });
  graphNodes.forEach((n) => {
    if (!(n.id in freqs)) freqs[n.id] = null;
  });

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: { ...freqs },
      description: `ハフマン符号化を開始。出現頻度: ${HUFFMAN_FREQUENCIES.map(([c, f]) => `${c}=${f}`).join(", ")}(頂点下の数字が頻度)`,
    },
  ];

  for (const { leftId, rightId, newId } of mergeOrder) {
    const highlightNodes = { ...nodeStates };
    highlightNodes[leftId] = "visited";
    highlightNodes[rightId] = "visited";
    frames.push({
      nodeStates: highlightNodes,
      edgeStates: { ...edgeStates },
      distances: { ...freqs },
      description: `最小頻度の2つの木を選択: ${leftId}(頻度${nodes[leftId].freq}) と ${rightId}(頻度${nodes[rightId].freq})`,
    });

    edgeStates[`${newId}-${leftId}`] = "tree";
    edgeStates[`${newId}-${rightId}`] = "tree";
    nodeStates[leftId] = "settled";
    nodeStates[rightId] = "settled";
    nodeStates[newId] = "settled";
    freqs[newId] = nodes[newId].freq;
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: { ...freqs },
      description: `頂点${newId}(頻度${nodes[newId].freq}=${nodes[leftId].freq}+${nodes[rightId].freq})を作成し、${leftId}と${rightId}をその子として接続`,
    });
  }

  const totalWeightedLength = HUFFMAN_FREQUENCIES.reduce((sum, [char, freq]) => {
    let depth = 0;
    let cur = char;
    while (cur !== HUFFMAN_TREE.rootId) {
      const parent = Object.values(nodes).find((n) => n.left === cur || n.right === cur)!;
      cur = parent.id;
      depth++;
    }
    return sum + freq * depth;
  }, 0);

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: { ...freqs },
    description: `計算完了。全ての文字が1つの木にまとまった。符号長の合計(頻度×深さの総和) = ${totalWeightedLength}ビット`,
  });

  return frames;
}

/**
 * ρ(ロー)字型の連結リストを表す固定データセット。0→1→2で末尾に到達したのち、
 * 3→4→5→6→7→3という長さ5の循環に入る(フロイドの循環検出法の教科書的な形)。
 */
export const CYCLE_DETECTION_NODES: GraphNode[] = [
  { id: "0", label: "0", x: 0.08, y: 0.5 },
  { id: "1", label: "1", x: 0.22, y: 0.5 },
  { id: "2", label: "2", x: 0.36, y: 0.5 },
  { id: "3", label: "3", x: 0.55, y: 0.72 },
  { id: "4", label: "4", x: 0.72, y: 0.62 },
  { id: "5", label: "5", x: 0.78, y: 0.42 },
  { id: "6", label: "6", x: 0.65, y: 0.25 },
  { id: "7", label: "7", x: 0.48, y: 0.35 },
];
const CYCLE_DETECTION_NEXT: Record<string, string> = {
  "0": "1",
  "1": "2",
  "2": "3",
  "3": "4",
  "4": "5",
  "5": "6",
  "6": "7",
  "7": "3",
};
export const CYCLE_DETECTION_EDGES: GraphEdge[] = Object.entries(CYCLE_DETECTION_NEXT).map(
  ([from, to]) => ({ id: `${from}-${to}`, from, to, weight: 1 }),
);

/**
 * フロイドの循環検出法(Tortoise and Hare)のステップ列を生成する。追加メモリを使わず、
 * 1歩ずつ進む遅いポインタと2歩ずつ進む速いポインタを同時に動かすと、リストに循環があれば
 * 必ずどこかで2つのポインタが同じ頂点で出会う(循環がなければ速いポインタが先に終端に達する)。
 * 出会った後、片方を先頭に戻して両方とも1歩ずつ進めると、今度は循環の入口で出会う
 * ——これは循環部分の長さがcで、先頭から入口までの距離がμのとき、最初の出会いが
 * 入口からc-μ歩の位置になるという数学的性質を利用している。
 */
export function floydCycleDetectionSteps(): GraphFrame[] {
  const nodes = CYCLE_DETECTION_NODES;
  const edges = CYCLE_DETECTION_EDGES;
  const next = CYCLE_DETECTION_NEXT;

  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: "フロイドの循環検出法を開始。頂点0から出発し、遅い/速いポインタで循環を検出する",
    },
  ];

  let slow = "0";
  let fast = "0";
  let round = 0;
  for (;;) {
    round++;
    slow = next[slow];
    fast = next[next[fast]];
    const states = { ...nodeStates };
    states[slow] = "visited";
    states[fast] = fast === slow ? "visited" : "settled";
    frames.push({
      nodeStates: states,
      edgeStates: { ...edgeStates },
      distances: {},
      description: `[フェーズ1: 出会うまで] ラウンド${round}: 遅いポインタ→${slow}(1歩)、速いポインタ→${fast}(2歩)`,
    });
    if (slow === fast) break;
  }
  const meetingPoint = slow;
  frames.push({
    nodeStates: { ...nodeStates, [meetingPoint]: "settled" },
    edgeStates: { ...edgeStates },
    distances: {},
    description: `頂点${meetingPoint}で2つのポインタが出会った。循環の存在が確定。ここから循環の入口を探す`,
  });

  let ptr1 = "0";
  let ptr2 = meetingPoint;
  round = 0;
  if (ptr1 !== ptr2) {
    for (;;) {
      round++;
      ptr1 = next[ptr1];
      ptr2 = next[ptr2];
      const states = { ...nodeStates };
      states[ptr1] = "visited";
      states[ptr2] = ptr2 === ptr1 ? "visited" : "settled";
      frames.push({
        nodeStates: states,
        edgeStates: { ...edgeStates },
        distances: {},
        description: `[フェーズ2: 循環の入口を探す] ラウンド${round}: 先頭から来たポインタ→${ptr1}、出会った点から来たポインタ→${ptr2}`,
      });
      if (ptr1 === ptr2) break;
    }
  }
  const cycleStart = ptr1;

  frames.push({
    nodeStates: { ...nodeStates, [cycleStart]: "settled" },
    edgeStates: { ...edgeStates },
    distances: {},
    description: `計算完了。循環の入口は頂点${cycleStart}(2つのポインタが再び一致した頂点)`,
  });

  return frames;
}

type SegmentTreeInternalNode = {
  id: string;
  lo: number;
  hi: number;
  sum: number;
  left: string | null;
  right: string | null;
};

/** セグメント木のデモ用配列(6要素)。区間和クエリを求める。 */
export const SEGMENT_TREE_DATA = [2, 5, 1, 4, 9, 3];
export const SEGMENT_TREE_QUERY_RANGE: [number, number] = [1, 5];
export const SEGMENT_TREE_UPDATE_INDEX = 2;
export const SEGMENT_TREE_UPDATE_VALUE = 10;

function buildSegmentTree(
  arr: number[],
  lo: number,
  hi: number,
  nodes: Record<string, SegmentTreeInternalNode>,
): string {
  const id = `seg_${lo}_${hi}`;
  if (hi - lo === 1) {
    nodes[id] = { id, lo, hi, sum: arr[lo], left: null, right: null };
    return id;
  }
  const mid = Math.floor((lo + hi) / 2);
  const leftId = buildSegmentTree(arr, lo, mid, nodes);
  const rightId = buildSegmentTree(arr, mid, hi, nodes);
  nodes[id] = { id, lo, hi, sum: nodes[leftId].sum + nodes[rightId].sum, left: leftId, right: rightId };
  return id;
}

function computeSegmentTreeLayout(
  nodes: Record<string, SegmentTreeInternalNode>,
  rootId: string,
): Record<string, { x: number; y: number }> {
  const positions: Record<string, { x: number; y: number }> = {};
  let counter = 0;
  let maxDepth = 0;

  const visit = (id: string, depth: number) => {
    const node = nodes[id];
    maxDepth = Math.max(maxDepth, depth);
    if (node.left === null && node.right === null) {
      positions[id] = { x: counter, y: depth };
      counter++;
      return;
    }
    if (node.left !== null) visit(node.left, depth + 1);
    if (node.right !== null) visit(node.right, depth + 1);
    const childIds = [node.left, node.right].filter((v): v is string => v !== null);
    const childXs = childIds.map((cid) => positions[cid].x);
    positions[id] = { x: (Math.min(...childXs) + Math.max(...childXs)) / 2, y: depth };
  };
  visit(rootId, 0);

  const totalLeaves = counter;
  Object.keys(positions).forEach((id) => {
    positions[id] = {
      x: totalLeaves > 1 ? positions[id].x / (totalLeaves - 1) : 0.5,
      y: maxDepth > 0 ? positions[id].y / maxDepth : 0,
    };
  });
  return positions;
}

const SEGMENT_TREE_NODES_MAP: Record<string, SegmentTreeInternalNode> = {};
const SEGMENT_TREE_ROOT_ID = buildSegmentTree(SEGMENT_TREE_DATA, 0, SEGMENT_TREE_DATA.length, SEGMENT_TREE_NODES_MAP);
const SEGMENT_TREE_LAYOUT = computeSegmentTreeLayout(SEGMENT_TREE_NODES_MAP, SEGMENT_TREE_ROOT_ID);

export const SEGMENT_TREE_GRAPH_NODES: GraphNode[] = Object.values(SEGMENT_TREE_NODES_MAP).map((n) => ({
  id: n.id,
  label: n.hi - n.lo === 1 ? String(n.sum) : "Σ",
  x: SEGMENT_TREE_LAYOUT[n.id].x,
  y: SEGMENT_TREE_LAYOUT[n.id].y,
}));
export const SEGMENT_TREE_GRAPH_EDGES: GraphEdge[] = Object.values(SEGMENT_TREE_NODES_MAP).flatMap((n) => {
  const edges: GraphEdge[] = [];
  if (n.left !== null) edges.push({ id: `${n.id}-${n.left}`, from: n.id, to: n.left, weight: 1 });
  if (n.right !== null) edges.push({ id: `${n.id}-${n.right}`, from: n.id, to: n.right, weight: 1 });
  return edges;
});

/**
 * セグメント木の構築・区間和クエリ・点更新のステップ列を生成する。GraphVisualizerを
 * ハフマン符号化と同じ手法(実行結果として木構造を先に構築し、その最終形を固定レイアウトの
 * ノードリンク図として使う)で再利用している。各内部頂点は自分がカバーする区間の合計を持ち、
 * クエリ区間と各頂点の区間の関係(完全に含む/一部重なる/交わらない)で再帰を枝刈りすることで、
 * 配列を毎回全走査するO(n)ではなくO(log n)で区間和が求まる。点更新も、対象の葉から
 * ルートまでの1本道(O(log n)個)の頂点だけを更新すれば済む。
 */
export function segmentTreeSteps(): GraphFrame[] {
  const nodesMap: Record<string, SegmentTreeInternalNode> = {};
  buildSegmentTree(SEGMENT_TREE_DATA, 0, SEGMENT_TREE_DATA.length, nodesMap);
  const rootId = SEGMENT_TREE_ROOT_ID;
  const graphNodes = SEGMENT_TREE_GRAPH_NODES;
  const graphEdges = SEGMENT_TREE_GRAPH_EDGES;

  const nodeStates = initNodeStates(graphNodes, "idle");
  const edgeStates = initEdgeStates(graphEdges, "idle");
  const sums: Record<string, number | null> = {};
  graphNodes.forEach((n) => {
    sums[n.id] = null;
  });

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: { ...sums },
      description: `セグメント木の構築を開始。元データ: [${SEGMENT_TREE_DATA.join(", ")}](頂点下の数字が区間和)`,
    },
  ];

  const buildOrderVisit = (id: string) => {
    const node = nodesMap[id];
    if (node.left !== null) buildOrderVisit(node.left);
    if (node.right !== null) buildOrderVisit(node.right);
    nodeStates[id] = "settled";
    if (node.left !== null) edgeStates[`${id}-${node.left}`] = "tree";
    if (node.right !== null) edgeStates[`${id}-${node.right}`] = "tree";
    sums[id] = node.sum;
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: { ...sums },
      description:
        node.left === null && node.right === null
          ? `葉[${node.lo},${node.hi})を確定(値=${node.sum})`
          : `頂点[${node.lo},${node.hi})を確定(左右の子の和 = ${node.sum})`,
    });
  };
  buildOrderVisit(rootId);

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: { ...sums },
    description: "構築完了。ここから区間和クエリを実行する",
  });

  const [qLo, qHi] = SEGMENT_TREE_QUERY_RANGE;
  let queryResult = 0;
  const queryVisit = (id: string): void => {
    const node = nodesMap[id];
    nodeStates[id] = "visited";
    if (qHi <= node.lo || node.hi <= qLo) {
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: { ...sums },
        description: `頂点[${node.lo},${node.hi})はクエリ区間[${qLo},${qHi})と交わらない → 枝刈り(和に加算せず終了)`,
      });
      return;
    }
    if (qLo <= node.lo && node.hi <= qHi) {
      queryResult += node.sum;
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: { ...sums },
        description: `頂点[${node.lo},${node.hi})はクエリ区間に完全に含まれる → 和${node.sum}を加算(累計${queryResult})。この頂点の子はもう見ない`,
      });
      return;
    }
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: { ...sums },
      description: `頂点[${node.lo},${node.hi})はクエリ区間と一部だけ重なる → 左右の子を再帰的に検査`,
    });
    if (node.left !== null) queryVisit(node.left);
    if (node.right !== null) queryVisit(node.right);
  };
  queryVisit(rootId);

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: { ...sums },
    description: `区間和クエリ完了。[${qLo},${qHi})の和 = ${queryResult}`,
  });

  const updateIndex = SEGMENT_TREE_UPDATE_INDEX;
  const updateValue = SEGMENT_TREE_UPDATE_VALUE;
  const findLeafPath = (id: string, path: string[]): void => {
    path.push(id);
    const node = nodesMap[id];
    if (node.hi - node.lo === 1) return;
    const mid = Math.floor((node.lo + node.hi) / 2);
    if (updateIndex < mid) findLeafPath(node.left!, path);
    else findLeafPath(node.right!, path);
  };
  const path: string[] = [];
  findLeafPath(rootId, path);

  for (let i = path.length - 1; i >= 0; i--) {
    const id = path[i];
    const node = nodesMap[id];
    if (node.hi - node.lo === 1) {
      node.sum = updateValue;
    } else {
      node.sum = nodesMap[node.left!].sum + nodesMap[node.right!].sum;
    }
    sums[id] = node.sum;
    nodeStates[id] = "settled";
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: { ...sums },
      description:
        node.hi - node.lo === 1
          ? `点更新: 添字${updateIndex}の値を${updateValue}に変更(葉[${node.lo},${node.hi})を更新)`
          : `点更新の伝播: 頂点[${node.lo},${node.hi})の和を子の和から再計算 = ${node.sum}`,
    });
  }

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: { ...sums },
    description: `計算完了。添字${updateIndex}を${updateValue}に更新後、ルートの合計は${nodesMap[rootId].sum}`,
  });

  return frames;
}

/** スキップリストのデモ用データ。各値の「塔の高さ」に応じて上位レベルほど疎になる。 */
export const SKIP_LIST_LEVELS: number[][] = [
  [3, 6, 7, 9, 12, 17, 19, 21, 25, 26],
  [6, 9, 17, 19, 21, 25],
  [9, 19],
  [19],
];
export const SKIP_LIST_TARGET = 25;

const SKIP_LIST_NUM_LEVELS = SKIP_LIST_LEVELS.length;
const SKIP_LIST_ALL_VALUES = SKIP_LIST_LEVELS[0];

function skipListNodeId(level: number, item: number | "H"): string {
  return `L${level}_${item}`;
}

function skipListX(item: number | "H"): number {
  if (item === "H") return 0.05;
  const idx = SKIP_LIST_ALL_VALUES.indexOf(item);
  return 0.16 + (idx / (SKIP_LIST_ALL_VALUES.length - 1)) * 0.8;
}

function skipListY(level: number): number {
  return SKIP_LIST_NUM_LEVELS > 1 ? 0.85 - level * (0.7 / (SKIP_LIST_NUM_LEVELS - 1)) : 0.5;
}

export const SKIP_LIST_NODES: GraphNode[] = SKIP_LIST_LEVELS.flatMap((values, level) => [
  { id: skipListNodeId(level, "H"), label: "H", x: skipListX("H"), y: skipListY(level) },
  ...values.map((v) => ({ id: skipListNodeId(level, v), label: String(v), x: skipListX(v), y: skipListY(level) })),
]);

export const SKIP_LIST_EDGES: GraphEdge[] = [
  ...SKIP_LIST_LEVELS.flatMap((values, level) => {
    const list: (number | "H")[] = ["H", ...values];
    const edges: GraphEdge[] = [];
    for (let i = 0; i < list.length - 1; i++) {
      edges.push({
        id: `${skipListNodeId(level, list[i])}-${skipListNodeId(level, list[i + 1])}`,
        from: skipListNodeId(level, list[i]),
        to: skipListNodeId(level, list[i + 1]),
        weight: 1,
      });
    }
    return edges;
  }),
  ...SKIP_LIST_LEVELS.slice(1).flatMap((values, i) => {
    const level = i + 1;
    const items: (number | "H")[] = ["H", ...values];
    return items.map((item) => ({
      id: `drop_${level}_${item}`,
      from: skipListNodeId(level, item),
      to: skipListNodeId(level - 1, item),
      weight: 1,
    }));
  }),
];

/**
 * スキップリストの探索のステップ列を生成する。各要素は確率的に決まる「塔の高さ」を持ち、
 * 高さが高いほど上位レベルの疎な連結リストにも登場する。探索は最上位レベルの先頭から始め、
 * 「次の値が目標以下なら右へ進み、それ以上進めなければ1つ下のレベルへ降りる」を繰り返す。
 * 上位レベルでは大きく飛ばして候補を絞り込み、下位レベルに降りるほど細かく調整するという
 * 二分探索的な考え方を、ソート済み配列ではなく連結リストの上で実現している。
 */
export function skipListSteps(): GraphFrame[] {
  const nodes = SKIP_LIST_NODES;
  const edges = SKIP_LIST_EDGES;
  const target = SKIP_LIST_TARGET;
  const numLevels = SKIP_LIST_NUM_LEVELS;

  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `スキップリストの探索を開始。目的の値=${target}を、最上位レベル(レベル${numLevels - 1})から探す`,
    },
  ];

  const nextInLevel = (level: number, id: string): string | null => {
    const list: (number | "H")[] = ["H", ...SKIP_LIST_LEVELS[level]];
    const idx = list.findIndex((v) => skipListNodeId(level, v) === id);
    if (idx === -1 || idx === list.length - 1) return null;
    return skipListNodeId(level, list[idx + 1]);
  };
  const valueOf = (id: string): number | "H" => {
    const raw = id.slice(id.indexOf("_") + 1);
    return raw === "H" ? "H" : Number(raw);
  };

  let cur = skipListNodeId(numLevels - 1, "H");
  nodeStates[cur] = "visited";
  for (let level = numLevels - 1; level >= 0; level--) {
    for (;;) {
      const nxt = nextInLevel(level, cur);
      if (nxt === null) break;
      const nxtValue = valueOf(nxt);
      if (nxtValue !== "H" && nxtValue <= target) {
        const edgeId = `${cur}-${nxt}`;
        edgeStates[edgeId] = "tree";
        cur = nxt;
        nodeStates[cur] = "visited";
        frames.push({
          nodeStates: { ...nodeStates },
          edgeStates: { ...edgeStates },
          distances: {},
          description: `レベル${level}: 次の値${nxtValue}は目標${target}以下 → 右へ移動`,
        });
      } else {
        break;
      }
    }
    nodeStates[cur] = "settled";
    if (level > 0) {
      const curValue = valueOf(cur);
      const belowId = skipListNodeId(level - 1, curValue);
      const dropEdgeId = `drop_${level}_${curValue}`;
      edgeStates[dropEdgeId] = "tree";
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: {},
        description: `レベル${level}でこれ以上右に進めない → 1つ下のレベル${level - 1}に降りる`,
      });
      cur = belowId;
      nodeStates[cur] = "visited";
    }
  }

  const found = valueOf(cur) === target;
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: `計算完了。値${target}を${found ? "発見" : "発見できず"}(最下位レベル0で最終確認)`,
  });

  return frames;
}

/** PageRank・HITSのデモ用有向グラフ。DがCにリンクするが誰からもリンクされない(ぶら下がりに近い)頂点を含む。 */
export const RANKING_GRAPH_NODES: GraphNode[] = circleLayout(["A", "B", "C", "D"]);
export const RANKING_GRAPH_EDGES: GraphEdge[] = [
  { id: "AB", from: "A", to: "B", weight: 1 },
  { id: "AC", from: "A", to: "C", weight: 1 },
  { id: "BC", from: "B", to: "C", weight: 1 },
  { id: "CA", from: "C", to: "A", weight: 1 },
  { id: "DC", from: "D", to: "C", weight: 1 },
];
export const PAGERANK_DAMPING = 0.85;
export const PAGERANK_ITERATIONS = 8;

/**
 * PageRankのステップ列を生成する。「重要な頂点からリンクされている頂点は重要」という
 * 再帰的な定義を、初期値を全頂点で均等にした上で反復的に更新することで固有ベクトルに
 * 収束させる(べき乗法)。ダンピング係数dは「確率1-dでランダムな頂点にジャンプする」
 * という項を加えることで、リンクの閉路だけでスコアが集中してしまう問題を防いでいる。
 */
export function pagerankSteps(): GraphFrame[] {
  const nodes = RANKING_GRAPH_NODES;
  const edges = RANKING_GRAPH_EDGES;
  const n = nodes.length;
  const d = PAGERANK_DAMPING;

  const outDegree = new Map<string, number>();
  nodes.forEach((node) => {
    outDegree.set(node.id, edges.filter((e) => e.from === node.id).length);
  });
  const incoming = new Map<string, string[]>();
  nodes.forEach((node) => incoming.set(node.id, []));
  edges.forEach((e) => incoming.get(e.to)!.push(e.from));

  let rank = new Map<string, number>();
  nodes.forEach((node) => rank.set(node.id, 1 / n));

  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const rankDisplay = (): Record<string, number | null> =>
    Object.fromEntries(nodes.map((n2) => [n2.id, Number(rank.get(n2.id)!.toFixed(4))]));

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: rankDisplay(),
      description: `PageRankを開始。全頂点のランクを均等(1/${n})に初期化。ダンピング係数d=${d}(頂点下の数字がランク)`,
    },
  ];

  for (let iter = 1; iter <= PAGERANK_ITERATIONS; iter++) {
    const next = new Map<string, number>();
    nodes.forEach((node) => {
      const inSum = incoming
        .get(node.id)!
        .reduce((sum, from) => sum + rank.get(from)! / outDegree.get(from)!, 0);
      next.set(node.id, (1 - d) / n + d * inSum);
    });
    rank = next;
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: rankDisplay(),
      description: `[反復${iter}] 各頂点のランク = (1-d)/N + d×Σ(リンク元のランク/リンク元の出次数)`,
    });
  }

  nodes.forEach((node) => {
    nodeStates[node.id] = "settled";
  });
  const ranked = [...rank.entries()].sort((a, b) => b[1] - a[1]);
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: rankDisplay(),
    description: `計算完了(${PAGERANK_ITERATIONS}回反復)。ランキング: ${ranked.map(([id, r]) => `${id}(${r.toFixed(4)})`).join(" > ")}`,
  });

  return frames;
}

export const HITS_ITERATIONS = 6;

/**
 * HITS(Hyperlink-Induced Topic Search)のステップ列を生成する。「良いハブ(良いオーソリティに
 * 数多くリンクしている頂点)」と「良いオーソリティ(良いハブから数多くリンクされている頂点)」
 * を相互に定義し、authority(p) = Σ hub(q)(pへリンクするq)、hub(p) = Σ authority(q)
 * (pがリンクするq)という2つの更新を交互に繰り返す。発散を防ぐため毎回正規化(2乗和の平方根で割る)する。
 * PageRankと同じグラフを使うことで、リンク構造の中心性を測る2つのアプローチの違いを対比できる。
 */
export function hitsSteps(): GraphFrame[] {
  const nodes = RANKING_GRAPH_NODES;
  const edges = RANKING_GRAPH_EDGES;

  let hub = new Map<string, number>();
  let authority = new Map<string, number>();
  nodes.forEach((node) => {
    hub.set(node.id, 1);
    authority.set(node.id, 1);
  });

  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const display = (m: Map<string, number>): Record<string, number | null> =>
    Object.fromEntries(nodes.map((n2) => [n2.id, Number(m.get(n2.id)!.toFixed(4))]));

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: display(hub),
      description: "HITSを開始。全頂点のhub値・authority値を1に初期化(頂点下の数字はhub値)",
    },
  ];

  const normalize = (m: Map<string, number>) => {
    const norm = Math.sqrt([...m.values()].reduce((s, v) => s + v * v, 0));
    m.forEach((v, k) => m.set(k, norm === 0 ? 0 : v / norm));
  };

  for (let iter = 1; iter <= HITS_ITERATIONS; iter++) {
    const newAuthority = new Map<string, number>();
    nodes.forEach((node) => {
      const inSum = edges.filter((e) => e.to === node.id).reduce((s, e) => s + hub.get(e.from)!, 0);
      newAuthority.set(node.id, inSum);
    });
    normalize(newAuthority);
    authority = newAuthority;
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: display(authority),
      description: `[反復${iter}] authority値を更新(頂点下の数字はauthority値): 自分にリンクする頂点のhub値の合計を正規化`,
    });

    const newHub = new Map<string, number>();
    nodes.forEach((node) => {
      const outSum = edges.filter((e) => e.from === node.id).reduce((s, e) => s + authority.get(e.to)!, 0);
      newHub.set(node.id, outSum);
    });
    normalize(newHub);
    hub = newHub;
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: display(hub),
      description: `[反復${iter}] hub値を更新(頂点下の数字はhub値): 自分がリンクする頂点のauthority値の合計を正規化`,
    });
  }

  nodes.forEach((node) => {
    nodeStates[node.id] = "settled";
  });
  const rankedAuth = [...authority.entries()].sort((a, b) => b[1] - a[1]);
  const rankedHub = [...hub.entries()].sort((a, b) => b[1] - a[1]);
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: display(authority),
    description: `計算完了(${HITS_ITERATIONS}回反復)。authorityランキング: ${rankedAuth.map(([id, v]) => `${id}(${v.toFixed(3)})`).join(" > ")} / hubランキング: ${rankedHub.map(([id, v]) => `${id}(${v.toFixed(3)})`).join(" > ")}`,
  });

  return frames;
}

/** 一貫性ハッシュ法のデモ用データ。ハッシュ空間はリング状の0〜99。 */
export const CONSISTENT_HASHING_RING_SIZE = 100;
export const CONSISTENT_HASHING_SERVERS: { id: string; hash: number }[] = [
  { id: "S1", hash: 10 },
  { id: "S2", hash: 35 },
  { id: "S3", hash: 60 },
  { id: "S4", hash: 85 },
];
export const CONSISTENT_HASHING_KEYS: { id: string; hash: number }[] = [
  { id: "K1", hash: 5 },
  { id: "K2", hash: 20 },
  { id: "K3", hash: 40 },
  { id: "K4", hash: 55 },
  { id: "K5", hash: 70 },
  { id: "K6", hash: 90 },
];
export const CONSISTENT_HASHING_NEW_SERVER = { id: "S5", hash: 48 };

function consistentHashingPosition(hash: number): { x: number; y: number } {
  const angle = (hash / CONSISTENT_HASHING_RING_SIZE) * Math.PI * 2 - Math.PI / 2;
  return { x: 0.5 + 0.4 * Math.cos(angle), y: 0.5 + 0.42 * Math.sin(angle) };
}

export const CONSISTENT_HASHING_NODES: GraphNode[] = [
  ...CONSISTENT_HASHING_SERVERS.map((s) => ({ id: s.id, label: s.id, ...consistentHashingPosition(s.hash) })),
  { id: CONSISTENT_HASHING_NEW_SERVER.id, label: CONSISTENT_HASHING_NEW_SERVER.id, ...consistentHashingPosition(CONSISTENT_HASHING_NEW_SERVER.hash) },
  ...CONSISTENT_HASHING_KEYS.map((k) => ({ id: k.id, label: k.id, ...consistentHashingPosition(k.hash) })),
];
export const CONSISTENT_HASHING_EDGES: GraphEdge[] = CONSISTENT_HASHING_KEYS.map((k) => ({
  id: `${k.id}-edge`,
  from: k.id,
  to: "S1",
  weight: 1,
}));

function assignServer(keyHash: number, servers: { id: string; hash: number }[]): string {
  const sorted = [...servers].sort((a, b) => a.hash - b.hash);
  const found = sorted.find((s) => s.hash >= keyHash);
  return (found ?? sorted[0]).id;
}

/**
 * 一貫性ハッシュ法のステップ列を生成する。サーバーとキーを同じハッシュ空間の環(リング)上に
 * 配置し、各キーは「時計回りに最初に出会うサーバー」に割り当てる。単純な mod N ハッシュだと
 * サーバー台数Nが変わるたびにほぼ全てのキーの担当が変わってしまうが、リング上での割り当てなら
 * 新しいサーバーを追加したとき、そのサーバーの直前の区間に属していたキーだけが再配置されれば済む
 * (残りのキーは担当が変わらない)——分散キャッシュやDHTで再配置コストを最小化できる理由がここにある。
 */
export function consistentHashingSteps(): GraphFrame[] {
  const nodes = CONSISTENT_HASHING_NODES.filter((n) => n.id !== CONSISTENT_HASHING_NEW_SERVER.id);
  const edges = CONSISTENT_HASHING_EDGES;
  const ringSize = CONSISTENT_HASHING_RING_SIZE;

  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  CONSISTENT_HASHING_SERVERS.forEach((s) => {
    nodeStates[s.id] = "settled";
  });

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `一貫性ハッシュ法を開始。ハッシュ空間0〜${ringSize - 1}をリング状に扱い、サーバー${CONSISTENT_HASHING_SERVERS.map((s) => `${s.id}(${s.hash})`).join(", ")}を配置`,
    },
  ];

  const assignments = new Map<string, string>();
  for (const key of CONSISTENT_HASHING_KEYS) {
    const server = assignServer(key.hash, CONSISTENT_HASHING_SERVERS);
    assignments.set(key.id, server);
    edgeStates[`${key.id}-edge`] = "tree";
    nodeStates[key.id] = "visited";
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `キー${key.id}(ハッシュ${key.hash})を時計回りに進めて最初に出会うサーバー${server}に割り当て`,
    });
  }

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: `初期割り当て完了: ${[...assignments.entries()].map(([k, s]) => `${k}→${s}`).join(", ")}`,
  });

  const allServers = [...CONSISTENT_HASHING_SERVERS, CONSISTENT_HASHING_NEW_SERVER];
  const newNodeStates = initNodeStates(CONSISTENT_HASHING_NODES, "idle");
  Object.assign(newNodeStates, nodeStates);
  newNodeStates[CONSISTENT_HASHING_NEW_SERVER.id] = "settled";
  const newEdgeStates = { ...edgeStates };

  const framesAfterAdd: GraphFrame[] = [
    {
      nodeStates: { ...newNodeStates },
      edgeStates: { ...newEdgeStates },
      distances: {},
      description: `新サーバー${CONSISTENT_HASHING_NEW_SERVER.id}(ハッシュ${CONSISTENT_HASHING_NEW_SERVER.hash})をリングに追加`,
    },
  ];

  let movedCount = 0;
  for (const key of CONSISTENT_HASHING_KEYS) {
    const newServer = assignServer(key.hash, allServers);
    const oldServer = assignments.get(key.id)!;
    if (newServer !== oldServer) {
      movedCount++;
      newEdgeStates[`${key.id}-edge`] = "relaxed";
      framesAfterAdd.push({
        nodeStates: { ...newNodeStates },
        edgeStates: { ...newEdgeStates },
        distances: {},
        description: `キー${key.id}(ハッシュ${key.hash})の担当が${oldServer}→${newServer}に変わる(新サーバーの直前の区間に入ったため)`,
      });
    } else {
      framesAfterAdd.push({
        nodeStates: { ...newNodeStates },
        edgeStates: { ...newEdgeStates },
        distances: {},
        description: `キー${key.id}(ハッシュ${key.hash})の担当は${oldServer}のまま変わらない`,
      });
    }
  }

  framesAfterAdd.push({
    nodeStates: { ...newNodeStates },
    edgeStates: { ...newEdgeStates },
    distances: {},
    description: `計算完了。サーバー追加により再配置されたキーは${movedCount}/${CONSISTENT_HASHING_KEYS.length}件のみ(単純なmod Nハッシュならほぼ全件が再配置されていたはず)`,
  });

  return [...frames, ...framesAfterAdd];
}

/** ブリー・アルゴリズムのデモ用データ。P5(最大ID)が故障しており、P2が最初に検知して選挙を開始する。 */
export const BULLY_NODES: GraphNode[] = circleLayout(["P1", "P2", "P3", "P4", "P5"]);
export const BULLY_DOWN_NODE = "P5";
export const BULLY_INITIATOR = "P2";
export const BULLY_EDGES: GraphEdge[] = [
  { id: "P2-P3", from: "P2", to: "P3", weight: 1 },
  { id: "P2-P4", from: "P2", to: "P4", weight: 1 },
  { id: "P2-P5", from: "P2", to: "P5", weight: 1 },
  { id: "P3-P2", from: "P3", to: "P2", weight: 1 },
  { id: "P3-P4", from: "P3", to: "P4", weight: 1 },
  { id: "P3-P5", from: "P3", to: "P5", weight: 1 },
  { id: "P4-P3", from: "P4", to: "P3", weight: 1 },
  { id: "P4-P5", from: "P4", to: "P5", weight: 1 },
  { id: "P4-P1", from: "P4", to: "P1", weight: 1 },
  { id: "P4-P2", from: "P4", to: "P2", weight: 1 },
  { id: "P4-P3b", from: "P4", to: "P3", weight: 1 },
];

/**
 * ブリー・アルゴリズム(いじめっ子アルゴリズム)のステップ列を生成する。コーディネーターの
 * 故障を検知したプロセスが、自分より大きいIDを持つ全プロセスにELECTIONメッセージを送る。
 * 応答(OK)があれば、その応答者が代わりに選挙を続ける(自分は身を引く)。
 * 誰からも応答がなければ、それが現時点で生きている最大IDのプロセスということなので、
 * 自らコーディネーターを名乗り、全プロセスにCOORDINATORメッセージを broadcastする。
 * 「より大きいIDのプロセスが常に勝つ」ことから"いじめっ子"の名がついている。
 */
export function bullyAlgorithmSteps(): GraphFrame[] {
  const nodes = BULLY_NODES;
  const edges = BULLY_EDGES;

  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const edgeLabels: Record<string, string> = Object.fromEntries(edges.map((e) => [e.id, ""]));

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description: `${BULLY_INITIATOR}がコーディネーター${BULLY_DOWN_NODE}の故障を検知し、選挙(ELECTION)を開始する`,
    },
  ];

  const sendMessage = (id: string, label: string, state: GraphEdgeState, description: string) => {
    edgeLabels[id] = label;
    edgeStates[id] = state;
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description,
    });
  };

  nodeStates[BULLY_INITIATOR] = "visited";
  sendMessage("P2-P3", "ELECTION", "checking", "P2 → P3: ELECTION");
  sendMessage("P2-P4", "ELECTION", "checking", "P2 → P4: ELECTION");
  sendMessage("P2-P5", "ELECTION", "rejected", `P2 → P5: ELECTION(${BULLY_DOWN_NODE}は故障中のため応答なし)`);

  nodeStates.P3 = "visited";
  sendMessage("P3-P2", "OK", "tree", "P3 → P2: OK(P3の方がIDが大きいので選挙を引き継ぐ。P2はここで脱落)");
  sendMessage("P3-P4", "ELECTION", "checking", "P3 → P4: ELECTION");
  sendMessage("P3-P5", "ELECTION", "rejected", `P3 → P5: ELECTION(${BULLY_DOWN_NODE}は故障中のため応答なし)`);

  nodeStates.P4 = "visited";
  sendMessage("P4-P3", "OK", "tree", "P4 → P3: OK(P4の方がIDが大きいので選挙を引き継ぐ。P3はここで脱落)");
  sendMessage("P4-P5", "ELECTION", "rejected", `P4 → P5: ELECTION(${BULLY_DOWN_NODE}は故障中のため応答なし)`);

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: { ...edgeLabels },
    description: "P4はP5以外の誰からも応答を得られなかった(P5より大きいIDは存在しない) → P4が新コーディネーターを宣言",
  });

  nodeStates.P4 = "settled";
  sendMessage("P4-P1", "COORDINATOR", "tree", "P4 → P1: COORDINATOR(新コーディネーターを通知)");
  sendMessage("P4-P2", "COORDINATOR", "tree", "P4 → P2: COORDINATOR");
  sendMessage("P4-P3b", "COORDINATOR", "tree", "P4 → P3: COORDINATOR");

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: { ...edgeLabels },
    description: "計算完了。新コーディネーターはP4(生きているプロセスの中で最大のID)",
  });

  return frames;
}

/** 二相コミット(2PC)のデモ用データ。コーディネーターC + 参加者3台、全員が賛成する成功シナリオ。 */
export const TWO_PHASE_COMMIT_NODES: GraphNode[] = [
  { id: "C", label: "C", x: 0.5, y: 0.15 },
  { id: "P1", label: "P1", x: 0.2, y: 0.75 },
  { id: "P2", label: "P2", x: 0.5, y: 0.9 },
  { id: "P3", label: "P3", x: 0.8, y: 0.75 },
];
export const TWO_PHASE_COMMIT_PARTICIPANTS = ["P1", "P2", "P3"];
export const TWO_PHASE_COMMIT_EDGES: GraphEdge[] = TWO_PHASE_COMMIT_PARTICIPANTS.flatMap((p) => [
  { id: `C-${p}`, from: "C", to: p, weight: 1 },
  { id: `${p}-C`, from: p, to: "C", weight: 1 },
]);

/**
 * 二相コミット(2PC)のステップ列を生成する。分散トランザクションを「準備フェーズ」と
 * 「コミットフェーズ」の2段階に分けることで原子性(全員が反映するか、誰も反映しないかのどちらか)
 * を保証する。フェーズ1でコーディネーターが全参加者にPREPAREを送り、全員がYESと答えた場合のみ、
 * フェーズ2でCOMMITを送って確定させる(1つでもNOがあればABORTを送る)。
 * コーディネーターがフェーズ2の途中で故障すると、参加者は永久にブロックされうるという弱点がある。
 */
export function twoPhaseCommitSteps(): GraphFrame[] {
  const nodes = TWO_PHASE_COMMIT_NODES;
  const edges = TWO_PHASE_COMMIT_EDGES;
  const participants = TWO_PHASE_COMMIT_PARTICIPANTS;

  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const edgeLabels: Record<string, string> = Object.fromEntries(edges.map((e) => [e.id, ""]));

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description: "二相コミットを開始。コーディネーターCが3台の参加者にトランザクションの実行を依頼する",
    },
  ];

  const sendMessage = (id: string, label: string, state: GraphEdgeState, description: string) => {
    edgeLabels[id] = label;
    edgeStates[id] = state;
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description,
    });
  };

  nodeStates.C = "visited";
  for (const p of participants) {
    sendMessage(`C-${p}`, "PREPARE", "checking", `[フェーズ1] C → ${p}: PREPARE(準備できるか問い合わせ)`);
  }
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: { ...edgeLabels },
    description: "[フェーズ1] 全参加者がPREPAREを受信。各自ローカルでコミット可能かを検証する",
  });

  for (const p of participants) {
    nodeStates[p] = "visited";
    sendMessage(`${p}-C`, "YES", "tree", `[フェーズ1] ${p} → C: YES(コミット可能)`);
  }
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: { ...edgeLabels },
    description: "[フェーズ1完了] 全参加者がYESと回答 → Cはコミットを確定できると判断",
  });

  nodeStates.C = "settled";
  for (const p of participants) {
    sendMessage(`C-${p}`, "COMMIT", "tree", `[フェーズ2] C → ${p}: COMMIT(確定を指示)`);
    nodeStates[p] = "settled";
  }

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: { ...edgeLabels },
    description: "計算完了。全参加者がCOMMITを受信し、トランザクションが原子的に確定した",
  });

  return frames;
}

/** Raft(簡略化リーダー選出のみ)のデモ用データ。N3が最初にタイムアウトし候補者になる。 */
export const RAFT_NODES: GraphNode[] = circleLayout(["N1", "N2", "N3", "N4", "N5"]);
export const RAFT_CANDIDATE = "N3";
export const RAFT_OTHERS = ["N1", "N2", "N4", "N5"];
export const RAFT_EDGES: GraphEdge[] = RAFT_OTHERS.map((n) => ({
  id: `${RAFT_CANDIDATE}-${n}`,
  from: RAFT_CANDIDATE,
  to: n,
  weight: 1,
}));

/**
 * Raft(簡略化してリーダー選出のみ)のステップ列を生成する。全ノードはフォロワーとして開始し、
 * 一定時間コーディネーターからの信号(ハートビート)が来ないとタイムアウトして候補者に昇格し、
 * 自分に投票した上で他の全ノードに投票を要求する(RequestVote)。
 * 過半数の票を得られれば新しい任期(term)のリーダーとなり、以後は定期的なハートビート
 * (AppendEntries)でリーダーであり続けることを他ノードに知らせる。
 * Paxosより「理解しやすい」ことを設計目標に掲げて生まれた合意アルゴリズム。
 */
export function raftSteps(): GraphFrame[] {
  const nodes = RAFT_NODES;
  const edges = RAFT_EDGES;
  const candidate = RAFT_CANDIDATE;
  const others = RAFT_OTHERS;

  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const edgeLabels: Record<string, string> = Object.fromEntries(edges.map((e) => [e.id, ""]));

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description: "全ノードはフォロワーとして開始。誰もリーダーからのハートビートを受信していない",
    },
  ];

  const sendMessage = (id: string, label: string, state: GraphEdgeState, description: string) => {
    edgeLabels[id] = label;
    edgeStates[id] = state;
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description,
    });
  };

  nodeStates[candidate] = "visited";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: { ...edgeLabels },
    description: `${candidate}が最初にタイムアウトし、候補者(candidate)に昇格。新しい任期(term)を開始し、自分自身に投票する(1票)`,
  });

  for (const n of others) {
    sendMessage(`${candidate}-${n}`, "RequestVote", "checking", `${candidate} → ${n}: RequestVote(この任期での投票を要求)`);
  }

  let votes = 1;
  for (const n of others) {
    votes++;
    edgeLabels[`${candidate}-${n}`] = "VoteGranted";
    edgeStates[`${candidate}-${n}`] = "tree";
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description: `${n} → ${candidate}: VoteGranted(まだ今期投票していないので承認)。${candidate}の得票数=${votes}/${nodes.length}`,
    });
  }

  nodeStates[candidate] = "settled";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: { ...edgeLabels },
    description: `${candidate}が過半数(${votes}/${nodes.length})の票を獲得 → リーダーに昇格`,
  });

  for (const n of others) {
    edgeLabels[`${candidate}-${n}`] = "Heartbeat";
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description: `${candidate} → ${n}: Heartbeat(AppendEntries、リーダーであり続けることを定期的に通知)`,
    });
  }

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: { ...edgeLabels },
    description: `計算完了。新リーダーは${candidate}(得票${votes}/${nodes.length}で過半数を獲得)`,
  });

  return frames;
}

/** Paxos(単一ラウンドのBasic Paxosのみ)のデモ用データ。 */
export const PAXOS_NODES: GraphNode[] = [
  { id: "Pr", label: "Pr", x: 0.5, y: 0.15 },
  { id: "A1", label: "A1", x: 0.2, y: 0.75 },
  { id: "A2", label: "A2", x: 0.5, y: 0.9 },
  { id: "A3", label: "A3", x: 0.8, y: 0.75 },
];
export const PAXOS_ACCEPTORS = ["A1", "A2", "A3"];
export const PAXOS_PROPOSAL_NUMBER = 1;
export const PAXOS_VALUE = "X";
export const PAXOS_EDGES: GraphEdge[] = PAXOS_ACCEPTORS.map((a) => ({ id: `Pr-${a}`, from: "Pr", to: a, weight: 1 }));

/**
 * Paxos(単一ラウンドのBasic Paxosのみ)のステップ列を生成する。提案者(Proposer)は
 * 提案番号nを添えてPrepare(n)を過半数の受理者(Acceptor)に送る(フェーズ1)。
 * 受理者はnがこれまで見た中で最大なら、それ以前に受理していないことをPromiseで約束する。
 * 過半数からPromiseを得たら、提案者はAccept(n, value)を送り(フェーズ2)、
 * 受理者はPromiseを破っていなければAcceptedで応じる。過半数がAcceptedすれば、
 * その値は分散システム全体で合意されたことになる——一部のノードが故障・遅延しても
 * 全体の合意を保証できる、合意アルゴリズムの原典。
 */
export function paxosSteps(): GraphFrame[] {
  const nodes = PAXOS_NODES;
  const edges = PAXOS_EDGES;
  const acceptors = PAXOS_ACCEPTORS;
  const n = PAXOS_PROPOSAL_NUMBER;
  const value = PAXOS_VALUE;

  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const edgeLabels: Record<string, string> = Object.fromEntries(edges.map((e) => [e.id, ""]));

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description: `Paxosを開始。提案者Prが値"${value}"を提案番号n=${n}で合意させようとする`,
    },
  ];

  const sendMessage = (id: string, label: string, state: GraphEdgeState, description: string) => {
    edgeLabels[id] = label;
    edgeStates[id] = state;
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description,
    });
  };

  nodeStates.Pr = "visited";
  for (const a of acceptors) {
    sendMessage(`Pr-${a}`, `Prepare(${n})`, "checking", `[フェーズ1] Pr → ${a}: Prepare(${n})`);
  }

  let promises = 0;
  for (const a of acceptors) {
    promises++;
    nodeStates[a] = "visited";
    sendMessage(`Pr-${a}`, `Promise(${n})`, "tree", `[フェーズ1] ${a} → Pr: Promise(${n})(これより小さい提案番号は今後拒否すると約束)。約束数=${promises}/${acceptors.length}`);
  }

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: { ...edgeLabels },
    description: `[フェーズ1完了] 過半数(${promises}/${acceptors.length})からPromiseを獲得 → フェーズ2に進める`,
  });

  for (const a of acceptors) {
    sendMessage(`Pr-${a}`, `Accept(${n},${value})`, "checking", `[フェーズ2] Pr → ${a}: Accept(${n}, "${value}")`);
  }

  let accepted = 0;
  for (const a of acceptors) {
    accepted++;
    nodeStates[a] = "settled";
    sendMessage(`Pr-${a}`, `Accepted(${n})`, "tree", `[フェーズ2] ${a} → Pr: Accepted(${n})(Promiseを破っていないので受理)。受理数=${accepted}/${acceptors.length}`);
  }

  nodeStates.Pr = "settled";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: { ...edgeLabels },
    description: `計算完了。過半数(${accepted}/${acceptors.length})がAcceptedを返したため、値"${value}"が分散システム全体で合意された`,
  });

  return frames;
}

type VectorClockEvent = {
  process: string;
  kind: "local" | "send" | "receive";
  target?: string;
};

/** ベクタークロックのデモ用データ。P1↔P2、P2↔P3のメッセージ交換を含む7イベントの列。 */
export const VECTOR_CLOCK_PROCESSES = ["P1", "P2", "P3"];
export const VECTOR_CLOCK_EVENTS: VectorClockEvent[] = [
  { process: "P1", kind: "local" },
  { process: "P2", kind: "local" },
  { process: "P1", kind: "send", target: "P2" },
  { process: "P2", kind: "receive" },
  { process: "P3", kind: "local" },
  { process: "P2", kind: "send", target: "P3" },
  { process: "P3", kind: "receive" },
];
export const VECTOR_CLOCK_NODES: GraphNode[] = [
  { id: "P1", label: "P1", x: 0.2, y: 0.5 },
  { id: "P2", label: "P2", x: 0.5, y: 0.2 },
  { id: "P3", label: "P3", x: 0.8, y: 0.5 },
];
export const VECTOR_CLOCK_EDGES: GraphEdge[] = [
  { id: "P1-P2", from: "P1", to: "P2", weight: 1 },
  { id: "P2-P3", from: "P2", to: "P3", weight: 1 },
];

/**
 * ベクタークロックのステップ列を生成する。各プロセスがプロセス数と同じ長さのカウンタの組
 * (ベクタークロック)を持ち、(1) 何らかのイベント(ローカル処理・送信・受信)のたびに
 * 自分の担当する要素だけを+1し、(2) メッセージ受信時にはさらに、受信したベクタークロックとの
 * 要素ごとの最大値を取る、という2つの規則だけで更新する。2つのイベントのベクタークロックを
 * 比較し、一方が他方を要素ごとに全て以下(かつ完全に同一ではない)なら「片方がもう片方より先に
 * 起きたことが保証される(happens-before)」、どちらも他方を包含しなければ「因果関係のない
 * 並行イベント」と判定できる——物理時計のズレに依存せず、分散システムでの事象の前後関係を
 * 判定できるのが最大の利点。
 */
export function vectorClocksSteps(): GraphFrame[] {
  const nodes = VECTOR_CLOCK_NODES;
  const edges = VECTOR_CLOCK_EDGES;
  const processes = VECTOR_CLOCK_PROCESSES;

  const clocks: Record<string, number[]> = {};
  processes.forEach((p) => {
    clocks[p] = processes.map(() => 0);
  });
  const clockLabel = (p: string) => `[${clocks[p].join(",")}]`;

  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `ベクタークロックを開始。全プロセス(${processes.join(", ")})のクロックを[0,0,0]に初期化`,
    },
  ];

  const eventVectors: number[][] = [];
  const idxOf = (p: string) => processes.indexOf(p);
  let pendingMessage: number[] | null = null;

  for (const ev of VECTOR_CLOCK_EVENTS) {
    const i = idxOf(ev.process);
    const states = { ...nodeStates };
    states[ev.process] = "visited";

    if (ev.kind === "local") {
      clocks[ev.process][i]++;
      frames.push({
        nodeStates: states,
        edgeStates: { ...edgeStates },
        distances: {},
        description: `${ev.process}でローカルイベント発生 → 自分の要素を+1。${ev.process}のクロック = ${clockLabel(ev.process)}`,
      });
    } else if (ev.kind === "send") {
      clocks[ev.process][i]++;
      pendingMessage = [...clocks[ev.process]];
      const edgeId = `${ev.process}-${ev.target}`;
      const newEdgeStates = { ...edgeStates, [edgeId]: "tree" as GraphEdgeState };
      frames.push({
        nodeStates: states,
        edgeStates: newEdgeStates,
        distances: {},
        description: `${ev.process}が${ev.target}へメッセージ送信 → 自分の要素を+1し、クロック${clockLabel(ev.process)}をメッセージに添付`,
      });
    } else {
      const received = pendingMessage!;
      clocks[ev.process] = clocks[ev.process].map((v, k) => Math.max(v, received[k]));
      clocks[ev.process][i]++;
      frames.push({
        nodeStates: states,
        edgeStates: { ...edgeStates },
        distances: {},
        description: `${ev.process}がメッセージを受信 → 受信したクロック[${received.join(",")}]と要素ごとの最大値を取り、さらに自分の要素を+1。${ev.process}のクロック = ${clockLabel(ev.process)}`,
      });
    }
    eventVectors.push([...clocks[ev.process]]);
  }

  const e1 = eventVectors[0];
  const e7 = eventVectors[6];
  const e1BeforeE7 = e1.every((v, k) => v <= e7[k]) && e1.some((v, k) => v !== e7[k]);
  const e2 = eventVectors[1];
  const e5 = eventVectors[4];
  const e2LeqE5 = e2.every((v, k) => v <= e5[k]);
  const e5LeqE2 = e5.every((v, k) => v <= e2[k]);
  const concurrent = !e2LeqE5 && !e5LeqE2;

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: `計算完了。イベント1([${e1.join(",")}], P1のローカルイベント)とイベント7([${e7.join(",")}], P3の受信)は${e1BeforeE7 ? "happens-before(片方が確実に先に起きた)" : "比較不能"}。イベント2([${e2.join(",")}], P2のローカルイベント)とイベント5([${e5.join(",")}], P3のローカルイベント)は${concurrent ? "並行(concurrent、因果関係なし)" : "happens-before関係あり"}`,
  });

  return frames;
}

type DecisionTreeSample = { f1: number; f2: number; label: number };
type DecisionTreeInternalNode = {
  id: string;
  isLeaf: boolean;
  feature: "f1" | "f2" | null;
  label: number | null;
  left: string | null;
  right: string | null;
};

/** XOR相当の分布(単一の分割では解けず、決定木の多段分割が必要になる古典的な例)。 */
export const DECISION_TREE_DATA: DecisionTreeSample[] = [
  { f1: 0, f2: 0, label: 0 },
  { f1: 0, f2: 1, label: 1 },
  { f1: 1, f2: 0, label: 1 },
  { f1: 1, f2: 1, label: 0 },
];

function decisionTreeGini(samples: DecisionTreeSample[]): number {
  if (samples.length === 0) return 0;
  const counts = new Map<number, number>();
  samples.forEach((s) => counts.set(s.label, (counts.get(s.label) ?? 0) + 1));
  let sumSq = 0;
  counts.forEach((c) => {
    sumSq += (c / samples.length) ** 2;
  });
  return 1 - sumSq;
}

function decisionTreeMajorityLabel(samples: DecisionTreeSample[]): number {
  const counts = new Map<number, number>();
  samples.forEach((s) => counts.set(s.label, (counts.get(s.label) ?? 0) + 1));
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
}

function buildDecisionTree(
  samples: DecisionTreeSample[],
  features: ("f1" | "f2")[],
  nodes: Record<string, DecisionTreeInternalNode>,
  idCounter: { value: number },
): string {
  const id = `n${idCounter.value++}`;
  const labels = new Set(samples.map((s) => s.label));

  if (labels.size === 1 || features.length === 0) {
    nodes[id] = { id, isLeaf: true, feature: null, label: decisionTreeMajorityLabel(samples), left: null, right: null };
    return id;
  }

  let bestFeature: "f1" | "f2" | null = null;
  let bestGini = Infinity;
  let bestLeft: DecisionTreeSample[] = [];
  let bestRight: DecisionTreeSample[] = [];
  for (const feature of features) {
    const left = samples.filter((s) => s[feature] === 0);
    const right = samples.filter((s) => s[feature] === 1);
    if (left.length === 0 || right.length === 0) continue;
    const weighted =
      (left.length / samples.length) * decisionTreeGini(left) +
      (right.length / samples.length) * decisionTreeGini(right);
    if (weighted < bestGini) {
      bestGini = weighted;
      bestFeature = feature;
      bestLeft = left;
      bestRight = right;
    }
  }

  if (bestFeature === null) {
    nodes[id] = { id, isLeaf: true, feature: null, label: decisionTreeMajorityLabel(samples), left: null, right: null };
    return id;
  }

  const remainingFeatures = features.filter((f) => f !== bestFeature);
  const leftId = buildDecisionTree(bestLeft, remainingFeatures, nodes, idCounter);
  const rightId = buildDecisionTree(bestRight, remainingFeatures, nodes, idCounter);
  nodes[id] = { id, isLeaf: false, feature: bestFeature, label: null, left: leftId, right: rightId };
  return id;
}

function computeDecisionTreeLayout(
  nodes: Record<string, DecisionTreeInternalNode>,
  rootId: string,
): Record<string, { x: number; y: number }> {
  const positions: Record<string, { x: number; y: number }> = {};
  let counter = 0;
  let maxDepth = 0;

  const visit = (id: string, depth: number) => {
    const node = nodes[id];
    maxDepth = Math.max(maxDepth, depth);
    if (node.isLeaf) {
      positions[id] = { x: counter, y: depth };
      counter++;
      return;
    }
    visit(node.left!, depth + 1);
    visit(node.right!, depth + 1);
    const childXs = [positions[node.left!].x, positions[node.right!].x];
    positions[id] = { x: (Math.min(...childXs) + Math.max(...childXs)) / 2, y: depth };
  };
  visit(rootId, 0);

  const totalLeaves = counter;
  Object.keys(positions).forEach((id) => {
    positions[id] = {
      x: totalLeaves > 1 ? positions[id].x / (totalLeaves - 1) : 0.5,
      y: maxDepth > 0 ? positions[id].y / maxDepth : 0,
    };
  });
  return positions;
}

const DECISION_TREE_NODES_MAP: Record<string, DecisionTreeInternalNode> = {};
const DECISION_TREE_ROOT_ID = buildDecisionTree(
  DECISION_TREE_DATA,
  ["f1", "f2"],
  DECISION_TREE_NODES_MAP,
  { value: 1 },
);
const DECISION_TREE_LAYOUT = computeDecisionTreeLayout(DECISION_TREE_NODES_MAP, DECISION_TREE_ROOT_ID);

export const DECISION_TREE_GRAPH_NODES: GraphNode[] = Object.values(DECISION_TREE_NODES_MAP).map((n) => ({
  id: n.id,
  label: n.isLeaf ? String(n.label) : `${n.feature}?`,
  x: DECISION_TREE_LAYOUT[n.id].x,
  y: DECISION_TREE_LAYOUT[n.id].y,
}));
export const DECISION_TREE_GRAPH_EDGES: GraphEdge[] = Object.values(DECISION_TREE_NODES_MAP).flatMap((n) => {
  const edges: GraphEdge[] = [];
  if (n.left !== null) edges.push({ id: `${n.id}-${n.left}`, from: n.id, to: n.left, weight: 1 });
  if (n.right !== null) edges.push({ id: `${n.id}-${n.right}`, from: n.id, to: n.right, weight: 1 });
  return edges;
});

/**
 * 決定木のステップ列を生成する。ハフマン符号化・セグメント木と同じ手法(実行結果として木を
 * 先に構築し、その最終形を固定レイアウトに使う)でGraphVisualizerに載せている。
 * データはXOR相当の分布(f1,f2の値の組み合わせに対しラベルが0,1,1,0)を使っており、
 * f1・f2いずれか1回の分割だけでは完全に分離できない(単純な線形分類器であるパーセプトロンが
 * 解けない典型例と同じ)ことを、決定木が2段階の分割(まずf1で分けてから、それぞれの
 * グループをさらにf2で分ける)によって解決できる様子を可視化する。分割の良し悪しは
 * ジニ不純度(1-Σ確率²、値が小さいほど純粋)の重み付き平均で判定する。
 */
export function decisionTreeSteps(): GraphFrame[] {
  const nodesMap: Record<string, DecisionTreeInternalNode> = {};
  buildDecisionTree(DECISION_TREE_DATA, ["f1", "f2"], nodesMap, { value: 1 });
  const rootId = DECISION_TREE_ROOT_ID;
  const graphNodes = DECISION_TREE_GRAPH_NODES;
  const graphEdges = DECISION_TREE_GRAPH_EDGES;

  const nodeStates = initNodeStates(graphNodes, "idle");
  const edgeStates = initEdgeStates(graphEdges, "idle");
  const edgeLabels: Record<string, string> = Object.fromEntries(graphEdges.map((e) => [e.id, ""]));

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description: `決定木の構築を開始。データ: ${DECISION_TREE_DATA.map((d) => `(f1=${d.f1},f2=${d.f2})→${d.label}`).join(", ")}(XOR相当、1回の分割だけでは分離できない)`,
    },
  ];

  const buildAndVisit = (samples: DecisionTreeSample[], features: ("f1" | "f2")[], id: string) => {
    const node = nodesMap[id];
    if (node.isLeaf) {
      nodeStates[id] = "settled";
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: {},
        edgeLabels: { ...edgeLabels },
        description: `頂点${id}: ${samples.length}件全てラベル${samples[0]?.label ?? node.label}${samples.length > 0 && new Set(samples.map((s) => s.label)).size === 1 ? "(純粋)" : "(分割材料が尽きたため多数決)"} → 葉としてラベル${node.label}を確定`,
      });
      return;
    }

    nodeStates[id] = "visited";
    const giniValues = features.map((f) => {
      const left = samples.filter((s) => s[f] === 0);
      const right = samples.filter((s) => s[f] === 1);
      const weighted =
        left.length === 0 || right.length === 0
          ? Infinity
          : (left.length / samples.length) * decisionTreeGini(left) + (right.length / samples.length) * decisionTreeGini(right);
      return { feature: f, weighted };
    });
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description: `頂点${id}(${samples.length}件)で各特徴の分割を試す: ${giniValues.map((g) => `${g.feature}(重み付きジニ=${g.weighted === Infinity ? "分割不可" : g.weighted.toFixed(3)})`).join(", ")} → 最小の${node.feature}で分割`,
    });

    const left = samples.filter((s) => s[node.feature!] === 0);
    const right = samples.filter((s) => s[node.feature!] === 1);
    edgeLabels[`${id}-${node.left}`] = `${node.feature}=0`;
    edgeLabels[`${id}-${node.right}`] = `${node.feature}=1`;
    edgeStates[`${id}-${node.left}`] = "tree";
    edgeStates[`${id}-${node.right}`] = "tree";

    buildAndVisit(left, features.filter((f) => f !== node.feature), node.left!);
    buildAndVisit(right, features.filter((f) => f !== node.feature), node.right!);
  };

  buildAndVisit(DECISION_TREE_DATA, ["f1", "f2"], rootId);

  const trainAccuracy = DECISION_TREE_DATA.filter((sample) => {
    let curId = rootId;
    while (!nodesMap[curId].isLeaf) {
      curId = sample[nodesMap[curId].feature!] === 0 ? nodesMap[curId].left! : nodesMap[curId].right!;
    }
    return nodesMap[curId].label === sample.label;
  }).length;

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: { ...edgeLabels },
    description: `構築完了。訓練データ${DECISION_TREE_DATA.length}件中${trainAccuracy}件を正しく分類(単一の分割では解けないXORパターンも、2段階の分割で完全に分離できた)`,
  });

  return frames;
}

type FftComplex = { re: number; im: number };
const fftAdd = (a: FftComplex, b: FftComplex): FftComplex => ({ re: a.re + b.re, im: a.im + b.im });
const fftSub = (a: FftComplex, b: FftComplex): FftComplex => ({ re: a.re - b.re, im: a.im - b.im });
const fftMul = (a: FftComplex, b: FftComplex): FftComplex => ({
  re: a.re * b.re - a.im * b.im,
  im: a.re * b.im + a.im * b.re,
});
const fftTwiddle = (k: number, n: number): FftComplex => {
  const angle = (-2 * Math.PI * k) / n;
  return { re: Math.cos(angle), im: Math.sin(angle) };
};
const fftMagnitude = (a: FftComplex): number => Math.sqrt(a.re ** 2 + a.im ** 2);
function fftBitReverse(x: number, bits: number): number {
  let result = 0;
  let v = x;
  for (let i = 0; i < bits; i++) {
    result = (result << 1) | (v & 1);
    v >>= 1;
  }
  return result;
}

/** FFTのデモ用入力(N=4、2の累乗)。バタフライ図は3列(入力のビット反転並べ替え→段1→段2=出力)。 */
export const FFT_INPUT = [1, 2, 3, 4];
export const FFT_N = FFT_INPUT.length;
const FFT_BITS = Math.log2(FFT_N);
const FFT_STAGE1_PAIRS: [number, number][] = [
  [0, 1],
  [2, 3],
];
const FFT_STAGE2_PAIRS: [number, number][] = [
  [0, 2],
  [1, 3],
];

export const FFT_NODES: GraphNode[] = [0, 1, 2].flatMap((stage) =>
  Array.from({ length: FFT_N }, (_, row) => ({
    id: `s${stage}_${row}`,
    label: String(row),
    x: stage * 0.45 + 0.05,
    y: 0.15 + row * 0.28,
  })),
);
export const FFT_EDGES: GraphEdge[] = [
  ...FFT_STAGE1_PAIRS.flatMap(([a, b]) => [
    { id: `s0_${a}-s1_${a}`, from: `s0_${a}`, to: `s1_${a}`, weight: 1 },
    { id: `s0_${b}-s1_${a}`, from: `s0_${b}`, to: `s1_${a}`, weight: 1 },
    { id: `s0_${a}-s1_${b}`, from: `s0_${a}`, to: `s1_${b}`, weight: 1 },
    { id: `s0_${b}-s1_${b}`, from: `s0_${b}`, to: `s1_${b}`, weight: 1 },
  ]),
  ...FFT_STAGE2_PAIRS.flatMap(([a, b]) => [
    { id: `s1_${a}-s2_${a}`, from: `s1_${a}`, to: `s2_${a}`, weight: 1 },
    { id: `s1_${b}-s2_${a}`, from: `s1_${b}`, to: `s2_${a}`, weight: 1 },
    { id: `s1_${a}-s2_${b}`, from: `s1_${a}`, to: `s2_${b}`, weight: 1 },
    { id: `s1_${b}-s2_${b}`, from: `s1_${b}`, to: `s2_${b}`, weight: 1 },
  ]),
];

/**
 * 高速フーリエ変換(FFT、N=4のバタフライ図)のステップ列を生成する。
 * 素朴なDFT(離散フーリエ変換)がO(N²)かかるのに対し、FFTは「N点のDFTは、
 * 偶数番目・奇数番目の要素をそれぞれN/2点でDFTしたものを、回転因子(twiddle factor)を
 * 掛けて足し引きするだけで組み立てられる」という分割統治で再帰的に解くことでO(N log N)を
 * 達成する。まず入力をビット反転順に並べ替えておくことで、再帰を「下から積み上げる」形の
 * 反復処理に変換できるのが、このバタフライ図の骨格(log₂N段の2入力2出力の蝶形演算)。
 */
export function fftSteps(): GraphFrame[] {
  const nodes = FFT_NODES;
  const edges = FFT_EDGES;

  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const magnitudes: Record<string, number | null> = {};
  nodes.forEach((n) => {
    magnitudes[n.id] = null;
  });

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: { ...magnitudes },
      description: `FFTを開始。入力: [${FFT_INPUT.join(", ")}](N=${FFT_N}点)。頂点下の数字は各時点での複素数値の大きさ`,
    },
  ];

  const stage0: FftComplex[] = Array.from({ length: FFT_N }, (_, i) => ({
    re: FFT_INPUT[fftBitReverse(i, FFT_BITS)],
    im: 0,
  }));
  stage0.forEach((v, row) => {
    magnitudes[`s0_${row}`] = Number(fftMagnitude(v).toFixed(2));
    nodeStates[`s0_${row}`] = "settled";
  });
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: { ...magnitudes },
    description: `ビット反転並べ替え: [${FFT_INPUT.join(",")}] → [${stage0.map((v) => v.re).join(",")}]`,
  });

  const stage1: FftComplex[] = new Array(FFT_N);
  FFT_STAGE1_PAIRS.forEach(([a, b]) => {
    const w = fftTwiddle(0, 2);
    const wb = fftMul(w, stage0[b]);
    stage1[a] = fftAdd(stage0[a], wb);
    stage1[b] = fftSub(stage0[a], wb);
    [`s0_${a}-s1_${a}`, `s0_${b}-s1_${a}`, `s0_${a}-s1_${b}`, `s0_${b}-s1_${b}`].forEach((id) => {
      edgeStates[id] = "tree";
    });
    [a, b].forEach((row) => {
      magnitudes[`s1_${row}`] = Number(fftMagnitude(stage1[row]).toFixed(2));
      nodeStates[`s1_${row}`] = "settled";
    });
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: { ...magnitudes },
      description: `段1のバタフライ(${a},${b}): out${a}=in${a}+w⁰×in${b}=${stage1[a].re.toFixed(2)}${stage1[a].im >= 0 ? "+" : ""}${stage1[a].im.toFixed(2)}i, out${b}=in${a}-w⁰×in${b}=${stage1[b].re.toFixed(2)}${stage1[b].im >= 0 ? "+" : ""}${stage1[b].im.toFixed(2)}i`,
    });
  });

  const stage2: FftComplex[] = new Array(FFT_N);
  FFT_STAGE2_PAIRS.forEach(([a, b], pairIdx) => {
    const w = fftTwiddle(pairIdx, FFT_N);
    const wb = fftMul(w, stage1[b]);
    stage2[a] = fftAdd(stage1[a], wb);
    stage2[b] = fftSub(stage1[a], wb);
    [`s1_${a}-s2_${a}`, `s1_${b}-s2_${a}`, `s1_${a}-s2_${b}`, `s1_${b}-s2_${b}`].forEach((id) => {
      edgeStates[id] = "tree";
    });
    [a, b].forEach((row) => {
      magnitudes[`s2_${row}`] = Number(fftMagnitude(stage2[row]).toFixed(2));
      nodeStates[`s2_${row}`] = "settled";
    });
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: { ...magnitudes },
      description: `段2のバタフライ(${a},${b}): out${a}=in${a}+w^${pairIdx}×in${b}=${stage2[a].re.toFixed(2)}${stage2[a].im >= 0 ? "+" : ""}${stage2[a].im.toFixed(2)}i, out${b}=in${a}-w^${pairIdx}×in${b}=${stage2[b].re.toFixed(2)}${stage2[b].im >= 0 ? "+" : ""}${stage2[b].im.toFixed(2)}i`,
    });
  });

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: { ...magnitudes },
    description: `計算完了。DFT結果: [${stage2.map((v) => `${v.re.toFixed(2)}${v.im >= 0 ? "+" : ""}${v.im.toFixed(2)}i`).join(", ")}]`,
  });

  return frames;
}

type BnbItem = { name: string; weight: number; value: number };
export const BNB_ITEMS: BnbItem[] = [
  { name: "A", weight: 2, value: 3 },
  { name: "B", weight: 3, value: 4 },
  { name: "C", weight: 4, value: 5 },
];
export const BNB_CAPACITY = 6;

type BnbNode = {
  id: string;
  index: number;
  weight: number;
  value: number;
  bound: number;
  pruned: boolean;
  isLeaf: boolean;
  left: string | null;
  right: string | null;
};

function bnbBound(index: number, weight: number, value: number, items: BnbItem[], capacity: number): number {
  if (weight > capacity) return -Infinity;
  let bound = value;
  let totalWeight = weight;
  for (let i = index; i < items.length; i++) {
    if (totalWeight + items[i].weight <= capacity) {
      totalWeight += items[i].weight;
      bound += items[i].value;
    } else {
      const remaining = capacity - totalWeight;
      bound += items[i].value * (remaining / items[i].weight);
      break;
    }
  }
  return bound;
}

function buildBnbTree(
  items: BnbItem[],
  capacity: number,
  nodes: Record<string, BnbNode>,
  idCounter: { value: number },
  bestRef: { value: number },
): string {
  const build = (index: number, weight: number, value: number): string => {
    const id = `n${idCounter.value++}`;
    const bound = bnbBound(index, weight, value, items, capacity);
    const infeasible = weight > capacity;
    if (index === items.length || infeasible) {
      nodes[id] = { id, index, weight, value, bound, pruned: infeasible, isLeaf: true, left: null, right: null };
      if (!infeasible) bestRef.value = Math.max(bestRef.value, value);
      return id;
    }
    if (bound <= bestRef.value) {
      nodes[id] = { id, index, weight, value, bound, pruned: true, isLeaf: true, left: null, right: null };
      return id;
    }
    const item = items[index];
    const leftId = build(index + 1, weight + item.weight, value + item.value);
    const rightId = build(index + 1, weight, value);
    nodes[id] = { id, index, weight, value, bound, pruned: false, isLeaf: false, left: leftId, right: rightId };
    return id;
  };
  return build(0, 0, 0);
}

function computeBnbLayout(nodes: Record<string, BnbNode>, rootId: string): Record<string, { x: number; y: number }> {
  const positions: Record<string, { x: number; y: number }> = {};
  let counter = 0;
  let maxDepth = 0;
  const visit = (id: string, depth: number) => {
    const node = nodes[id];
    maxDepth = Math.max(maxDepth, depth);
    if (node.isLeaf) {
      positions[id] = { x: counter, y: depth };
      counter++;
      return;
    }
    visit(node.left!, depth + 1);
    visit(node.right!, depth + 1);
    const xs = [positions[node.left!].x, positions[node.right!].x];
    positions[id] = { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: depth };
  };
  visit(rootId, 0);
  Object.keys(positions).forEach((id) => {
    positions[id] = {
      x: counter > 1 ? positions[id].x / (counter - 1) : 0.5,
      y: maxDepth > 0 ? positions[id].y / maxDepth : 0,
    };
  });
  return positions;
}

const BNB_NODES_MAP: Record<string, BnbNode> = {};
const BNB_ROOT_ID = buildBnbTree(BNB_ITEMS, BNB_CAPACITY, BNB_NODES_MAP, { value: 0 }, { value: 0 });
const BNB_LAYOUT = computeBnbLayout(BNB_NODES_MAP, BNB_ROOT_ID);

export const BNB_GRAPH_NODES: GraphNode[] = Object.values(BNB_NODES_MAP).map((n) => ({
  id: n.id,
  label: n.isLeaf ? String(n.value) : BNB_ITEMS[n.index].name,
  x: BNB_LAYOUT[n.id].x,
  y: BNB_LAYOUT[n.id].y,
}));
export const BNB_GRAPH_EDGES: GraphEdge[] = Object.values(BNB_NODES_MAP).flatMap((n) => {
  const edges: GraphEdge[] = [];
  if (n.left !== null) edges.push({ id: `${n.id}-${n.left}`, from: n.id, to: n.left, weight: 1 });
  if (n.right !== null) edges.push({ id: `${n.id}-${n.right}`, from: n.id, to: n.right, weight: 1 });
  return edges;
});

/**
 * 分枝限定法(Branch and Bound)のステップ列を生成する。0-1ナップサック問題を
 * 「各品物を入れる/入れない」の二分決定木として総当たりする代わりに、各頂点で
 * 「ここから先、容量制約を無視してでも(品物を分数個入れられるとしても)得られる
 * 最大価値」という楽観的な上界(bound)を計算し、それが既に見つかっている最良解以下
 * なら、その先をどう選んでも最良解を超えられないと確定するので探索を打ち切る(枝刈り)。
 * 全探索なら2ⁿ通り調べる必要があるところを、上界による枝刈りで大幅に削減しながら
 * 厳密な最適解を保証するのが分枝限定法の要点。
 */
export function branchAndBoundSteps(): GraphFrame[] {
  const items = BNB_ITEMS;
  const capacity = BNB_CAPACITY;
  const nodesMap = BNB_NODES_MAP;

  const graphNodes = BNB_GRAPH_NODES;
  const graphEdges = BNB_GRAPH_EDGES;
  const nodeStates = initNodeStates(graphNodes, "idle");
  const edgeStates = initEdgeStates(graphEdges, "idle");

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `分枝限定法を開始。品物: ${items.map((it) => `${it.name}(重さ${it.weight}/価値${it.value})`).join(", ")}、容量=${capacity}`,
    },
  ];

  let best = 0;
  let prunedCount = 0;
  const visit = (id: string) => {
    const node = nodesMap[id];
    nodeStates[id] = "visited";
    if (node.left !== null) edgeStates[`${id}-${node.left}`] = "checking";
    if (node.right !== null) edgeStates[`${id}-${node.right}`] = "checking";

    if (node.isLeaf) {
      if (node.pruned && node.weight <= capacity) {
        nodeStates[id] = "idle";
        prunedCount++;
        frames.push({
          nodeStates: { ...nodeStates },
          edgeStates: { ...edgeStates },
          distances: {},
          description: `頂点${id}: 上界=${node.bound.toFixed(1)}が現在の最良解${best}以下 → 枝刈り(これ以上探索しても改善しない)`,
        });
        return;
      }
      if (node.weight > capacity) {
        nodeStates[id] = "idle";
        frames.push({
          nodeStates: { ...nodeStates },
          edgeStates: { ...edgeStates },
          distances: {},
          description: `頂点${id}: 重さ${node.weight}が容量${capacity}を超過 → 実行不可能`,
        });
        return;
      }
      if (node.value > best) {
        best = node.value;
        frames.push({
          nodeStates: { ...nodeStates },
          edgeStates: { ...edgeStates },
          distances: {},
          description: `頂点${id}: 全品物を検討済み、価値${node.value} → 新しい最良解として更新(重さ${node.weight}/容量${capacity})`,
        });
      } else {
        frames.push({
          nodeStates: { ...nodeStates },
          edgeStates: { ...edgeStates },
          distances: {},
          description: `頂点${id}: 全品物を検討済み、価値${node.value}(現在の最良解${best}を超えない)`,
        });
      }
      return;
    }

    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `頂点${id}: 品物${items[node.index].name}を検討(上界=${node.bound.toFixed(1)}、現在の最良解=${best})。含める/含めないの両方に分岐`,
    });

    visit(node.left!);
    visit(node.right!);
    nodeStates[id] = "settled";
  };

  visit(BNB_ROOT_ID);

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: `計算完了。最良解=${best}(${prunedCount}個の頂点を上界による枝刈りで探索省略)`,
  });

  return frames;
}

type GameTreeNode = {
  id: string;
  depth: number;
  isMax: boolean;
  isLeaf: boolean;
  leafValue?: number;
  left: string | null;
  right: string | null;
};

/**
 * ゲーム木(深さ3の完全二分木)のデモ用データ。minimax法・アルファベータ枝刈り法・
 * モンテカルロ木探索の3アルゴリズムが同じ木・同じ末端値を共有することで、
 * 探索量や結果を横並びで比較できるようにしている。末端値はアルファベータ枝刈りで
 * 必ず1箇所の枝刈りが起きるよう意図的に選定した(手動トレースで検証済み)。
 */
export const GAME_TREE_LEAF_VALUES = [2, 3, 8, 1, 7, 4, 6, 9];

function buildGameTree(): { nodes: Record<string, GameTreeNode>; rootId: string } {
  const nodes: Record<string, GameTreeNode> = {};
  let counter = 0;
  let leafIndex = 0;
  const build = (depth: number): string => {
    const id = `g${counter++}`;
    if (depth === 3) {
      nodes[id] = {
        id,
        depth,
        isMax: false,
        isLeaf: true,
        leafValue: GAME_TREE_LEAF_VALUES[leafIndex++],
        left: null,
        right: null,
      };
      return id;
    }
    const isMax = depth % 2 === 0;
    const left = build(depth + 1);
    const right = build(depth + 1);
    nodes[id] = { id, depth, isMax, isLeaf: false, left, right };
    return id;
  };
  const rootId = build(0);
  return { nodes, rootId };
}

function computeGameTreeLayout(
  nodes: Record<string, GameTreeNode>,
  rootId: string,
): Record<string, { x: number; y: number }> {
  const positions: Record<string, { x: number; y: number }> = {};
  let leafCounter = 0;
  const visit = (id: string) => {
    const node = nodes[id];
    if (node.isLeaf) {
      positions[id] = { x: leafCounter, y: node.depth };
      leafCounter++;
      return;
    }
    visit(node.left!);
    visit(node.right!);
    const xs = [positions[node.left!].x, positions[node.right!].x];
    positions[id] = { x: (xs[0] + xs[1]) / 2, y: node.depth };
  };
  visit(rootId);
  Object.keys(positions).forEach((id) => {
    positions[id] = {
      x: leafCounter > 1 ? positions[id].x / (leafCounter - 1) : 0.5,
      y: nodes[id].depth / 3,
    };
  });
  return positions;
}

const GAME_TREE = buildGameTree();
const GAME_TREE_LAYOUT = computeGameTreeLayout(GAME_TREE.nodes, GAME_TREE.rootId);

export const GAME_TREE_NODES: GraphNode[] = Object.values(GAME_TREE.nodes).map((n) => ({
  id: n.id,
  label: n.isLeaf ? String(n.leafValue) : n.isMax ? "MAX" : "MIN",
  x: GAME_TREE_LAYOUT[n.id].x,
  y: GAME_TREE_LAYOUT[n.id].y,
}));
export const GAME_TREE_EDGES: GraphEdge[] = Object.values(GAME_TREE.nodes).flatMap((n) => {
  const edges: GraphEdge[] = [];
  if (n.left !== null) edges.push({ id: `${n.id}-${n.left}`, from: n.id, to: n.left, weight: 1 });
  if (n.right !== null) edges.push({ id: `${n.id}-${n.right}`, from: n.id, to: n.right, weight: 1 });
  return edges;
});

/**
 * ミニマックス法のステップ列を生成する。深さ優先探索で末端(葉)まで潜り、
 * 評価値を下から上へ伝播させる: MAXノードでは子の最大値を、MINノードでは
 * 子の最小値を、そのノード自身の評価値として採用する。
 */
export function minimaxSteps(): GraphFrame[] {
  const nodesMap = GAME_TREE.nodes;
  const nodeStates = initNodeStates(GAME_TREE_NODES, "idle");
  const edgeStates = initEdgeStates(GAME_TREE_EDGES, "idle");
  const values: Record<string, number | null> = {};
  GAME_TREE_NODES.forEach((n) => {
    values[n.id] = null;
  });

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: { ...values },
      description: `ミニマックス法を開始。ルート(MAX)から深さ優先で末端まで評価し、値を下から上へ伝播させる`,
    },
  ];

  const visit = (id: string): number => {
    const node = nodesMap[id];
    nodeStates[id] = "visited";
    if (node.isLeaf) {
      values[id] = node.leafValue!;
      nodeStates[id] = "settled";
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: { ...values },
        description: `末端${id}: 評価値=${node.leafValue}`,
      });
      return node.leafValue!;
    }
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: { ...values },
      description: `頂点${id}(${node.isMax ? "MAX" : "MIN"})を展開`,
    });
    edgeStates[`${id}-${node.left}`] = "tree";
    const leftVal = visit(node.left!);
    edgeStates[`${id}-${node.right}`] = "tree";
    const rightVal = visit(node.right!);
    const value = node.isMax ? Math.max(leftVal, rightVal) : Math.min(leftVal, rightVal);
    values[id] = value;
    nodeStates[id] = "settled";
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: { ...values },
      description: `頂点${id}(${node.isMax ? "MAX" : "MIN"}): 子の評価値(${leftVal}, ${rightVal})から${node.isMax ? "最大値" : "最小値"}${value}を採用`,
    });
    return value;
  };

  const rootValue = visit(GAME_TREE.rootId);
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: { ...values },
    description: `計算完了。ルートの評価値=${rootValue}(この値を実現する手が最善手)`,
  });

  return frames;
}

function countGameSubtreeNodes(id: string): number {
  const node = GAME_TREE.nodes[id];
  if (node.isLeaf) return 1;
  return 1 + countGameSubtreeNodes(node.left!) + countGameSubtreeNodes(node.right!);
}

/**
 * アルファベータ枝刈りのステップ列を生成する。minimaxStepsと同じゲーム木を使い、
 * α(自分にとってこれまでに保証できる最良値)とβ(相手にとってこれまでに保証できる
 * 最良値)を追跡しながら、α≥βになった時点で残りの子の探索を打ち切る(枝刈り)。
 */
export function alphaBetaPruningSteps(): GraphFrame[] {
  const nodesMap = GAME_TREE.nodes;
  const nodeStates = initNodeStates(GAME_TREE_NODES, "idle");
  const edgeStates = initEdgeStates(GAME_TREE_EDGES, "idle");
  const values: Record<string, number | null> = {};
  GAME_TREE_NODES.forEach((n) => {
    values[n.id] = null;
  });
  let prunedCount = 0;

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: { ...values },
      description: `アルファベータ枝刈りを開始。minimaxStepsと同じゲーム木・同じ末端値を使用`,
    },
  ];

  const fmt = (v: number): string => (v === -Infinity ? "-∞" : v === Infinity ? "∞" : String(v));

  const visit = (id: string, alpha: number, beta: number): number => {
    const node = nodesMap[id];
    nodeStates[id] = "visited";
    if (node.isLeaf) {
      values[id] = node.leafValue!;
      nodeStates[id] = "settled";
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: { ...values },
        description: `末端${id}: 評価値=${node.leafValue}`,
      });
      return node.leafValue!;
    }

    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: { ...values },
      description: `頂点${id}(${node.isMax ? "MAX" : "MIN"})を展開(α=${fmt(alpha)}, β=${fmt(beta)})`,
    });

    edgeStates[`${id}-${node.left}`] = "tree";
    const leftVal = visit(node.left!, alpha, beta);
    let value = leftVal;
    if (node.isMax) alpha = Math.max(alpha, value);
    else beta = Math.min(beta, value);

    if (alpha >= beta) {
      const prunedSize = countGameSubtreeNodes(node.right!);
      prunedCount += prunedSize;
      values[id] = value;
      nodeStates[id] = "settled";
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: { ...values },
        description: `頂点${id}: α=${fmt(alpha)} ≥ β=${fmt(beta)} → 右部分木(${prunedSize}頂点)を枝刈り`,
      });
      return value;
    }

    edgeStates[`${id}-${node.right}`] = "tree";
    const rightVal = visit(node.right!, alpha, beta);
    value = node.isMax ? Math.max(leftVal, rightVal) : Math.min(leftVal, rightVal);
    values[id] = value;
    nodeStates[id] = "settled";
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: { ...values },
      description: `頂点${id}(${node.isMax ? "MAX" : "MIN"}): 評価値=${value}`,
    });
    return value;
  };

  const rootValue = visit(GAME_TREE.rootId, -Infinity, Infinity);
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: { ...values },
    description: `計算完了。ルートの評価値=${rootValue}(ミニマックス法と同じ結果に到達しつつ、${prunedCount}個の頂点を枝刈りして探索量を削減)`,
  });

  return frames;
}

function mctsCreateLcg(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state / 2147483648;
  };
}

export const MONTE_CARLO_TREE_SEARCH_SEED = 7;
export const MONTE_CARLO_TREE_SEARCH_ITERATIONS = 24;
const MONTE_CARLO_TREE_SEARCH_C = Math.SQRT2;

/**
 * モンテカルロ木探索(MCTS)のステップ列を生成する。minimaxStepsと同じゲーム木を使い、
 * 「選択(UCB1で有望かつ未探索の枝を優先)→展開→シミュレーション(末端までの
 * ランダムロールアウト)→バックプロパゲーション(訪問回数・平均評価値の更新)」の
 * 4フェーズを反復する。最終的に訪問回数が最も多い手を最善手として採用する。
 */
export function monteCarloTreeSearchSteps(): GraphFrame[] {
  const nodesMap = GAME_TREE.nodes;
  const nodeStates = initNodeStates(GAME_TREE_NODES, "idle");
  const edgeStates = initEdgeStates(GAME_TREE_EDGES, "idle");
  const visits: Record<string, number> = {};
  const totalValue: Record<string, number> = {};
  GAME_TREE_NODES.forEach((n) => {
    visits[n.id] = 0;
    totalValue[n.id] = 0;
  });
  const rng = mctsCreateLcg(MONTE_CARLO_TREE_SEARCH_SEED);

  const meanValues = (): Record<string, number | null> => {
    const out: Record<string, number | null> = {};
    GAME_TREE_NODES.forEach((n) => {
      out[n.id] = visits[n.id] > 0 ? Number((totalValue[n.id] / visits[n.id]).toFixed(2)) : null;
    });
    return out;
  };

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: meanValues(),
      description: `モンテカルロ木探索を開始(${MONTE_CARLO_TREE_SEARCH_ITERATIONS}回反復)。minimaxStepsと同じゲーム木を使用。頂点下の数字は訪問済みの平均評価値`,
    },
  ];

  const ucb1 = (childId: string, parentVisits: number): number => {
    if (visits[childId] === 0) return Infinity;
    const mean = totalValue[childId] / visits[childId];
    return mean + MONTE_CARLO_TREE_SEARCH_C * Math.sqrt(Math.log(parentVisits) / visits[childId]);
  };

  const rolloutFrom = (id: string): number => {
    let cur = nodesMap[id];
    while (!cur.isLeaf) {
      const goLeft = rng() < 0.5;
      cur = nodesMap[goLeft ? cur.left! : cur.right!];
    }
    return cur.leafValue!;
  };

  for (let iter = 1; iter <= MONTE_CARLO_TREE_SEARCH_ITERATIONS; iter++) {
    const path: string[] = [GAME_TREE.rootId];
    let cur = GAME_TREE.rootId;
    while (!nodesMap[cur].isLeaf) {
      const node = nodesMap[cur];
      const parentVisits = Math.max(1, visits[cur]);
      const leftScore = ucb1(node.left!, parentVisits);
      const rightScore = ucb1(node.right!, parentVisits);
      cur = leftScore >= rightScore ? node.left! : node.right!;
      path.push(cur);
      if (visits[cur] === 0) break;
    }

    const result = nodesMap[cur].isLeaf ? nodesMap[cur].leafValue! : rolloutFrom(cur);
    path.forEach((id) => {
      visits[id]++;
      totalValue[id] += result;
    });
    nodeStates[cur] = "visited";

    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: meanValues(),
      description: `[反復${iter}] 選択経路 ${path.join("→")}、シミュレーション結果=${result} → バックプロパゲーションで経路上の訪問回数・平均評価値を更新`,
    });
  }

  const rootNode = nodesMap[GAME_TREE.rootId];
  const bestChild = visits[rootNode.left!] >= visits[rootNode.right!] ? rootNode.left! : rootNode.right!;
  nodeStates[GAME_TREE.rootId] = "settled";
  nodeStates[bestChild] = "settled";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: meanValues(),
    description: `計算完了。訪問回数が最も多い手=${bestChild}(訪問${visits[bestChild]}回、平均評価値${(totalValue[bestChild] / visits[bestChild]).toFixed(2)})を最終的な最善手として選択`,
  });

  return frames;
}

/**
 * ネガマックス法のステップ列を生成する。ミニマックス法がMAXノードで最大値・
 * MINノードで最小値と「場合分け」していたのに対し、ネガマックス法は
 * 「常に自分にとっての最大値を選び、相手の手番では評価値の符号を反転させる」
 * という一本化されたルールに書き換える——数学的にはminimaxStepsと全く同じ
 * ゲーム木・同じ結果になるが、実装がシンプルになる(2人ゼロ和ゲームの対称性を利用)。
 */
export function negamaxSteps(): GraphFrame[] {
  const nodesMap = GAME_TREE.nodes;
  const nodeStates = initNodeStates(GAME_TREE_NODES, "idle");
  const edgeStates = initEdgeStates(GAME_TREE_EDGES, "idle");
  const values: Record<string, number | null> = {};
  GAME_TREE_NODES.forEach((n) => {
    values[n.id] = null;
  });

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: { ...values },
      description: `ネガマックス法を開始。各手番で「自分にとっての最大値」だけを求め、相手の手番に渡すときに符号を反転させる`,
    },
  ];

  const visit = (id: string, color: 1 | -1): number => {
    const node = nodesMap[id];
    nodeStates[id] = "visited";
    if (node.isLeaf) {
      const value = color * node.leafValue!;
      values[id] = value;
      nodeStates[id] = "settled";
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: { ...values },
        description: `末端${id}: 符号${color > 0 ? "+1" : "-1"}を掛けた評価値=${value}(実際の値${node.leafValue})`,
      });
      return value;
    }
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: { ...values },
      description: `頂点${id}(符号${color > 0 ? "+1" : "-1"})を展開`,
    });
    edgeStates[`${id}-${node.left}`] = "tree";
    const leftVal = -visit(node.left!, (-color) as 1 | -1);
    edgeStates[`${id}-${node.right}`] = "tree";
    const rightVal = -visit(node.right!, (-color) as 1 | -1);
    const value = Math.max(leftVal, rightVal);
    values[id] = value;
    nodeStates[id] = "settled";
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: { ...values },
      description: `頂点${id}: 子から返ってきた値を反転(${leftVal}, ${rightVal})し、その最大値${value}を採用`,
    });
    return value;
  };

  const rootValue = visit(GAME_TREE.rootId, 1);
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: { ...values },
    description: `計算完了。ルートの評価値=${rootValue}(minimaxStepsと同じゲーム木で同じ結果になることを確認できる)`,
  });

  return frames;
}

/**
 * エクスペクティマックス法のステップ列を生成する。サイコロやカードなど
 * 「確率的な要素」を含むゲームでは、相手が常に最善を尽くすとは限らない——
 * minimaxStepsと同じゲーム木を使い、MINノードだった箇所を「偶然ノード」
 * (2つの子が等確率で起こるとみなす)に読み替え、最小値の代わりに期待値
 * (子の値の平均)を採用することで、確率的なゲームの意思決定を表現する。
 */
export function expectimaxSteps(): GraphFrame[] {
  const nodesMap = GAME_TREE.nodes;
  const nodeStates = initNodeStates(GAME_TREE_NODES, "idle");
  const edgeStates = initEdgeStates(GAME_TREE_EDGES, "idle");
  const values: Record<string, number | null> = {};
  GAME_TREE_NODES.forEach((n) => {
    values[n.id] = null;
  });

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: { ...values },
      description: `エクスペクティマックス法を開始。MAXノードはそのまま、MINノードは「偶然ノード」(2つの子が等確率)として扱い、平均値(期待値)を採用する`,
    },
  ];

  const visit = (id: string): number => {
    const node = nodesMap[id];
    nodeStates[id] = "visited";
    if (node.isLeaf) {
      values[id] = node.leafValue!;
      nodeStates[id] = "settled";
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: { ...values },
        description: `末端${id}: 評価値=${node.leafValue}`,
      });
      return node.leafValue!;
    }
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: { ...values },
      description: `頂点${id}(${node.isMax ? "MAX" : "偶然ノード"})を展開`,
    });
    edgeStates[`${id}-${node.left}`] = "tree";
    const leftVal = visit(node.left!);
    edgeStates[`${id}-${node.right}`] = "tree";
    const rightVal = visit(node.right!);
    const value = node.isMax ? Math.max(leftVal, rightVal) : (leftVal + rightVal) / 2;
    values[id] = value;
    nodeStates[id] = "settled";
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: { ...values },
      description: `頂点${id}(${node.isMax ? "MAX" : "偶然ノード"}): 子の評価値(${leftVal}, ${rightVal})から${node.isMax ? "最大値" : "期待値(平均)"}${value}を採用`,
    });
    return value;
  };

  const rootValue = visit(GAME_TREE.rootId);
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: { ...values },
    description: `計算完了。ルートの期待値=${rootValue}(相手が最善を尽くすminimaxStepsの結果より、偶然ノードの影響で値が変わることを確認できる)`,
  });

  return frames;
}

function gameTreeLeafAverage(id: string): number {
  const node = GAME_TREE.nodes[id];
  if (node.isLeaf) return node.leafValue!;
  return (gameTreeLeafAverage(node.left!) + gameTreeLeafAverage(node.right!)) / 2;
}

/**
 * 反復深化ミニマックス法のステップ列を生成する。実戦の対局(将棋・チェス等)では
 * 持ち時間の制約で全ての末端まで読み切れないことが多い——深さ制限を1,2,3…と
 * 少しずつ増やしながらミニマックス法を繰り返し、制限に達したノードでは
 * (末端まで読めない代わりに)そのノード配下の末端値の平均という簡易評価関数で
 * 打ち切ることで、時間が許す限り読みを深めるごとに評価値が真の値へ収束していく様子を示す。
 */
export function iterativeDeepeningMinimaxSteps(): GraphFrame[] {
  const nodesMap = GAME_TREE.nodes;
  const nodeStates = initNodeStates(GAME_TREE_NODES, "idle");
  const edgeStates = initEdgeStates(GAME_TREE_EDGES, "idle");
  const values: Record<string, number | null> = {};
  GAME_TREE_NODES.forEach((n) => {
    values[n.id] = null;
  });
  const maxDepth = Math.max(...GAME_TREE_NODES.map((n) => nodesMap[n.id].depth));

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: { ...values },
      description: `反復深化ミニマックス法を開始。深さ制限を1から${maxDepth}まで少しずつ増やしながら、同じゲーム木を繰り返し評価する`,
    },
  ];

  let finalRootValue = 0;
  for (let depthLimit = 1; depthLimit <= maxDepth; depthLimit++) {
    GAME_TREE_NODES.forEach((n) => {
      nodeStates[n.id] = "idle";
      values[n.id] = null;
    });
    Object.keys(edgeStates).forEach((k) => {
      edgeStates[k] = "idle";
    });

    const visit = (id: string): number => {
      const node = nodesMap[id];
      nodeStates[id] = "visited";
      if (node.isLeaf) {
        values[id] = node.leafValue!;
        nodeStates[id] = "settled";
        return node.leafValue!;
      }
      if (node.depth >= depthLimit) {
        const heuristic = Number(gameTreeLeafAverage(id).toFixed(2));
        values[id] = heuristic;
        nodeStates[id] = "settled";
        return heuristic;
      }
      edgeStates[`${id}-${node.left}`] = "tree";
      const leftVal = visit(node.left!);
      edgeStates[`${id}-${node.right}`] = "tree";
      const rightVal = visit(node.right!);
      const value = node.isMax ? Math.max(leftVal, rightVal) : Math.min(leftVal, rightVal);
      values[id] = value;
      nodeStates[id] = "settled";
      return value;
    };

    finalRootValue = visit(GAME_TREE.rootId);
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: { ...values },
      description: `深さ制限=${depthLimit}: ルートの評価値=${finalRootValue}(制限に達したノードは配下の末端値の平均で簡易評価)`,
    });
  }

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: { ...values },
    description: `計算完了。深さ制限=${maxDepth}(木の全深さ)に到達し、通常のミニマックス法と同じ真の評価値${finalRootValue}に収束`,
  });

  return frames;
}

type NfaTransition = { from: string; to: string; symbol: string };
type NfaFragment = { states: string[]; transitions: NfaTransition[]; start: string; accept: string };
type NfaBuilder = { newState: () => string };

function createNfaBuilder(): NfaBuilder {
  let counter = 0;
  return { newState: () => `n${counter++}` };
}

function nfaSymbol(builder: NfaBuilder, symbol: string): NfaFragment {
  const s = builder.newState();
  const a = builder.newState();
  return { states: [s, a], transitions: [{ from: s, to: a, symbol }], start: s, accept: a };
}
function nfaConcat(f1: NfaFragment, f2: NfaFragment): NfaFragment {
  return {
    states: [...f1.states, ...f2.states],
    transitions: [...f1.transitions, ...f2.transitions, { from: f1.accept, to: f2.start, symbol: "ε" }],
    start: f1.start,
    accept: f2.accept,
  };
}
function nfaUnion(builder: NfaBuilder, f1: NfaFragment, f2: NfaFragment): NfaFragment {
  const s = builder.newState();
  const a = builder.newState();
  return {
    states: [s, ...f1.states, ...f2.states, a],
    transitions: [
      ...f1.transitions,
      ...f2.transitions,
      { from: s, to: f1.start, symbol: "ε" },
      { from: s, to: f2.start, symbol: "ε" },
      { from: f1.accept, to: a, symbol: "ε" },
      { from: f2.accept, to: a, symbol: "ε" },
    ],
    start: s,
    accept: a,
  };
}
function nfaStar(builder: NfaBuilder, f: NfaFragment): NfaFragment {
  const s = builder.newState();
  const a = builder.newState();
  return {
    states: [s, ...f.states, a],
    transitions: [
      ...f.transitions,
      { from: s, to: f.start, symbol: "ε" },
      { from: s, to: a, symbol: "ε" },
      { from: f.accept, to: f.start, symbol: "ε" },
      { from: f.accept, to: a, symbol: "ε" },
    ],
    start: s,
    accept: a,
  };
}

/** 正規表現 a(b|c)* のNFAを、記号(symbol)・連接(concat)・選択(union)・繰り返し(star)の4部品から組み立てる。 */
function buildThompsonNfa(builder: NfaBuilder): NfaFragment {
  const fa = nfaSymbol(builder, "a");
  const fb = nfaSymbol(builder, "b");
  const fc = nfaSymbol(builder, "c");
  const fbc = nfaUnion(builder, fb, fc);
  const fstar = nfaStar(builder, fbc);
  return nfaConcat(fa, fstar);
}

function computeNfaLayout(fragment: NfaFragment): Record<string, { x: number; y: number }> {
  const adj: Record<string, string[]> = {};
  fragment.states.forEach((s) => {
    adj[s] = [];
  });
  fragment.transitions.forEach((t) => adj[t.from].push(t.to));
  const rank: Record<string, number> = { [fragment.start]: 0 };
  const queue: string[] = [fragment.start];
  let qi = 0;
  while (qi < queue.length) {
    const cur = queue[qi++];
    for (const next of adj[cur]) {
      if (!(next in rank)) {
        rank[next] = rank[cur] + 1;
        queue.push(next);
      }
    }
  }
  const maxRank = Math.max(...Object.values(rank), 1);
  const rankGroups: Record<number, string[]> = {};
  fragment.states.forEach((s) => {
    const r = rank[s] ?? maxRank;
    (rankGroups[r] ??= []).push(s);
  });
  const positions: Record<string, { x: number; y: number }> = {};
  Object.entries(rankGroups).forEach(([r, states]) => {
    states.forEach((s, i) => {
      positions[s] = {
        x: Number(r) / maxRank,
        y: states.length > 1 ? (i + 0.5) / states.length : 0.5,
      };
    });
  });
  return positions;
}

const qLabel = (id: string): string => id.replace(/^n/, "q");
const nfaEdgeId = (from: string, to: string): string => `${from}-${to}`;

const THOMPSON_NFA = buildThompsonNfa(createNfaBuilder());
const THOMPSON_NFA_LAYOUT = computeNfaLayout(THOMPSON_NFA);

export const THOMPSON_NFA_NODES: GraphNode[] = THOMPSON_NFA.states.map((s) => ({
  id: s,
  label: qLabel(s),
  x: THOMPSON_NFA_LAYOUT[s].x,
  y: THOMPSON_NFA_LAYOUT[s].y,
}));
export const THOMPSON_NFA_EDGES: GraphEdge[] = THOMPSON_NFA.transitions.map((t) => ({
  id: nfaEdgeId(t.from, t.to),
  from: t.from,
  to: t.to,
  weight: 1,
}));
const THOMPSON_NFA_EDGE_SYMBOLS: Record<string, string> = Object.fromEntries(
  THOMPSON_NFA.transitions.map((t) => [nfaEdgeId(t.from, t.to), t.symbol]),
);

/**
 * トンプソン構成法のステップ列を生成する。正規表現 a(b|c)* を「記号」「選択(union)」
 * 「繰り返し(star)」「連接(concat)」の4種の部品に分解し、それぞれをε遷移で
 * 繋いだNFAの断片として組み立てていく過程を、部品を追加するたびに1フレームずつ可視化する。
 */
export function thompsonConstructionSteps(): GraphFrame[] {
  const nodes = THOMPSON_NFA_NODES;
  const edges = THOMPSON_NFA_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const edgeLabels: Record<string, string> = { ...THOMPSON_NFA_EDGE_SYMBOLS };

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description: `トンプソン構成法を開始。正規表現 a(b|c)* のNFAを部品ごとに組み立てる`,
    },
  ];

  const reveal = (frag: NfaFragment, description: string) => {
    frag.states.forEach((s) => {
      nodeStates[s] = "settled";
    });
    frag.transitions.forEach((t) => {
      edgeStates[nfaEdgeId(t.from, t.to)] = "tree";
    });
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description,
    });
  };

  const builder = createNfaBuilder();
  const fa = nfaSymbol(builder, "a");
  reveal(fa, `記号'a'の基本NFA(2状態、1本の遷移)を作成`);
  const fb = nfaSymbol(builder, "b");
  reveal(fb, `記号'b'の基本NFA(2状態)を作成`);
  const fc = nfaSymbol(builder, "c");
  reveal(fc, `記号'c'の基本NFA(2状態)を作成`);
  const fbc = nfaUnion(builder, fb, fc);
  reveal(fbc, `'b'と'c'をε遷移で選択(union)結合: (b|c)`);
  const fstar = nfaStar(builder, fbc);
  reveal(fstar, `(b|c)にクリーネスター(繰り返し)を適用: (b|c)*`);
  const fall = nfaConcat(fa, fstar);
  reveal(fall, `'a'と(b|c)*をε遷移で連接(concat): a(b|c)*`);

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: { ...edgeLabels },
    description: `構成完了。開始状態=${qLabel(fall.start)}、受理状態=${qLabel(fall.accept)}の非決定性有限オートマトン(NFA)が完成`,
  });

  return frames;
}

function nfaEpsilonClosure(states: Set<string>, transitions: NfaTransition[]): Set<string> {
  const stack = [...states];
  const closure = new Set(states);
  while (stack.length) {
    const s = stack.pop()!;
    transitions
      .filter((t) => t.from === s && t.symbol === "ε")
      .forEach((t) => {
        if (!closure.has(t.to)) {
          closure.add(t.to);
          stack.push(t.to);
        }
      });
  }
  return closure;
}
function nfaMove(states: Set<string>, symbol: string, transitions: NfaTransition[]): Set<string> {
  const result = new Set<string>();
  transitions
    .filter((t) => states.has(t.from) && t.symbol === symbol)
    .forEach((t) => result.add(t.to));
  return result;
}
function nfaSetKey(s: Set<string>): string {
  return [...s].sort().join(",");
}
function nfaSetLabel(s: Set<string>): string {
  return `{${[...s]
    .map(qLabel)
    .sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)))
    .join(",")}}`;
}

type DfaBuildResult = {
  states: Record<string, Set<string>>;
  order: string[];
  transitions: { from: string; to: string; symbol: string }[];
  startKey: string;
  acceptKeys: Set<string>;
  alphabet: string[];
};

function buildSubsetConstructionDfa(nfa: NfaFragment): DfaBuildResult {
  const alphabet = [...new Set(nfa.transitions.filter((t) => t.symbol !== "ε").map((t) => t.symbol))].sort();
  const startSet = nfaEpsilonClosure(new Set([nfa.start]), nfa.transitions);
  const startKey = nfaSetKey(startSet);
  const states: Record<string, Set<string>> = { [startKey]: startSet };
  const order: string[] = [startKey];
  const transitions: { from: string; to: string; symbol: string }[] = [];
  const acceptKeys = new Set<string>();
  if (startSet.has(nfa.accept)) acceptKeys.add(startKey);

  const queue = [startKey];
  let qi = 0;
  while (qi < queue.length) {
    const key = queue[qi++];
    const set = states[key];
    for (const sym of alphabet) {
      const moved = nfaMove(set, sym, nfa.transitions);
      if (moved.size === 0) continue;
      const closure = nfaEpsilonClosure(moved, nfa.transitions);
      const newKey = nfaSetKey(closure);
      if (!(newKey in states)) {
        states[newKey] = closure;
        order.push(newKey);
        queue.push(newKey);
        if (closure.has(nfa.accept)) acceptKeys.add(newKey);
      }
      transitions.push({ from: key, to: newKey, symbol: sym });
    }
  }
  return { states, order, transitions, startKey, acceptKeys, alphabet };
}

function computeDfaLayout(result: DfaBuildResult): Record<string, { x: number; y: number }> {
  const adj: Record<string, string[]> = {};
  result.order.forEach((k) => {
    adj[k] = [];
  });
  result.transitions.forEach((t) => adj[t.from].push(t.to));
  const rank: Record<string, number> = { [result.startKey]: 0 };
  const queue: string[] = [result.startKey];
  let qi = 0;
  while (qi < queue.length) {
    const cur = queue[qi++];
    for (const next of adj[cur]) {
      if (!(next in rank)) {
        rank[next] = rank[cur] + 1;
        queue.push(next);
      }
    }
  }
  const maxRank = Math.max(...Object.values(rank), 1);
  const rankGroups: Record<number, string[]> = {};
  result.order.forEach((k) => {
    const r = rank[k] ?? maxRank;
    (rankGroups[r] ??= []).push(k);
  });
  const positions: Record<string, { x: number; y: number }> = {};
  Object.entries(rankGroups).forEach(([r, keys]) => {
    keys.forEach((k, i) => {
      positions[k] = {
        x: Number(r) / maxRank,
        y: keys.length > 1 ? (i + 0.5) / keys.length : 0.5,
      };
    });
  });
  return positions;
}

const SUBSET_CONSTRUCTION_DFA = buildSubsetConstructionDfa(THOMPSON_NFA);
const SUBSET_CONSTRUCTION_LAYOUT = computeDfaLayout(SUBSET_CONSTRUCTION_DFA);

export const SUBSET_CONSTRUCTION_NODES: GraphNode[] = SUBSET_CONSTRUCTION_DFA.order.map((k) => ({
  id: k,
  label: nfaSetLabel(SUBSET_CONSTRUCTION_DFA.states[k]),
  x: SUBSET_CONSTRUCTION_LAYOUT[k].x,
  y: SUBSET_CONSTRUCTION_LAYOUT[k].y,
}));
export const SUBSET_CONSTRUCTION_EDGES: GraphEdge[] = SUBSET_CONSTRUCTION_DFA.transitions.map((t, i) => ({
  id: `${t.from}=>${t.to}#${i}`,
  from: t.from,
  to: t.to,
  weight: 1,
}));
const SUBSET_CONSTRUCTION_EDGE_SYMBOLS: Record<string, string> = Object.fromEntries(
  SUBSET_CONSTRUCTION_DFA.transitions.map((t, i) => [`${t.from}=>${t.to}#${i}`, t.symbol]),
);

/**
 * 部分集合構成法のステップ列を生成する。トンプソン構成法で作ったNFAに対し、
 * 「NFAが同時に取りうる状態の集合」1つひとつをDFAの1状態とみなし、記号ごとの
 * 移動先集合(ε閉包込み)を計算して新しいDFA状態を発見するたびに1フレームずつ可視化する。
 */
export function subsetConstructionSteps(): GraphFrame[] {
  const nodes = SUBSET_CONSTRUCTION_NODES;
  const edges = SUBSET_CONSTRUCTION_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const edgeLabels: Record<string, string> = { ...SUBSET_CONSTRUCTION_EDGE_SYMBOLS };

  const nfa = THOMPSON_NFA;
  const alphabet = [...new Set(nfa.transitions.filter((t) => t.symbol !== "ε").map((t) => t.symbol))].sort();
  const startSet = nfaEpsilonClosure(new Set([nfa.start]), nfa.transitions);
  const startKey = nfaSetKey(startSet);
  const states: Record<string, Set<string>> = { [startKey]: startSet };

  nodeStates[startKey] = "settled";
  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description: `部分集合構成法を開始。開始状態のε閉包 ${nfaSetLabel(startSet)} を最初のDFA状態とする`,
    },
  ];

  const queue = [startKey];
  let qi = 0;
  while (qi < queue.length) {
    const key = queue[qi++];
    const set = states[key];
    for (const sym of alphabet) {
      const moved = nfaMove(set, sym, nfa.transitions);
      if (moved.size === 0) continue;
      const closure = nfaEpsilonClosure(moved, nfa.transitions);
      const newKey = nfaSetKey(closure);
      const isNew = !(newKey in states);
      if (isNew) {
        states[newKey] = closure;
        queue.push(newKey);
        nodeStates[newKey] = "settled";
      }
      const edgeId = edges.find((e) => e.from === key && e.to === newKey && edgeLabels[e.id] === sym)?.id;
      if (edgeId) edgeStates[edgeId] = "tree";
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: {},
        edgeLabels: { ...edgeLabels },
        description: isNew
          ? `${nfaSetLabel(set)} から記号'${sym}'で ${nfaSetLabel(closure)} へ遷移(新しいDFA状態を発見)`
          : `${nfaSetLabel(set)} から記号'${sym}'で既存のDFA状態 ${nfaSetLabel(closure)} へ遷移`,
      });
    }
  }

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: { ...edgeLabels },
    description: `構成完了。NFAの${THOMPSON_NFA.states.length}状態から、決定性有限オートマトン(DFA)の${Object.keys(states).length}状態が得られた`,
  });

  return frames;
}

function minimizeDfaPartitions(result: DfaBuildResult): Record<string, number>[] {
  const stateKeys = result.order;
  const transMap: Record<string, Record<string, string>> = {};
  stateKeys.forEach((k) => {
    transMap[k] = {};
  });
  result.transitions.forEach((t) => {
    transMap[t.from][t.symbol] = t.to;
  });

  let partition: Record<string, number> = {};
  stateKeys.forEach((k) => {
    partition[k] = result.acceptKeys.has(k) ? 1 : 0;
  });
  const history: Record<string, number>[] = [{ ...partition }];

  for (;;) {
    const signature: Record<string, string> = {};
    stateKeys.forEach((k) => {
      const parts = [String(partition[k])];
      result.alphabet.forEach((sym) => {
        const to = transMap[k][sym];
        parts.push(to !== undefined ? String(partition[to]) : "-");
      });
      signature[k] = parts.join("|");
    });
    const sigToClass: Record<string, number> = {};
    let next = 0;
    const newPartition: Record<string, number> = {};
    stateKeys.forEach((k) => {
      if (!(signature[k] in sigToClass)) sigToClass[signature[k]] = next++;
      newPartition[k] = sigToClass[signature[k]];
    });
    const oldClassCount = new Set(Object.values(partition)).size;
    const newClassCount = new Set(Object.values(newPartition)).size;
    partition = newPartition;
    history.push({ ...partition });
    if (newClassCount === oldClassCount) break;
  }
  return history;
}

/**
 * DFA最小化のステップ列を生成する。部分集合構成法で得たDFAに対し、Mooreの分割改良法
 * (Hopcroftのアルゴリズムと同じ最終結果を与える等価類分割の手法)で、まず受理/非受理の
 * 2クラスに分け、各状態の記号ごとの遷移先クラスが一致する状態同士だけをまとめる、
 * という細分化をこれ以上分割できなくなるまで繰り返す。
 */
export function dfaMinimizationSteps(): GraphFrame[] {
  const nodes = SUBSET_CONSTRUCTION_NODES;
  const edges = SUBSET_CONSTRUCTION_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");

  const history = minimizeDfaPartitions(SUBSET_CONSTRUCTION_DFA);
  const frames: GraphFrame[] = [];

  history.forEach((partition, i) => {
    const distances: Record<string, number | null> = {};
    nodes.forEach((n) => {
      distances[n.id] = partition[n.id];
    });
    const classCount = new Set(Object.values(partition)).size;
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances,
      description:
        i === 0
          ? `初期分割: 受理状態(クラス1)と非受理状態(クラス0)の2クラスに分ける(頂点下の数字が所属クラス)`
          : `[反復${i}] 各状態を、記号ごとの遷移先クラスの組み合わせ(シグネチャ)が一致する状態同士でグループ化。クラス数=${classCount}`,
    });
  });

  const finalPartition = history[history.length - 1];
  const classCount = new Set(Object.values(finalPartition)).size;
  const finalDistances: Record<string, number | null> = {};
  nodes.forEach((n) => {
    finalDistances[n.id] = finalPartition[n.id];
  });
  frames.push({
    nodeStates: initNodeStates(nodes, "settled"),
    edgeStates: initEdgeStates(edges, "tree"),
    distances: finalDistances,
    description: `計算完了。これ以上分割できず収束。元のDFA${nodes.length}状態が最小${classCount}状態の等価クラスにまとまった`,
  });

  return frames;
}

export type GraphDataset = {
  nodes: GraphNode[];
  edges: GraphEdge[];
  directed: boolean;
};

export const UNION_FIND_NODES: GraphNode[] = circleLayout(["0", "1", "2", "3", "4", "5", "6", "7"]);
/** 8要素を1つの集合に統合する7回のunion操作(全て実際に集合を統合する、no-opは含まない)。 */
export const UNION_FIND_OPERATIONS: [string, string][] = [
  ["0", "1"],
  ["2", "3"],
  ["4", "5"],
  ["6", "7"],
  ["0", "2"],
  ["4", "6"],
  ["0", "4"],
];
export const UNION_FIND_EDGES: GraphEdge[] = UNION_FIND_OPERATIONS.map(([a, b], i) => ({
  id: `uf${i}`,
  from: a,
  to: b,
  weight: 1,
}));

/**
 * Union-Find(素集合データ構造)のステップ列を生成する。
 * 各要素は最初は自分自身だけの集合。union(a,b)のたびに、それぞれの根をfind()でたどり、
 * ランクの低い方の根を高い方につなぐ(union by rank)ことで、木の高さを低く保ちながら集合を統合する。
 * このデモでは経路圧縮は行わない(union by rankのみでも十分に高さを抑えられることを示す簡略版)。
 */
export function unionFindSteps(): GraphFrame[] {
  const nodes = UNION_FIND_NODES;
  const operations = UNION_FIND_OPERATIONS;
  const parent = new Map<string, string>();
  const rank = new Map<string, number>();
  nodes.forEach((n) => {
    parent.set(n.id, n.id);
    rank.set(n.id, 0);
  });

  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(UNION_FIND_EDGES, "idle");

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: "各要素が自分自身だけの集合として8個の独立した集合から開始",
    },
  ];

  const find = (id: string, path: string[]): string => {
    path.push(id);
    const p = parent.get(id)!;
    if (p === id) return id;
    return find(p, path);
  };

  operations.forEach(([a, b], i) => {
    const pathA: string[] = [];
    const pathB: string[] = [];
    const rootA = find(a, pathA);
    const rootB = find(b, pathB);

    const visitingStates = { ...nodeStates };
    [...pathA, ...pathB].forEach((id) => {
      visitingStates[id] = "visited";
    });
    frames.push({
      nodeStates: visitingStates,
      edgeStates: { ...edgeStates },
      distances: {},
      description: `union(${a}, ${b}): find(${a})の経路[${pathA.join("→")}]、find(${b})の経路[${pathB.join("→")}]でそれぞれの根を特定`,
    });

    const rankA = rank.get(rootA)!;
    const rankB = rank.get(rootB)!;
    if (rankA < rankB) {
      parent.set(rootA, rootB);
    } else if (rankA > rankB) {
      parent.set(rootB, rootA);
    } else {
      parent.set(rootB, rootA);
      rank.set(rootA, rankA + 1);
    }

    edgeStates[UNION_FIND_EDGES[i].id] = "tree";
    nodeStates[a] = "settled";
    nodeStates[b] = "settled";
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `union(${a}, ${b}): ランクの低い方の根を高い方につなぎ、2つの集合を統合(union by rank)`,
    });
  });

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: "全ての操作が完了。経路圧縮なしのunion by rankだけでも木の高さを低く保てる",
  });

  return frames;
}

export const SCC_NODES: GraphNode[] = circleLayout(["A", "B", "C", "D", "E", "F"]);
/**
 * 3つの強連結成分を含む有向グラフ: {A,B,C}(3頂点のサイクル)、{D,E}(2頂点のサイクル)、{F}(単独)。
 * SCC間はC→D、E→Fの橋渡し辺で繋がっており、SCCを1つにまとめた縮約グラフはDAGになる。
 */
export const SCC_EDGES: GraphEdge[] = [
  { id: "AB", from: "A", to: "B", weight: 1 },
  { id: "BC", from: "B", to: "C", weight: 1 },
  { id: "CA", from: "C", to: "A", weight: 1 },
  { id: "CD", from: "C", to: "D", weight: 1 },
  { id: "DE", from: "D", to: "E", weight: 1 },
  { id: "ED", from: "E", to: "D", weight: 1 },
  { id: "EF", from: "E", to: "F", weight: 1 },
];

/**
 * Tarjanの強連結成分分解のステップ列を生成する。
 * DFSで各頂点に発見時刻(index)とlow-link値(自分自身か、DFS木の子孫からの後退辺で到達できる
 * 最小の発見時刻)を割り当てる。low-link=発見時刻の頂点はSCCの根であり、
 * その時点でスタックに積まれている(まだどのSCCにも属していない)頂点を根まで全て取り出せば、
 * それが1つの強連結成分になる。深さ優先探索1回だけで全SCCを求められるのが特徴。
 */
export function tarjanSccSteps(): GraphFrame[] {
  const nodes = SCC_NODES;
  const edges = SCC_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: "DFS1回で強連結成分(SCC)を求めるTarjanのアルゴリズムを開始",
    },
  ];

  let index = 0;
  const indices = new Map<string, number>();
  const lowlinks = new Map<string, number>();
  const onStack = new Set<string>();
  const stack: string[] = [];
  const sccResults: string[][] = [];

  const outgoing = (id: string) => edges.filter((e) => e.from === id);

  const strongconnect = (v: string) => {
    indices.set(v, index);
    lowlinks.set(v, index);
    index++;
    stack.push(v);
    onStack.add(v);
    nodeStates[v] = "visited";
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `頂点${v}を訪問(発見時刻=${indices.get(v)})、スタックに積む`,
    });

    for (const edge of outgoing(v)) {
      const w = edge.to;
      edgeStates[edge.id] = "checking";
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: {},
        description: `辺${v}→${w}を検査`,
      });

      if (!indices.has(w)) {
        edgeStates[edge.id] = "tree";
        strongconnect(w);
        lowlinks.set(v, Math.min(lowlinks.get(v)!, lowlinks.get(w)!));
        frames.push({
          nodeStates: { ...nodeStates },
          edgeStates: { ...edgeStates },
          distances: {},
          description: `頂点${w}の探索から戻る。low-link[${v}]を${lowlinks.get(v)}に更新`,
        });
      } else if (onStack.has(w)) {
        lowlinks.set(v, Math.min(lowlinks.get(v)!, indices.get(w)!));
        frames.push({
          nodeStates: { ...nodeStates },
          edgeStates: { ...edgeStates },
          distances: {},
          description: `頂点${w}はスタック上(同じSCCの候補) → low-link[${v}]を${lowlinks.get(v)}に更新`,
        });
      } else {
        edgeStates[edge.id] = "idle";
      }
    }

    if (lowlinks.get(v) === indices.get(v)) {
      const scc: string[] = [];
      let w: string;
      do {
        w = stack.pop()!;
        onStack.delete(w);
        nodeStates[w] = "settled";
        scc.push(w);
      } while (w !== v);
      sccResults.push(scc);
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: {},
        description: `頂点${v}はSCCの根(low-link=発見時刻) → {${scc.join(",")}}を1つの強連結成分として確定`,
      });
    }
  };

  for (const node of nodes) {
    if (!indices.has(node.id)) strongconnect(node.id);
  }

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: `計算完了。強連結成分: ${sccResults.map((s) => `{${s.join(",")}}`).join(", ")}`,
  });

  return frames;
}

/** CLRS(Cormen等)の教科書に登場する古典的な最大流ネットワーク例。既知の最大流=23。 */
export const FLOW_NODES: GraphNode[] = circleLayout(["S", "V1", "V2", "V3", "V4", "T"]);
export const FLOW_EDGES: GraphEdge[] = [
  { id: "S-V1", from: "S", to: "V1", weight: 16 },
  { id: "S-V2", from: "S", to: "V2", weight: 13 },
  { id: "V1-V3", from: "V1", to: "V3", weight: 12 },
  { id: "V2-V1", from: "V2", to: "V1", weight: 4 },
  { id: "V3-V2", from: "V3", to: "V2", weight: 9 },
  { id: "V2-V4", from: "V2", to: "V4", weight: 14 },
  { id: "V4-V3", from: "V4", to: "V3", weight: 7 },
  { id: "V3-T", from: "V3", to: "T", weight: 20 },
  { id: "V4-T", from: "V4", to: "T", weight: 4 },
];
const FLOW_SOURCE = "S";
const FLOW_SINK = "T";

/**
 * Edmonds-Karp法(BFSで最短の増加パスを毎回探すFord-Fulkerson法)のステップ列を生成する。
 * 各辺の残余容量は「まだ流せる分(容量-現在の流量)」だけでなく、「今まで流した分を打ち消せる分」
 * (逆向きの残余辺)も含めて計算する——この残余グラフの考え方こそがFord-Fulkerson系アルゴリズムの核心であり、
 * 一度選んだ増加パスが必ずしも最終的な最大流の一部になるとは限らないことを可能にする実装になっている。
 * ただしこのグラフ・このBFS順序では、たまたま全ての増加パスが順方向の辺だけで構成され、
 * 逆向きの残余辺(既存の流れを打ち消す操作)は実際には使われずに最大流23が求まる
 * (node --experimental-strip-typesでの直接実行で確認済み)。
 */
export function edmondsKarpSteps(): GraphFrame[] {
  const nodes = FLOW_NODES;
  const edges = FLOW_EDGES;

  const realCapacity = new Map<string, number>();
  const flow = new Map<string, number>();
  for (const e of edges) {
    realCapacity.set(`${e.from}->${e.to}`, e.weight);
    flow.set(`${e.from}->${e.to}`, 0);
  }

  const adjacency = new Map<string, Set<string>>();
  const addAdjacency = (a: string, b: string) => {
    if (!adjacency.has(a)) adjacency.set(a, new Set());
    adjacency.get(a)!.add(b);
  };
  for (const e of edges) {
    addAdjacency(e.from, e.to);
    addAdjacency(e.to, e.from);
  }

  const residualCap = (a: string, b: string): number => {
    if (realCapacity.has(`${a}->${b}`)) {
      return realCapacity.get(`${a}->${b}`)! - flow.get(`${a}->${b}`)!;
    }
    if (realCapacity.has(`${b}->${a}`)) {
      return flow.get(`${b}->${a}`)!;
    }
    return 0;
  };

  const pushFlow = (a: string, b: string, amount: number) => {
    if (realCapacity.has(`${a}->${b}`)) {
      flow.set(`${a}->${b}`, flow.get(`${a}->${b}`)! + amount);
    } else {
      flow.set(`${b}->${a}`, flow.get(`${b}->${a}`)! - amount);
    }
  };

  const edgeIdBetween = (a: string, b: string): string => {
    const forward = edges.find((e) => e.from === a && e.to === b);
    const backward = edges.find((e) => e.from === b && e.to === a);
    return (forward ?? backward)!.id;
  };

  const bfsAugmentingPath = (): string[] | null => {
    const parent = new Map<string, string>();
    const visited = new Set<string>([FLOW_SOURCE]);
    const queue: string[] = [FLOW_SOURCE];
    while (queue.length > 0) {
      const u = queue.shift()!;
      if (u === FLOW_SINK) break;
      for (const v of adjacency.get(u) ?? []) {
        if (visited.has(v) || residualCap(u, v) <= 0) continue;
        visited.add(v);
        parent.set(v, u);
        queue.push(v);
      }
    }
    if (!visited.has(FLOW_SINK)) return null;
    const path: string[] = [FLOW_SINK];
    let cur = FLOW_SINK;
    while (cur !== FLOW_SOURCE) {
      cur = parent.get(cur)!;
      path.push(cur);
    }
    path.reverse();
    return path;
  };

  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const currentLabels = (): Record<string, string> =>
    Object.fromEntries(edges.map((e) => [e.id, `${flow.get(`${e.from}->${e.to}`)}/${e.weight}`]));

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: currentLabels(),
      description: "各辺のラベルを「現在の流量/容量」で表示。Edmonds-Karp法(BFSで最短の増加パスを探す)を開始",
    },
  ];

  let totalFlow = 0;
  let round = 0;
  for (;;) {
    const path = bfsAugmentingPath();
    if (!path) break;
    round++;

    const pathNodeStates = { ...nodeStates };
    path.forEach((n) => {
      pathNodeStates[n] = "visited";
    });
    const pathEdgeStates = { ...edgeStates };
    const pathEdgeIds: string[] = [];
    for (let i = 0; i < path.length - 1; i++) {
      const id = edgeIdBetween(path[i], path[i + 1]);
      pathEdgeIds.push(id);
      pathEdgeStates[id] = "checking";
    }
    frames.push({
      nodeStates: pathNodeStates,
      edgeStates: pathEdgeStates,
      distances: {},
      edgeLabels: currentLabels(),
      description: `[ラウンド${round}] BFSで増加パス ${path.join("→")} を発見`,
    });

    let bottleneck = Infinity;
    for (let i = 0; i < path.length - 1; i++) {
      bottleneck = Math.min(bottleneck, residualCap(path[i], path[i + 1]));
    }
    for (let i = 0; i < path.length - 1; i++) {
      pushFlow(path[i], path[i + 1], bottleneck);
    }
    totalFlow += bottleneck;

    const afterEdgeStates = { ...edgeStates };
    pathEdgeIds.forEach((id) => {
      afterEdgeStates[id] = "relaxed";
    });
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: afterEdgeStates,
      distances: {},
      edgeLabels: currentLabels(),
      description: `ボトルネック容量${bottleneck}だけ流量を増加(累計流量: ${totalFlow})`,
    });
  }

  nodes.forEach((n) => {
    nodeStates[n.id] = "settled";
  });
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: currentLabels(),
    description: `計算完了。最大流は${totalFlow}(ソースからシンクへの増加パスがこれ以上見つからない)`,
  });

  return frames;
}

/**
 * Ford-Fulkerson法のステップ列を生成する。Edmonds-Karp法(BFSで最短の増加パスを探す)との
 * 違いは増加パスの探し方だけで、残余グラフの考え方(residualCap/pushFlow)は共通。
 * ここではDFSで見つかった最初の増加パスをそのまま使う——BFSと違って最短パスとは限らないため、
 * 一般には増加パスの本数が増えやすく(最悪ケースの反復回数は容量の値に依存しうる)、
 * Edmonds-Karp法がFord-Fulkerson法の「BFS版」として計算量を多項式に抑える改良である
 * ことを対比できる。同じ最大流ネットワーク(既知の最大流=23)を使う。
 */
export function fordFulkersonSteps(): GraphFrame[] {
  const nodes = FLOW_NODES;
  const edges = FLOW_EDGES;

  const realCapacity = new Map<string, number>();
  const flow = new Map<string, number>();
  for (const e of edges) {
    realCapacity.set(`${e.from}->${e.to}`, e.weight);
    flow.set(`${e.from}->${e.to}`, 0);
  }

  const adjacency = new Map<string, Set<string>>();
  const addAdjacency = (a: string, b: string) => {
    if (!adjacency.has(a)) adjacency.set(a, new Set());
    adjacency.get(a)!.add(b);
  };
  for (const e of edges) {
    addAdjacency(e.from, e.to);
    addAdjacency(e.to, e.from);
  }

  const residualCap = (a: string, b: string): number => {
    if (realCapacity.has(`${a}->${b}`)) {
      return realCapacity.get(`${a}->${b}`)! - flow.get(`${a}->${b}`)!;
    }
    if (realCapacity.has(`${b}->${a}`)) {
      return flow.get(`${b}->${a}`)!;
    }
    return 0;
  };

  const pushFlow = (a: string, b: string, amount: number) => {
    if (realCapacity.has(`${a}->${b}`)) {
      flow.set(`${a}->${b}`, flow.get(`${a}->${b}`)! + amount);
    } else {
      flow.set(`${b}->${a}`, flow.get(`${b}->${a}`)! - amount);
    }
  };

  const edgeIdBetween = (a: string, b: string): string => {
    const forward = edges.find((e) => e.from === a && e.to === b);
    const backward = edges.find((e) => e.from === b && e.to === a);
    return (forward ?? backward)!.id;
  };

  const dfsAugmentingPath = (): string[] | null => {
    const visited = new Set<string>([FLOW_SOURCE]);
    const path: string[] = [FLOW_SOURCE];
    const walk = (u: string): boolean => {
      if (u === FLOW_SINK) return true;
      for (const v of adjacency.get(u) ?? []) {
        if (visited.has(v) || residualCap(u, v) <= 0) continue;
        visited.add(v);
        path.push(v);
        if (walk(v)) return true;
        path.pop();
      }
      return false;
    };
    return walk(FLOW_SOURCE) ? path : null;
  };

  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const currentLabels = (): Record<string, string> =>
    Object.fromEntries(edges.map((e) => [e.id, `${flow.get(`${e.from}->${e.to}`)}/${e.weight}`]));

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: currentLabels(),
      description: "各辺のラベルを「現在の流量/容量」で表示。Ford-Fulkerson法(DFSで増加パスを探す)を開始",
    },
  ];

  let totalFlow = 0;
  let round = 0;
  for (;;) {
    const path = dfsAugmentingPath();
    if (!path) break;
    round++;

    const pathNodeStates = { ...nodeStates };
    path.forEach((n) => {
      pathNodeStates[n] = "visited";
    });
    const pathEdgeStates = { ...edgeStates };
    const pathEdgeIds: string[] = [];
    for (let i = 0; i < path.length - 1; i++) {
      const id = edgeIdBetween(path[i], path[i + 1]);
      pathEdgeIds.push(id);
      pathEdgeStates[id] = "checking";
    }
    frames.push({
      nodeStates: pathNodeStates,
      edgeStates: pathEdgeStates,
      distances: {},
      edgeLabels: currentLabels(),
      description: `[ラウンド${round}] DFSで増加パス ${path.join("→")} を発見`,
    });

    let bottleneck = Infinity;
    for (let i = 0; i < path.length - 1; i++) {
      bottleneck = Math.min(bottleneck, residualCap(path[i], path[i + 1]));
    }
    for (let i = 0; i < path.length - 1; i++) {
      pushFlow(path[i], path[i + 1], bottleneck);
    }
    totalFlow += bottleneck;

    const afterEdgeStates = { ...edgeStates };
    pathEdgeIds.forEach((id) => {
      afterEdgeStates[id] = "relaxed";
    });
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: afterEdgeStates,
      distances: {},
      edgeLabels: currentLabels(),
      description: `ボトルネック容量${bottleneck}だけ流量を増加(累計流量: ${totalFlow})`,
    });
  }

  nodes.forEach((n) => {
    nodeStates[n.id] = "settled";
  });
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: currentLabels(),
    description: `計算完了。最大流は${totalFlow}(ソースからシンクへの増加パスがこれ以上見つからない)`,
  });

  return frames;
}

/**
 * Dinic法のステップ列を生成する。Edmonds-Karp法が「1回のBFSにつき増加パス1本」なのに対し、
 * Dinic法は「BFSでレベルグラフ(各頂点のソースからの距離)を1回構築したら、
 * そのレベルグラフ上でDFSを使い、レベルが1ずつ増える辺だけを辿って複数の増加パスを
 * 一気に(ブロッキングフローとして)流す」という2段階を繰り返す。
 * 1フェーズで複数の増加パスをまとめて処理できるため、一般にEdmonds-Karp法より高速。
 * 同じ最大流ネットワーク(既知の最大流=23)を使い、既存のGraphFrame.edgeLabels基盤を再利用する。
 */
export function dinicSteps(): GraphFrame[] {
  const nodes = FLOW_NODES;
  const edges = FLOW_EDGES;

  const realCapacity = new Map<string, number>();
  const flow = new Map<string, number>();
  for (const e of edges) {
    realCapacity.set(`${e.from}->${e.to}`, e.weight);
    flow.set(`${e.from}->${e.to}`, 0);
  }

  const adjacency = new Map<string, string[]>();
  const addAdjacency = (a: string, b: string) => {
    if (!adjacency.has(a)) adjacency.set(a, []);
    adjacency.get(a)!.push(b);
  };
  for (const e of edges) {
    addAdjacency(e.from, e.to);
    addAdjacency(e.to, e.from);
  }

  const residualCap = (a: string, b: string): number => {
    if (realCapacity.has(`${a}->${b}`)) {
      return realCapacity.get(`${a}->${b}`)! - flow.get(`${a}->${b}`)!;
    }
    if (realCapacity.has(`${b}->${a}`)) {
      return flow.get(`${b}->${a}`)!;
    }
    return 0;
  };
  const pushFlow = (a: string, b: string, amount: number) => {
    if (realCapacity.has(`${a}->${b}`)) {
      flow.set(`${a}->${b}`, flow.get(`${a}->${b}`)! + amount);
    } else {
      flow.set(`${b}->${a}`, flow.get(`${b}->${a}`)! - amount);
    }
  };

  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const currentLabels = (): Record<string, string> =>
    Object.fromEntries(edges.map((e) => [e.id, `${flow.get(`${e.from}->${e.to}`)}/${e.weight}`]));

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: currentLabels(),
      description:
        "Dinic法を開始。BFSでレベルグラフを構築してからDFSでブロッキングフローを一気に流す、という2段階を繰り返す",
    },
  ];

  const bfsLevels = (): Map<string, number> | null => {
    const level = new Map<string, number>();
    level.set(FLOW_SOURCE, 0);
    const queue: string[] = [FLOW_SOURCE];
    while (queue.length > 0) {
      const u = queue.shift()!;
      for (const v of adjacency.get(u) ?? []) {
        if (level.has(v) || residualCap(u, v) <= 0) continue;
        level.set(v, level.get(u)! + 1);
        queue.push(v);
      }
    }
    return level.has(FLOW_SINK) ? level : null;
  };

  let totalFlow = 0;
  let phase = 0;
  for (;;) {
    const level = bfsLevels();
    if (!level) break;
    phase++;

    const levelDesc = [...level.entries()].map(([k, v]) => `${k}=${v}`).join(", ");
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: currentLabels(),
      description: `[フェーズ${phase}] BFSでレベルグラフを計算: ${levelDesc}`,
    });

    const iter = new Map<string, number>();
    const dfs = (u: string, pushed: number): number => {
      if (u === FLOW_SINK) return pushed;
      const neighbors = adjacency.get(u) ?? [];
      let idx = iter.get(u) ?? 0;
      for (; idx < neighbors.length; idx++) {
        const v = neighbors[idx];
        if ((level.get(v) ?? -1) !== (level.get(u) ?? -1) + 1 || residualCap(u, v) <= 0) continue;
        const result = dfs(v, Math.min(pushed, residualCap(u, v)));
        if (result > 0) {
          iter.set(u, idx);
          pushFlow(u, v, result);
          return result;
        }
      }
      iter.set(u, neighbors.length);
      return 0;
    };

    let phaseFlow = 0;
    for (;;) {
      const pushed = dfs(FLOW_SOURCE, Infinity);
      if (pushed === 0) break;
      phaseFlow += pushed;
      totalFlow += pushed;
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: {},
        edgeLabels: currentLabels(),
        description: `[フェーズ${phase}] ブロッキングフローに${pushed}を追加(累計流量: ${totalFlow})`,
      });
    }

    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: currentLabels(),
      description: `[フェーズ${phase}] ブロッキングフロー完了(このフェーズで${phaseFlow}増加)。次のフェーズへ`,
    });
  }

  nodes.forEach((n) => {
    nodeStates[n.id] = "settled";
  });
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: currentLabels(),
    description: `計算完了。最大流は${totalFlow}`,
  });

  return frames;
}

/**
 * 二部グラフの最大マッチング例(CLRSの教科書に登場する古典的な例)。
 * L1はR1・R2の両方と、L3はR2・R3の両方とつながっており、
 * L2はR1としかつながっていない。貪欲に左から順にマッチさせると
 * L1-R1、L2は行き場を失い、L3-R2が決まってR3が余る、という準最適な結果になりがちだが、
 * 実際の最大マッチングは3組全て(L1-R2、L2-R1、L3-R3)であり、
 * それを見つけるには「L2から始まり、既存のマッチングを1つ迂回する」長さ5の増加パスが必要になる
 * ——ホップクロフト・カープ法が単純な貪欲法より賢い理由を体感できる最小の例になっている。
 */
export const BIPARTITE_L_IDS = ["L1", "L2", "L3"];
export const BIPARTITE_R_IDS = ["R1", "R2", "R3"];
export const BIPARTITE_NODES: GraphNode[] = [
  ...BIPARTITE_L_IDS.map((id, i) => ({ id, label: id, x: 0.22, y: 0.2 + i * 0.3 })),
  ...BIPARTITE_R_IDS.map((id, i) => ({ id, label: id, x: 0.78, y: 0.2 + i * 0.3 })),
];
export const BIPARTITE_EDGES: GraphEdge[] = [
  { id: "L1-R1", from: "L1", to: "R1", weight: 1 },
  { id: "L1-R2", from: "L1", to: "R2", weight: 1 },
  { id: "L2-R1", from: "L2", to: "R1", weight: 1 },
  { id: "L3-R2", from: "L3", to: "R2", weight: 1 },
  { id: "L3-R3", from: "L3", to: "R3", weight: 1 },
];
const HOPCROFT_KARP_NIL = "NIL";

/**
 * ホップクロフト・カープ法のステップ列を生成する。Ford-Fulkerson系アルゴリズムと同じ
 * 「増加パスを見つけてはマッチングを反転する」という発想を土台にしつつ、二部グラフという
 * 構造に特化し、1フェーズで複数の増加パスをまとめて処理することで高速化する:
 * (1) BFSで、未マッチの左頂点から到達できる最短の増加パス長(レイヤー)を全頂点に割り当てる、
 * (2) そのレイヤーに沿ったDFSで、互いに頂点が重ならない増加パスをできるだけ多く同時に見つける、
 * (3) 見つけた全てのパスに沿ってマッチングを反転する——という3ステップを1フェーズとして繰り返す。
 * Dinic法の「BFSでレベルグラフ→DFSでブロッキングフロー」という2段階構成と同型であることが分かる。
 */
export function hopcroftKarpSteps(): GraphFrame[] {
  const nodes = BIPARTITE_NODES;
  const edges = BIPARTITE_EDGES;

  const adjacency = new Map<string, string[]>();
  BIPARTITE_L_IDS.forEach((l) =>
    adjacency.set(l, edges.filter((e) => e.from === l).map((e) => e.to)),
  );

  const matchL = new Map<string, string | null>();
  const matchR = new Map<string, string | null>();
  BIPARTITE_L_IDS.forEach((l) => matchL.set(l, null));
  BIPARTITE_R_IDS.forEach((r) => matchR.set(r, null));

  const edgeIdBetween = (l: string, r: string): string =>
    edges.find((e) => e.from === l && e.to === r)!.id;

  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const blankLabels = (): Record<string, string> =>
    Object.fromEntries(edges.map((e) => [e.id, ""]));

  const syncMatchedStates = () => {
    BIPARTITE_L_IDS.forEach((l) => {
      nodeStates[l] = matchL.get(l) ? "settled" : "idle";
    });
    BIPARTITE_R_IDS.forEach((r) => {
      nodeStates[r] = matchR.get(r) ? "settled" : "idle";
    });
    for (const e of edges) {
      edgeStates[e.id] = matchL.get(e.from) === e.to ? "tree" : "idle";
    }
  };

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: blankLabels(),
      description:
        "二部グラフの最大マッチングを求めるホップクロフト・カープ法を開始。左側L1〜L3・右側R1〜R3のどのペアも未マッチの状態",
    },
  ];

  let phase = 0;
  for (;;) {
    const dist = new Map<string, number>();
    const queue: string[] = [];
    BIPARTITE_L_IDS.forEach((l) => {
      if (!matchL.get(l)) {
        dist.set(l, 0);
        queue.push(l);
      } else {
        dist.set(l, Infinity);
      }
    });
    dist.set(HOPCROFT_KARP_NIL, Infinity);
    while (queue.length > 0) {
      const l = queue.shift()!;
      if (dist.get(l)! < dist.get(HOPCROFT_KARP_NIL)!) {
        for (const r of adjacency.get(l) ?? []) {
          const u = matchR.get(r) ?? HOPCROFT_KARP_NIL;
          if ((dist.get(u) ?? Infinity) === Infinity) {
            dist.set(u, dist.get(l)! + 1);
            if (u !== HOPCROFT_KARP_NIL) queue.push(u);
          }
        }
      }
    }
    if (dist.get(HOPCROFT_KARP_NIL) === Infinity) break;
    phase++;

    const distDisplay: Record<string, number | null> = {};
    BIPARTITE_L_IDS.forEach((l) => {
      const d = dist.get(l);
      distDisplay[l] = d === undefined || d === Infinity ? null : d;
    });
    syncMatchedStates();
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: distDisplay,
      edgeLabels: blankLabels(),
      description: `[フェーズ${phase}] BFSで未マッチ頂点からの最短増加パス長を計算(頂点下の数字がレイヤー)`,
    });

    let phaseAugmented = 0;
    const dfs = (l: string): boolean => {
      for (const r of adjacency.get(l) ?? []) {
        const u = matchR.get(r) ?? HOPCROFT_KARP_NIL;
        const eid = edgeIdBetween(l, r);
        const edgeSnapshot = { ...edgeStates };
        edgeSnapshot[eid] = "checking";
        frames.push({
          nodeStates: { ...nodeStates },
          edgeStates: edgeSnapshot,
          distances: distDisplay,
          edgeLabels: blankLabels(),
          description: `頂点${l}から辺${l}-${r}を検討(${r}の現在のマッチ相手: ${matchR.get(r) ?? "なし"})`,
        });
        if ((dist.get(u) ?? Infinity) === dist.get(l)! + 1) {
          if (u === HOPCROFT_KARP_NIL || dfs(u)) {
            matchL.set(l, r);
            matchR.set(r, l);
            return true;
          }
        }
      }
      dist.set(l, Infinity);
      return false;
    };

    BIPARTITE_L_IDS.forEach((l) => {
      if (!matchL.get(l)) {
        const augmented = dfs(l);
        if (augmented) {
          phaseAugmented++;
          syncMatchedStates();
          frames.push({
            nodeStates: { ...nodeStates },
            edgeStates: { ...edgeStates },
            distances: distDisplay,
            edgeLabels: blankLabels(),
            description: `頂点${l}から増加パスを発見しマッチングを反転(このフェーズで${phaseAugmented}本目)`,
          });
        }
      }
    });

    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: distDisplay,
      edgeLabels: blankLabels(),
      description: `[フェーズ${phase}] 完了。このフェーズで${phaseAugmented}本の増加パスをまとめて反映`,
    });
  }

  const totalMatching = [...matchL.values()].filter((v) => v !== null).length;
  syncMatchedStates();
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: blankLabels(),
    description: `計算完了。最大マッチングのサイズは${totalMatching}(これ以上増加パスが見つからない)`,
  });

  return frames;
}

/**
 * SPFA(Bellman-Ford法のキューによる高速化版)のステップ列を生成する。
 * 全辺を頂点数-1回律儀に繰り返すベルマン・フォード法と違い、実際に距離が更新された頂点だけを
 * キューに積んで再検討することで、多くのグラフで実際に検査する辺の数を減らす。
 * bellman-ford.mdと同じ有向グラフ(負の辺1本含む)を使い、最終的な距離が一致することを確認できる。
 */
export function spfaSteps(): GraphFrame[] {
  const nodes = SHORTEST_PATH_NODES;
  const edges = SHORTEST_PATH_EDGES;
  const start = SHORTEST_PATH_START;
  const dist = initDistances(nodes, start);
  const nodeStates = initNodeStates(nodes, "idle");
  nodeStates[start] = "visited";
  const edgeStates = initEdgeStates(edges, "idle");
  const inQueue = new Set<string>([start]);
  const queue: string[] = [start];

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: { ...dist },
      description: `初期状態(開始頂点${start}をキューに投入、距離0)`,
    },
  ];

  const outgoing = (id: string) => edges.filter((e) => e.from === id);

  while (queue.length > 0) {
    const v = queue.shift()!;
    inQueue.delete(v);
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: { ...dist },
      description: `頂点${v}をキューから取り出す(キュー内 ${queue.length}件)`,
    });

    for (const edge of outgoing(v)) {
      edgeStates[edge.id] = "checking";
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: { ...dist },
        description: `辺${edge.from}→${edge.to}(重み${edge.weight})を緩和できるか検査`,
      });

      const fromDist = dist[v];
      const candidate = fromDist === null ? null : fromDist + edge.weight;
      if (candidate !== null && (dist[edge.to] === null || candidate < dist[edge.to]!)) {
        dist[edge.to] = candidate;
        edgeStates[edge.id] = "relaxed";
        nodeStates[edge.to] = "visited";
        frames.push({
          nodeStates: { ...nodeStates },
          edgeStates: { ...edgeStates },
          distances: { ...dist },
          description: `緩和成功: dist[${edge.to}]を${candidate}に更新`,
        });
        if (!inQueue.has(edge.to)) {
          inQueue.add(edge.to);
          queue.push(edge.to);
          frames.push({
            nodeStates: { ...nodeStates },
            edgeStates: { ...edgeStates },
            distances: { ...dist },
            description: `頂点${edge.to}をキューに追加(再検討対象、キュー内 ${queue.length}件)`,
          });
        }
      } else {
        edgeStates[edge.id] = "idle";
      }
    }
  }

  nodes.forEach((n) => {
    nodeStates[n.id] = dist[n.id] !== null ? "settled" : "idle";
  });
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: { ...dist },
    description: "計算完了(SPFA: キューが空になるまで緩和を繰り返した。ベルマン・フォード法と同じ最短距離)",
  });

  return frames;
}

/**
 * 逆消去法(Reverse-Delete Algorithm)のステップ列を生成する。
 * クラスカル法とは逆に、辺を重みの大きい順に見ていき、取り除いても
 * グラフの連結性が保たれるならその辺を削除する、を繰り返して最小全域木を求める。
 * MST_EDGES(プリム法・クラスカル法と同じ無向グラフ)を使用。
 */
export function reverseDeleteSteps(): GraphFrame[] {
  const nodes = MST_NODES;
  const sortedEdges = [...MST_EDGES].sort((a, b) => b.weight - a.weight);
  const nodeStates = initNodeStates(nodes, "settled");
  const edgeStates = initEdgeStates(MST_EDGES, "tree");
  const remaining = new Set(MST_EDGES.map((e) => e.id));

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `辺を重みの大きい順にソート: ${sortedEdges.map((e) => `${e.from}-${e.to}(${e.weight})`).join(", ")}`,
    },
  ];

  const isConnectedWithout = (excludeId: string): boolean => {
    const adjacency = new Map<string, string[]>();
    nodes.forEach((n) => adjacency.set(n.id, []));
    for (const id of remaining) {
      if (id === excludeId) continue;
      const e = MST_EDGES.find((x) => x.id === id)!;
      adjacency.get(e.from)!.push(e.to);
      adjacency.get(e.to)!.push(e.from);
    }
    const visited = new Set<string>([nodes[0].id]);
    const stack = [nodes[0].id];
    while (stack.length > 0) {
      const v = stack.pop()!;
      for (const w of adjacency.get(v)!) {
        if (!visited.has(w)) {
          visited.add(w);
          stack.push(w);
        }
      }
    }
    return visited.size === nodes.length;
  };

  for (const edge of sortedEdges) {
    edgeStates[edge.id] = "checking";
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `辺${edge.from}-${edge.to}(重み${edge.weight})を仮に取り除けるか検討`,
    });

    if (isConnectedWithout(edge.id)) {
      remaining.delete(edge.id);
      edgeStates[edge.id] = "rejected";
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: {},
        description: `取り除いても連結性を保つため削除`,
      });
    } else {
      edgeStates[edge.id] = "tree";
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: {},
        description: `取り除くと非連結になるため残す(採用)`,
      });
    }
  }

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: "最小全域木が完成(重い辺から削除し、連結性が壊れる直前で残す判断を繰り返した)",
  });

  return frames;
}

/**
 * 橋(bridges-finding)・関節点(articulation-points)の両方で共有する無向グラフ。
 * 三角形{A,B,C}と三角形{D,E,F}を、辺C-Dだけで繋いだ構造——このC-Dが唯一の橋であり、
 * C・Dの2頂点がそれぞれ関節点(取り除くとグラフが非連結になる頂点)になる。
 */
export const BRIDGE_NODES: GraphNode[] = circleLayout(NODE_IDS);
export const BRIDGE_EDGES: GraphEdge[] = [
  { id: "AB", from: "A", to: "B", weight: 1 },
  { id: "BC", from: "B", to: "C", weight: 1 },
  { id: "CA", from: "C", to: "A", weight: 1 },
  { id: "CD", from: "C", to: "D", weight: 1 },
  { id: "DE", from: "D", to: "E", weight: 1 },
  { id: "EF", from: "E", to: "F", weight: 1 },
  { id: "FD", from: "F", to: "D", weight: 1 },
];

/**
 * 関節点探索のステップ列を生成する。DFSで各頂点に発見時刻(disc)とlow-link値
 * (自分自身か、DFS木の子孫からの後退辺で到達できる最小の発見時刻)を割り当て、
 * 「根でDFS木の子が2つ以上」または「非根の頂点uの子vについてlow[v]≥disc[u]」
 * のいずれかを満たす頂点uを関節点として検出する。
 */
export function articulationPointsSteps(): GraphFrame[] {
  const nodes = BRIDGE_NODES;
  const edges = BRIDGE_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: "DFSで発見時刻とlow-link値を計算し、関節点(取り除くと非連結になる頂点)を探す",
    },
  ];

  const disc = new Map<string, number>();
  const low = new Map<string, number>();
  let timer = 0;
  const articulation = new Set<string>();
  const adjacency = (id: string) => edges.filter((e) => e.from === id || e.to === id);

  const dfs = (u: string, parent: string | null) => {
    disc.set(u, timer);
    low.set(u, timer);
    timer++;
    nodeStates[u] = "visited";
    let children = 0;
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `頂点${u}を訪問(発見時刻=${disc.get(u)})`,
    });

    for (const edge of adjacency(u)) {
      const v = otherEnd(edge, u);
      if (v === parent) continue;
      edgeStates[edge.id] = "checking";
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: {},
        description: `辺${u}-${v}を検査`,
      });

      if (!disc.has(v)) {
        children++;
        edgeStates[edge.id] = "tree";
        dfs(v, u);
        low.set(u, Math.min(low.get(u)!, low.get(v)!));
        frames.push({
          nodeStates: { ...nodeStates },
          edgeStates: { ...edgeStates },
          distances: {},
          description: `頂点${v}から戻る。low[${u}]を${low.get(u)}に更新`,
        });
        if ((parent === null && children > 1) || (parent !== null && low.get(v)! >= disc.get(u)!)) {
          if (!articulation.has(u)) {
            articulation.add(u);
            frames.push({
              nodeStates: { ...nodeStates },
              edgeStates: { ...edgeStates },
              distances: {},
              description: `頂点${u}は関節点と判定(low[${v}]=${low.get(v)} ≥ disc[${u}]=${disc.get(u)}、または根で子が2つ以上)`,
            });
          }
        }
      } else {
        low.set(u, Math.min(low.get(u)!, disc.get(v)!));
        edgeStates[edge.id] = "idle";
      }
    }
    nodeStates[u] = "settled";
  };

  dfs(nodes[0].id, null);

  nodes.forEach((n) => {
    if (articulation.has(n.id)) nodeStates[n.id] = "visited";
  });
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: `計算完了。関節点: ${[...articulation].join(", ") || "なし"}`,
  });

  return frames;
}

/**
 * 橋(ブリッジ)探索のステップ列を生成する。関節点探索と全く同じDFS+low-linkの枠組みだが、
 * 判定条件が「low[v] > disc[u](等号を含まない)」になる点だけが異なる——
 * これは「その辺自身を除いて他に迂回路がない」という橋の定義に対応する。
 */
export function bridgesFindingSteps(): GraphFrame[] {
  const nodes = BRIDGE_NODES;
  const edges = BRIDGE_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: "DFSで発見時刻とlow-link値を計算し、橋(唯一の迂回不能な辺)を探す",
    },
  ];

  const disc = new Map<string, number>();
  const low = new Map<string, number>();
  let timer = 0;
  const bridges: string[] = [];
  const adjacency = (id: string) => edges.filter((e) => e.from === id || e.to === id);

  const dfs = (u: string, parentEdgeId: string | null) => {
    disc.set(u, timer);
    low.set(u, timer);
    timer++;
    nodeStates[u] = "visited";
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `頂点${u}を訪問(発見時刻=${disc.get(u)})`,
    });

    for (const edge of adjacency(u)) {
      if (edge.id === parentEdgeId) continue;
      const v = otherEnd(edge, u);
      edgeStates[edge.id] = "checking";
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: {},
        description: `辺${u}-${v}を検査`,
      });

      if (!disc.has(v)) {
        edgeStates[edge.id] = "tree";
        dfs(v, edge.id);
        low.set(u, Math.min(low.get(u)!, low.get(v)!));
        frames.push({
          nodeStates: { ...nodeStates },
          edgeStates: { ...edgeStates },
          distances: {},
          description: `頂点${v}から戻る。low[${u}]を${low.get(u)}に更新`,
        });
        if (low.get(v)! > disc.get(u)!) {
          bridges.push(edge.id);
          edgeStates[edge.id] = "tree";
          frames.push({
            nodeStates: { ...nodeStates },
            edgeStates: { ...edgeStates },
            distances: {},
            description: `辺${u}-${v}は橋と判定(low[${v}]=${low.get(v)} > disc[${u}]=${disc.get(u)}、迂回路がない)`,
          });
        }
      } else {
        low.set(u, Math.min(low.get(u)!, disc.get(v)!));
        edgeStates[edge.id] = "idle";
      }
    }
    nodeStates[u] = "settled";
  };

  dfs(nodes[0].id, null);

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: `計算完了。橋: ${bridges.map((id) => edges.find((e) => e.id === id)!).map((e) => `${e.from}-${e.to}`).join(", ") || "なし"}`,
  });

  return frames;
}

export const STABLE_MARRIAGE_MEN = ["M1", "M2", "M3"];
export const STABLE_MARRIAGE_WOMEN = ["W1", "W2", "W3"];
export const STABLE_MARRIAGE_MEN_PREFS: Record<string, string[]> = {
  M1: ["W1", "W2", "W3"],
  M2: ["W2", "W1", "W3"],
  M3: ["W1", "W2", "W3"],
};
export const STABLE_MARRIAGE_WOMEN_PREFS: Record<string, string[]> = {
  W1: ["M2", "M1", "M3"],
  W2: ["M1", "M2", "M3"],
  W3: ["M1", "M2", "M3"],
};
export const STABLE_MARRIAGE_NODES: GraphNode[] = [
  ...STABLE_MARRIAGE_MEN.map((id, i) => ({ id, label: id, x: 0.22, y: 0.2 + i * 0.3 })),
  ...STABLE_MARRIAGE_WOMEN.map((id, i) => ({ id, label: id, x: 0.78, y: 0.2 + i * 0.3 })),
];
export const STABLE_MARRIAGE_EDGES: GraphEdge[] = STABLE_MARRIAGE_MEN.flatMap((m) =>
  STABLE_MARRIAGE_WOMEN.map((w) => ({ id: `${m}-${w}`, from: m, to: w, weight: 1 })),
);

/**
 * Gale-Shapleyアルゴリズム(安定結婚問題)のステップ列を生成する。全員が相手の希望順位を
 * 持つ状態から、「男性側がまだプロポーズしていない中で最も好みの女性に順にプロポーズし、
 * 女性側はプロポーズされた相手と現在の婚約者を比較して、より好みの方だけを受け入れる」
 * ことを繰り返す——この単純な手続きだけで、誰も「今の相手より現在の状況を裏切りたくなる
 * ペア(不安定なペア)」が存在しない安定マッチングに必ず到達することが数学的に保証されている。
 */
export function stableMarriageProblemSteps(): GraphFrame[] {
  const men = STABLE_MARRIAGE_MEN;
  const women = STABLE_MARRIAGE_WOMEN;
  const nodes = STABLE_MARRIAGE_NODES;
  const edges = STABLE_MARRIAGE_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const edgeId = (m: string, w: string) => `${m}-${w}`;

  const nextProposalIndex = new Map<string, number>(men.map((m) => [m, 0]));
  const engagement = new Map<string, string | null>(women.map((w) => [w, null]));
  const freeMen = [...men];

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: "Gale-Shapleyアルゴリズムを開始。全ての男性が未婚(フリー)の状態から始める",
    },
  ];

  while (freeMen.length > 0) {
    const m = freeMen[0];
    const idx = nextProposalIndex.get(m)!;
    const w = STABLE_MARRIAGE_MEN_PREFS[m][idx];
    nextProposalIndex.set(m, idx + 1);
    edgeStates[edgeId(m, w)] = "checking";
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `${m}が最も希望順位の高い未プロポーズの相手${w}にプロポーズ`,
    });

    const currentPartner = engagement.get(w);
    if (currentPartner === null) {
      engagement.set(w, m);
      freeMen.shift();
      edgeStates[edgeId(m, w)] = "tree";
      nodeStates[m] = "settled";
      nodeStates[w] = "settled";
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: {},
        description: `${w}は未婚だったので${m}のプロポーズを受け入れ、婚約`,
      });
    } else {
      const partner = currentPartner!;
      const wPrefs = STABLE_MARRIAGE_WOMEN_PREFS[w];
      const prefersNew = wPrefs.indexOf(m) < wPrefs.indexOf(partner);
      if (prefersNew) {
        edgeStates[edgeId(partner, w)] = "rejected";
        engagement.set(w, m);
        freeMen.shift();
        freeMen.push(partner);
        edgeStates[edgeId(m, w)] = "tree";
        nodeStates[partner] = "idle";
        frames.push({
          nodeStates: { ...nodeStates },
          edgeStates: { ...edgeStates },
          distances: {},
          description: `${w}は現在の婚約者${partner}より${m}を好むため、乗り換えて${m}と婚約(${partner}はフリーに戻る)`,
        });
      } else {
        edgeStates[edgeId(m, w)] = "rejected";
        frames.push({
          nodeStates: { ...nodeStates },
          edgeStates: { ...edgeStates },
          distances: {},
          description: `${w}は現在の婚約者${partner}の方を好むため、${m}のプロポーズを拒否`,
        });
      }
    }
  }

  const pairs = women.map((w) => `${engagement.get(w)}-${w}`).join(", ");
  frames.push({
    nodeStates: initNodeStates(nodes, "settled"),
    edgeStates: { ...edgeStates },
    distances: {},
    description: `計算完了。安定マッチング: ${pairs}(どのペアも「お互いに今の相手より好み合っている」状況が存在しない)`,
  });

  return frames;
}

/**
 * Push-Relabel法(プレフロー・プッシュ法)による最大流のステップ列を生成する。
 * Ford-Fulkerson系アルゴリズムが「増加パスを1本ずつ見つけて全体に流す」のに対し、
 * Push-Relabel法は各頂点に「高さ(height)」を割り当て、height[u] > height[v]+1となる
 * 隣接辺があれば局所的に流量を押し出す(push)、押し出せる辺がなければ自分の高さを
 * 上げる(relabel)、という2つの局所操作だけを繰り返す——大域的な経路探索なしに
 * 局所的な操作の繰り返しだけで最大流に到達できる点が既存のFord-Fulkerson系と対照的。
 */
export function pushRelabelMaxFlowSteps(): GraphFrame[] {
  const nodes = FLOW_NODES;
  const edges = FLOW_EDGES;
  const n = nodes.length;
  const capacity = new Map<string, number>();
  edges.forEach((e) => capacity.set(e.id, e.weight));
  const reverseId = new Map<string, string>();
  const flow = new Map<string, number>();
  edges.forEach((e) => {
    flow.set(e.id, 0);
    const revId = `${e.to}-${e.from}-rev`;
    reverseId.set(e.id, revId);
  });

  const adjacency = new Map<string, { to: string; edgeId: string; isReverse: boolean }[]>();
  nodes.forEach((node) => adjacency.set(node.id, []));
  edges.forEach((e) => {
    adjacency.get(e.from)!.push({ to: e.to, edgeId: e.id, isReverse: false });
    adjacency.get(e.to)!.push({ to: e.from, edgeId: e.id, isReverse: true });
  });

  const residual = (edgeId: string, isReverse: boolean): number =>
    isReverse ? flow.get(edgeId)! : capacity.get(edgeId)! - flow.get(edgeId)!;

  const height = new Map<string, number>(nodes.map((node) => [node.id, node.id === FLOW_SOURCE ? n : 0]));
  const excess = new Map<string, number>(nodes.map((node) => [node.id, 0]));

  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const edgeLabels = (): Record<string, string> =>
    Object.fromEntries(edges.map((e) => [e.id, `${flow.get(e.id)}/${capacity.get(e.id)}`]));
  const heightDisplay = (): Record<string, number | null> =>
    Object.fromEntries(nodes.map((node) => [node.id, height.get(node.id)!]));

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: heightDisplay(),
      edgeLabels: edgeLabels(),
      description: `Push-Relabel法を開始。始点Sの高さをn=${n}(頂点数)に設定し、Sから出る全ての辺を容量いっぱいまで流す(前処理)`,
    },
  ];

  for (const e of edges.filter((e2) => e2.from === FLOW_SOURCE)) {
    flow.set(e.id, capacity.get(e.id)!);
    excess.set(e.to, excess.get(e.to)! + capacity.get(e.id)!);
    excess.set(FLOW_SOURCE, excess.get(FLOW_SOURCE)! - capacity.get(e.id)!);
    edgeStates[e.id] = "tree";
  }
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: heightDisplay(),
    edgeLabels: edgeLabels(),
    description: "前処理完了。Sから出る全ての辺が容量いっぱいまで流れ、隣接頂点に余剰(excess)が生じた",
  });

  let guard = 0;
  while (guard++ < 200) {
    const active = nodes.find((node) => node.id !== FLOW_SOURCE && node.id !== FLOW_SINK && excess.get(node.id)! > 0);
    if (!active) break;
    const u = active.id;
    nodeStates[u] = "visited";
    let pushed = false;
    for (const link of adjacency.get(u)!) {
      const res = residual(link.edgeId, link.isReverse);
      if (res > 0 && height.get(u)! === height.get(link.to)! + 1) {
        const amount = Math.min(excess.get(u)!, res);
        if (link.isReverse) flow.set(link.edgeId, flow.get(link.edgeId)! - amount);
        else flow.set(link.edgeId, flow.get(link.edgeId)! + amount);
        excess.set(u, excess.get(u)! - amount);
        excess.set(link.to, excess.get(link.to)! + amount);
        edgeStates[link.edgeId] = "tree";
        frames.push({
          nodeStates: { ...nodeStates },
          edgeStates: { ...edgeStates },
          distances: heightDisplay(),
          edgeLabels: edgeLabels(),
          description: `push: ${u}(高さ${height.get(u)})→${link.to}(高さ${height.get(link.to)})へ${amount}を押し出す`,
        });
        pushed = true;
        break;
      }
    }
    if (!pushed) {
      const minNeighborHeight = Math.min(
        ...adjacency.get(u)!.filter((link) => residual(link.edgeId, link.isReverse) > 0).map((link) => height.get(link.to)!),
      );
      height.set(u, minNeighborHeight + 1);
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: heightDisplay(),
        edgeLabels: edgeLabels(),
        description: `relabel: ${u}から押し出せる辺がないため、高さを${height.get(u)}に引き上げる`,
      });
    }
  }

  const maxFlow = edges.filter((e) => e.from === FLOW_SOURCE).reduce((sum, e) => sum + flow.get(e.id)!, 0);
  frames.push({
    nodeStates: initNodeStates(nodes, "settled"),
    edgeStates: { ...edgeStates },
    distances: heightDisplay(),
    edgeLabels: edgeLabels(),
    description: `計算完了。最大流=${maxFlow}(Edmonds-Karp法・Dinic法・Ford-Fulkerson法と同じ既知の最大流23と一致)`,
  });

  return frames;
}

export const HIERHOLZER_NODES: GraphNode[] = circleLayout(["A", "B", "C", "D", "E"]);
/**
 * 頂点Cを共有する2つの三角形{A,B,C}・{C,D,E}からなる無向グラフ(「8の字」型)。
 * 次数はA=2,B=2,C=4,D=2,E=2と全て偶数なので、オイラーの定理によりオイラー閉路が必ず存在する。
 */
export const HIERHOLZER_EDGES: GraphEdge[] = [
  { id: "AB", from: "A", to: "B", weight: 1 },
  { id: "BC", from: "B", to: "C", weight: 1 },
  { id: "CA", from: "C", to: "A", weight: 1 },
  { id: "CD", from: "C", to: "D", weight: 1 },
  { id: "DE", from: "D", to: "E", weight: 1 },
  { id: "EC", from: "E", to: "C", weight: 1 },
];

/**
 * ヒールホルツァーのアルゴリズムのステップ列を生成する。全頂点の次数が偶数であるという
 * 条件(オイラーの定理)を満たすグラフに対し、まず適当にスタートから戻ってくる閉路を1つ見つけ、
 * その閉路上に未使用の辺を持つ頂点があれば、そこからさらに部分閉路を見つけて元の閉路に
 * 挿入する、という操作を辺が尽きるまで繰り返すことで、全ての辺をちょうど1回ずつ通る
 * オイラー閉路を効率よく(辺の本数に比例する時間で)構築する。
 */
export function hierholzerAlgorithmSteps(): GraphFrame[] {
  const nodes = HIERHOLZER_NODES;
  const edges = HIERHOLZER_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const used = new Set<string>();

  const adjacency = new Map<string, { to: string; edgeId: string }[]>();
  nodes.forEach((node) => adjacency.set(node.id, []));
  edges.forEach((e) => {
    adjacency.get(e.from)!.push({ to: e.to, edgeId: e.id });
    adjacency.get(e.to)!.push({ to: e.from, edgeId: e.id });
  });

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: "ヒールホルツァーのアルゴリズムを開始。全頂点の次数が偶数なのでオイラー閉路が存在する",
    },
  ];

  let circuit: string[] = ["A"];
  let insertPos = 0;
  while (insertPos < circuit.length) {
    const v = circuit[insertPos];
    const unusedEdge = adjacency.get(v)!.find((link) => !used.has(link.edgeId));
    if (unusedEdge) {
      used.add(unusedEdge.edgeId);
      edgeStates[unusedEdge.edgeId] = "tree";
      nodeStates[v] = "visited";
      const subCircuit: string[] = [v];
      let cur = unusedEdge.to;
      subCircuit.push(cur);
      while (cur !== v) {
        const next = adjacency.get(cur)!.find((link) => !used.has(link.edgeId));
        if (!next) break;
        used.add(next.edgeId);
        edgeStates[next.edgeId] = "tree";
        cur = next.to;
        subCircuit.push(cur);
      }
      circuit = [...circuit.slice(0, insertPos), ...subCircuit, ...circuit.slice(insertPos + 1)];
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: {},
        description: `頂点${v}から部分閉路 ${subCircuit.join("→")} を見つけ、現在の経路に挿入: ${circuit.join("→")}`,
      });
    } else {
      insertPos++;
    }
  }

  frames.push({
    nodeStates: initNodeStates(nodes, "settled"),
    edgeStates: { ...edgeStates },
    distances: {},
    description: `計算完了。オイラー閉路: ${circuit.join("→")}(全${edges.length}辺をちょうど1回ずつ通る)`,
  });

  return frames;
}

export const TWO_SAT_VARIABLES = ["x1", "x2", "x3"];
/** (x1∨x2)∧(¬x1∨x3)∧(¬x2∨¬x3)という充足可能な2-CNF論理式。含意グラフのSCC分解で充足可能性を判定する。 */
export const TWO_SAT_CLAUSES: [string, string][] = [
  ["x1", "x2"],
  ["!x1", "x3"],
  ["!x2", "!x3"],
];

function twoSatNegate(lit: string): string {
  return lit.startsWith("!") ? lit.slice(1) : `!${lit}`;
}

export const TWO_SAT_NODES: GraphNode[] = circleLayout(["x1", "!x1", "x2", "!x2", "x3", "!x3"]);
export const TWO_SAT_EDGES: GraphEdge[] = TWO_SAT_CLAUSES.flatMap(([a, b], i) => [
  { id: `c${i}a`, from: twoSatNegate(a), to: b, weight: 1 },
  { id: `c${i}b`, from: twoSatNegate(b), to: a, weight: 1 },
]);

/**
 * 2-SAT問題(2-CNF論理式の充足可能性判定)のステップ列を生成する。各節(¬a∨b)を
 * 「aならばb」「bでないならaでない」という2本の含意(implication)に変換して有向グラフ
 * (含意グラフ)を作る——変数xとその否定¬xが同じ強連結成分(SCC)に含まれてしまう変数が
 * 1つでもあれば、x=真としてもx=偽としても矛盾するため充足不可能、逆に全変数でxと¬xが
 * 別のSCCに属していれば充足可能で、Tarjanの強連結成分分解1回で判定できる。
 */
export function twoSatSteps(): GraphFrame[] {
  const nodes = TWO_SAT_NODES;
  const edges = TWO_SAT_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `2-SATを開始。各節から含意グラフを構築し、Tarjanの強連結成分分解でxと¬xが同じSCCに入らないかを調べる`,
    },
  ];

  let index = 0;
  const indices = new Map<string, number>();
  const lowlinks = new Map<string, number>();
  const onStack = new Set<string>();
  const stack: string[] = [];
  const sccOf = new Map<string, number>();
  let sccCount = 0;
  const outgoing = (id: string) => edges.filter((e) => e.from === id);

  const strongconnect = (v: string) => {
    indices.set(v, index);
    lowlinks.set(v, index);
    index++;
    stack.push(v);
    onStack.add(v);
    nodeStates[v] = "visited";
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `頂点${v}を訪問(発見時刻=${indices.get(v)})`,
    });
    for (const edge of outgoing(v)) {
      const w = edge.to;
      if (!indices.has(w)) {
        edgeStates[edge.id] = "tree";
        strongconnect(w);
        lowlinks.set(v, Math.min(lowlinks.get(v)!, lowlinks.get(w)!));
      } else if (onStack.has(w)) {
        lowlinks.set(v, Math.min(lowlinks.get(v)!, indices.get(w)!));
      }
    }
    if (lowlinks.get(v) === indices.get(v)) {
      const component: string[] = [];
      let w: string;
      do {
        w = stack.pop()!;
        onStack.delete(w);
        sccOf.set(w, sccCount);
        nodeStates[w] = "settled";
        component.push(w);
      } while (w !== v);
      sccCount++;
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: {},
        description: `SCC#${sccCount - 1}を確定: {${component.join(",")}}`,
      });
    }
  };

  for (const node of nodes) {
    if (!indices.has(node.id)) strongconnect(node.id);
  }

  const variables = TWO_SAT_VARIABLES;
  const satisfiable = variables.every((v) => sccOf.get(v) !== sccOf.get(`!${v}`));
  const assignment = variables.map((v) => `${v}=${sccOf.get(v)! > sccOf.get(`!${v}`)! ? "真" : "偽"}`);

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: satisfiable
      ? `計算完了。全変数でxと¬xが別のSCCに属するため充足可能。1つの解: ${assignment.join(", ")}`
      : "計算完了。あるxで x と ¬x が同じSCCに属するため充足不可能",
  });

  return frames;
}

export const TEXTRANK_SENTENCES = ["A", "B", "C", "D"];
/** TextRankはPageRankと同じ反復計算だが、頂点=文、辺の重み=文同士の類似度という設定が異なる。 */
export const TEXTRANK_SIMILARITY: Record<string, number> = {
  AB: 0.6,
  AC: 0.2,
  BC: 0.5,
  BD: 0.1,
  CD: 0.7,
};
export const TEXTRANK_NODES: GraphNode[] = circleLayout(TEXTRANK_SENTENCES);
export const TEXTRANK_EDGES: GraphEdge[] = Object.entries(TEXTRANK_SIMILARITY).map(([key, w]) => ({
  id: key,
  from: key[0],
  to: key[1],
  weight: w,
}));
export const TEXTRANK_ITERATIONS = 8;
export const TEXTRANK_DAMPING = 0.85;

/**
 * TextRankのステップ列を生成する。PageRankが「リンクする/される」という有向関係を使うのに対し、
 * TextRankは文同士の類似度(無向・重み付き)を「辺」とみなし、同じべき乗法の反復更新を適用する——
 * 「他の重要な文と強く似ている文ほど重要」という、Webページのリンク構造をテキスト要約に
 * 転用した発想。上位スコアの文を抽出すれば、そのまま抽出型自動要約になる。
 */
export function textrankSteps(): GraphFrame[] {
  const nodes = TEXTRANK_NODES;
  const sentences = TEXTRANK_SENTENCES;
  const n = sentences.length;
  const d = TEXTRANK_DAMPING;

  const weight = (a: string, b: string): number => TEXTRANK_SIMILARITY[`${a}${b}`] ?? TEXTRANK_SIMILARITY[`${b}${a}`] ?? 0;
  const weightedDegree = new Map<string, number>(
    sentences.map((s) => [s, sentences.filter((t) => t !== s).reduce((sum, t) => sum + weight(s, t), 0)]),
  );

  let score = new Map<string, number>(sentences.map((s) => [s, 1 / n]));
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(TEXTRANK_EDGES, "idle");
  const scoreDisplay = (): Record<string, number | null> =>
    Object.fromEntries(sentences.map((s) => [s, Number(score.get(s)!.toFixed(4))]));

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: scoreDisplay(),
      description: `TextRankを開始。文${sentences.join(",")}のスコアを均等(1/${n})に初期化し、文同士の類似度を辺の重みとして反復更新する`,
    },
  ];

  for (let iter = 1; iter <= TEXTRANK_ITERATIONS; iter++) {
    const next = new Map<string, number>();
    sentences.forEach((s) => {
      const inSum = sentences
        .filter((t) => t !== s)
        .reduce((sum, t) => sum + (weight(s, t) / weightedDegree.get(t)!) * score.get(t)!, 0);
      next.set(s, (1 - d) / n + d * inSum);
    });
    score = next;
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: scoreDisplay(),
      description: `[反復${iter}] 各文のスコア = (1-d)/N + d×Σ(類似する文のスコア×類似度の重み/その文の総類似度)`,
    });
  }

  const ranked = [...score.entries()].sort((a, b) => b[1] - a[1]);
  frames.push({
    nodeStates: initNodeStates(nodes, "settled"),
    edgeStates: { ...edgeStates },
    distances: scoreDisplay(),
    description: `計算完了。要約に採用する順位: ${ranked.map(([s, r]) => `${s}(${r.toFixed(4)})`).join(" > ")}`,
  });

  return frames;
}

export const REGISTER_INTERFERENCE_NODES: GraphNode[] = circleLayout(["a", "b", "c", "d", "e"]);
/** 5つの一時変数の生存区間が重なる干渉グラフ。彩色数(クリーク数)は3。 */
export const REGISTER_INTERFERENCE_EDGES: GraphEdge[] = [
  { id: "ab", from: "a", to: "b", weight: 1 },
  { id: "ac", from: "a", to: "c", weight: 1 },
  { id: "bc", from: "b", to: "c", weight: 1 },
  { id: "cd", from: "c", to: "d", weight: 1 },
  { id: "ce", from: "c", to: "e", weight: 1 },
  { id: "de", from: "d", to: "e", weight: 1 },
];

/**
 * グラフ彩色によるレジスタ割り当てのステップ列を生成する。プログラム中の一時変数を頂点、
 * 「同時に生存している(生存区間が重なる)変数のペア」を辺とする干渉グラフを作ると、
 * レジスタ割り当て問題は「隣接する頂点が同じ色にならないように、できるだけ少ない色数で
 * 全頂点を彩色する」グラフ彩色問題そのものになる——次数の高い頂点から貪欲に、既に彩色済みの
 * 隣接頂点が使っていない最小の色を割り当てるWelsh-Powellの貪欲彩色法で近似的に解く。
 */
export function registerAllocationGraphColoringSteps(): GraphFrame[] {
  const nodes = REGISTER_INTERFERENCE_NODES;
  const edges = REGISTER_INTERFERENCE_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "tree");
  const colorOf = new Map<string, number>();
  const colorNames = ["R1", "R2", "R3", "R4"];

  const neighbors = new Map<string, string[]>();
  nodes.forEach((node) => neighbors.set(node.id, []));
  edges.forEach((e) => {
    neighbors.get(e.from)!.push(e.to);
    neighbors.get(e.to)!.push(e.from);
  });

  const order = [...nodes].sort((a, b) => neighbors.get(b.id)!.length - neighbors.get(a.id)!.length);
  const colorDisplay = (): Record<string, number | null> =>
    Object.fromEntries(nodes.map((n2) => [n2.id, colorOf.has(n2.id) ? colorOf.get(n2.id)! : null]));

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: colorDisplay(),
      description: `グラフ彩色によるレジスタ割り当てを開始。次数の高い頂点(変数)から順に、隣接する頂点が使っていない最小のレジスタ番号を貪欲に割り当てる`,
    },
  ];

  for (const node of order) {
    const usedColors = new Set(neighbors.get(node.id)!.map((nb) => colorOf.get(nb)).filter((c) => c !== undefined) as number[]);
    let color = 0;
    while (usedColors.has(color)) color++;
    colorOf.set(node.id, color);
    nodeStates[node.id] = "settled";
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: colorDisplay(),
      description: `変数${node.id}(次数${neighbors.get(node.id)!.length}): 隣接する変数が使用中の色{${[...usedColors].map((c) => colorNames[c]).join(",") || "なし"}}を避け、${colorNames[color]}を割り当て`,
    });
  }

  const colorsUsed = new Set(colorOf.values()).size;
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: colorDisplay(),
    description: `計算完了。${colorsUsed}色(レジスタ)で全変数を彩色できた(このグラフの彩色数の下限であるクリークサイズ3と一致)`,
  });

  return frames;
}

export const DE_BRUIJN_READS = ["ATGCA", "TGCAT", "GCATG"];
export const DE_BRUIJN_K = 4;

const DE_BRUIJN_KMER_LIST: string[] = (() => {
  const kmers = new Set<string>();
  for (const read of DE_BRUIJN_READS) {
    for (let i = 0; i + DE_BRUIJN_K <= read.length; i++) kmers.add(read.slice(i, i + DE_BRUIJN_K));
  }
  return [...kmers];
})();
const DE_BRUIJN_VERTICES: string[] = (() => {
  const prefixSet = new Set<string>();
  DE_BRUIJN_KMER_LIST.forEach((km) => {
    prefixSet.add(km.slice(0, -1));
    prefixSet.add(km.slice(1));
  });
  return [...prefixSet];
})();
export const DE_BRUIJN_NODES: GraphNode[] = circleLayout(DE_BRUIJN_VERTICES);
export const DE_BRUIJN_EDGES: GraphEdge[] = DE_BRUIJN_KMER_LIST.map((km, i) => ({
  id: `e${i}`,
  from: km.slice(0, -1),
  to: km.slice(1),
  weight: 1,
}));

/**
 * de Bruijnグラフによるゲノムアセンブリのステップ列を生成する。各リード(短い配列断片)を
 * 長さkの部分文字列(k-mer)に分解し、各k-merの「先頭k-1文字」を頂点、「末尾k-1文字」への
 * 遷移を辺とするグラフを構築する——このグラフ上でオイラー路(全ての辺をちょうど1回通る経路、
 * ヒールホルツァーのアルゴリズムで求まる)を見つけることが、元のゲノム配列の復元に対応する。
 */
export function deBruijnGraphAssemblySteps(): GraphFrame[] {
  const k = DE_BRUIJN_K;
  const kmerList = DE_BRUIJN_KMER_LIST;
  const vertices = DE_BRUIJN_VERTICES;
  const nodes = DE_BRUIJN_NODES;
  const edges = DE_BRUIJN_EDGES;

  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `de Bruijnグラフによるゲノムアセンブリを開始。${DE_BRUIJN_READS.length}本のリードをk=${k}のk-merに分解し、頂点=長さ${k - 1}の接頭辞/接尾辞、辺=k-merとするグラフを構築する`,
    },
  ];

  kmerList.forEach((km, i) => {
    edgeStates[`e${i}`] = "tree";
    nodeStates[km.slice(0, -1)] = "visited";
    nodeStates[km.slice(1)] = "visited";
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `k-mer"${km}"から辺 "${km.slice(0, -1)}"→"${km.slice(1)}" を追加`,
    });
  });

  const inDeg = new Map<string, number>(vertices.map((v) => [v, 0]));
  const outDeg = new Map<string, number>(vertices.map((v) => [v, 0]));
  edges.forEach((e) => {
    outDeg.set(e.from, outDeg.get(e.from)! + 1);
    inDeg.set(e.to, inDeg.get(e.to)! + 1);
  });
  const balanced = vertices.every((v) => inDeg.get(v) === outDeg.get(v));

  frames.push({
    nodeStates: initNodeStates(nodes, "settled"),
    edgeStates: { ...edgeStates },
    distances: {},
    description: `計算完了。${vertices.length}頂点・${edges.length}辺のde Bruijnグラフが完成。全頂点で入次数=出次数(${balanced ? "一致" : "不一致"})なのでオイラー閉路が存在し、元のゲノム配列を復元できる`,
  });

  return frames;
}

export const SUFFIX_AUTOMATON_STRING = "abcbc";

type SuffixAutomatonState = { len: number; link: number; transitions: Map<string, number> };

function buildSuffixAutomaton(s: string): SuffixAutomatonState[] {
  const states: SuffixAutomatonState[] = [{ len: 0, link: -1, transitions: new Map() }];
  let last = 0;
  for (const ch of s) {
    const cur = states.length;
    states.push({ len: states[last].len + 1, link: -1, transitions: new Map() });
    let p = last;
    while (p !== -1 && !states[p].transitions.has(ch)) {
      states[p].transitions.set(ch, cur);
      p = states[p].link;
    }
    if (p === -1) {
      states[cur].link = 0;
    } else {
      const q = states[p].transitions.get(ch)!;
      if (states[p].len + 1 === states[q].len) {
        states[cur].link = q;
      } else {
        const clone = states.length;
        states.push({ len: states[p].len + 1, link: states[q].link, transitions: new Map(states[q].transitions) });
        while (p !== -1 && states[p].transitions.get(ch) === q) {
          states[p].transitions.set(ch, clone);
          p = states[p].link;
        }
        states[q].link = clone;
        states[cur].link = clone;
      }
    }
    last = cur;
  }
  return states;
}

const SUFFIX_AUTOMATON_FINAL_STATES = buildSuffixAutomaton(SUFFIX_AUTOMATON_STRING);
export const SUFFIX_AUTOMATON_NODES: GraphNode[] = circleLayout(
  SUFFIX_AUTOMATON_FINAL_STATES.map((_, i) => `q${i}`),
);
export const SUFFIX_AUTOMATON_EDGES: GraphEdge[] = SUFFIX_AUTOMATON_FINAL_STATES.flatMap((st, i) =>
  [...st.transitions.entries()].map(([ch, to]) => ({ id: `q${i}-${ch}-q${to}`, from: `q${i}`, to: `q${to}`, weight: 1 })),
);

/**
 * 接尾辞オートマトン(suffix automaton)の構築ステップ列を生成する。文字列の全ての
 * 部分文字列を(接尾辞木より少ない)最大2n-1状態のDFAとして表現するデータ構造——
 * 1文字ずつ末尾に追加しながら、既存の状態を複製・分岐させる(クローン)ことで、
 * 「新しい文字を追加しても、これまでのどの部分文字列も正しく認識できる」という
 * 不変条件を保ったままオートマトンをオンラインに(1文字ずつ)構築していく。
 */
export function suffixAutomatonSteps(): GraphFrame[] {
  const s = SUFFIX_AUTOMATON_STRING;
  const nodes = SUFFIX_AUTOMATON_NODES;
  const edges = SUFFIX_AUTOMATON_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `接尾辞オートマトンの構築を開始。文字列"${s}"の全ての部分文字列を認識するDFAを1文字ずつオンラインに構築する`,
    },
  ];

  const states: SuffixAutomatonState[] = [{ len: 0, link: -1, transitions: new Map() }];
  let last = 0;
  let stepIndex = 0;

  for (const ch of s) {
    const cur = states.length;
    states.push({ len: states[last].len + 1, link: -1, transitions: new Map() });
    nodeStates[`q${cur}`] = "visited";
    let p = last;
    while (p !== -1 && !states[p].transitions.has(ch)) {
      states[p].transitions.set(ch, cur);
      edgeStates[`q${p}-${ch}-q${cur}`] = "tree";
      p = states[p].link;
    }
    if (p === -1) {
      states[cur].link = 0;
    } else {
      const q = states[p].transitions.get(ch)!;
      if (states[p].len + 1 === states[q].len) {
        states[cur].link = q;
      } else {
        const clone = states.length;
        states.push({ len: states[p].len + 1, link: states[q].link, transitions: new Map(states[q].transitions) });
        nodeStates[`q${clone}`] = "visited";
        states[q].transitions.forEach((to, c2) => {
          edgeStates[`q${clone}-${c2}-q${to}`] = "tree";
        });
        while (p !== -1 && states[p].transitions.get(ch) === q) {
          states[p].transitions.set(ch, clone);
          edgeStates[`q${p}-${ch}-q${clone}`] = "tree";
          p = states[p].link;
        }
        states[q].link = clone;
        states[cur].link = clone;
      }
    }
    last = cur;
    stepIndex++;
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `文字'${ch}'を追加(${stepIndex}/${s.length}文字目)。現在の状態数=${states.length}`,
    });
  }

  frames.push({
    nodeStates: initNodeStates(nodes, "settled"),
    edgeStates: { ...edgeStates },
    distances: {},
    description: `計算完了。文字列"${s}"の接尾辞オートマトンが完成(状態数=${states.length}、全ての部分文字列を認識できる)`,
  });

  return frames;
}

export const GRAPH_DATASETS: Record<string, GraphDataset> = {
  "bellman-ford": {
    nodes: SHORTEST_PATH_NODES,
    edges: SHORTEST_PATH_EDGES,
    directed: true,
  },
  prim: { nodes: MST_NODES, edges: MST_EDGES, directed: false },
  kruskal: { nodes: MST_NODES, edges: MST_EDGES, directed: false },
  "topological-sort": {
    nodes: SHORTEST_PATH_NODES,
    edges: SHORTEST_PATH_EDGES,
    directed: true,
  },
  boruvka: { nodes: MST_NODES, edges: MST_EDGES, directed: false },
  "union-find": { nodes: UNION_FIND_NODES, edges: UNION_FIND_EDGES, directed: false },
  "tarjan-scc": { nodes: SCC_NODES, edges: SCC_EDGES, directed: true },
  "edmonds-karp": { nodes: FLOW_NODES, edges: FLOW_EDGES, directed: true },
  dinic: { nodes: FLOW_NODES, edges: FLOW_EDGES, directed: true },
  "ford-fulkerson": { nodes: FLOW_NODES, edges: FLOW_EDGES, directed: true },
  "hopcroft-karp": { nodes: BIPARTITE_NODES, edges: BIPARTITE_EDGES, directed: false },
  kahn: { nodes: SHORTEST_PATH_NODES, edges: SHORTEST_PATH_EDGES, directed: true },
  johnson: { nodes: SHORTEST_PATH_NODES, edges: SHORTEST_PATH_EDGES, directed: true },
  "huffman-coding": { nodes: HUFFMAN_NODES, edges: HUFFMAN_EDGES, directed: true },
  "floyd-cycle-detection": { nodes: CYCLE_DETECTION_NODES, edges: CYCLE_DETECTION_EDGES, directed: true },
  "segment-tree": { nodes: SEGMENT_TREE_GRAPH_NODES, edges: SEGMENT_TREE_GRAPH_EDGES, directed: true },
  "skip-list": { nodes: SKIP_LIST_NODES, edges: SKIP_LIST_EDGES, directed: true },
  pagerank: { nodes: RANKING_GRAPH_NODES, edges: RANKING_GRAPH_EDGES, directed: true },
  hits: { nodes: RANKING_GRAPH_NODES, edges: RANKING_GRAPH_EDGES, directed: true },
  "consistent-hashing": { nodes: CONSISTENT_HASHING_NODES, edges: CONSISTENT_HASHING_EDGES, directed: false },
  "bully-algorithm": { nodes: BULLY_NODES, edges: BULLY_EDGES, directed: true },
  "two-phase-commit": { nodes: TWO_PHASE_COMMIT_NODES, edges: TWO_PHASE_COMMIT_EDGES, directed: true },
  raft: { nodes: RAFT_NODES, edges: RAFT_EDGES, directed: true },
  paxos: { nodes: PAXOS_NODES, edges: PAXOS_EDGES, directed: true },
  "vector-clocks": { nodes: VECTOR_CLOCK_NODES, edges: VECTOR_CLOCK_EDGES, directed: true },
  "decision-tree": { nodes: DECISION_TREE_GRAPH_NODES, edges: DECISION_TREE_GRAPH_EDGES, directed: true },
  fft: { nodes: FFT_NODES, edges: FFT_EDGES, directed: true },
  "branch-and-bound": { nodes: BNB_GRAPH_NODES, edges: BNB_GRAPH_EDGES, directed: true },
  minimax: { nodes: GAME_TREE_NODES, edges: GAME_TREE_EDGES, directed: true },
  "alpha-beta-pruning": { nodes: GAME_TREE_NODES, edges: GAME_TREE_EDGES, directed: true },
  "monte-carlo-tree-search": { nodes: GAME_TREE_NODES, edges: GAME_TREE_EDGES, directed: true },
  "thompson-construction": { nodes: THOMPSON_NFA_NODES, edges: THOMPSON_NFA_EDGES, directed: true },
  "subset-construction": { nodes: SUBSET_CONSTRUCTION_NODES, edges: SUBSET_CONSTRUCTION_EDGES, directed: true },
  "dfa-minimization": { nodes: SUBSET_CONSTRUCTION_NODES, edges: SUBSET_CONSTRUCTION_EDGES, directed: true },
  spfa: { nodes: SHORTEST_PATH_NODES, edges: SHORTEST_PATH_EDGES, directed: true },
  "reverse-delete-algorithm": { nodes: MST_NODES, edges: MST_EDGES, directed: false },
  "articulation-points": { nodes: BRIDGE_NODES, edges: BRIDGE_EDGES, directed: false },
  "bridges-finding": { nodes: BRIDGE_NODES, edges: BRIDGE_EDGES, directed: false },
  negamax: { nodes: GAME_TREE_NODES, edges: GAME_TREE_EDGES, directed: true },
  expectimax: { nodes: GAME_TREE_NODES, edges: GAME_TREE_EDGES, directed: true },
  "iterative-deepening-minimax": { nodes: GAME_TREE_NODES, edges: GAME_TREE_EDGES, directed: true },
  "stable-marriage-problem": { nodes: STABLE_MARRIAGE_NODES, edges: STABLE_MARRIAGE_EDGES, directed: false },
  "push-relabel-max-flow": { nodes: FLOW_NODES, edges: FLOW_EDGES, directed: true },
  "hierholzer-algorithm": { nodes: HIERHOLZER_NODES, edges: HIERHOLZER_EDGES, directed: false },
  "two-sat": { nodes: TWO_SAT_NODES, edges: TWO_SAT_EDGES, directed: true },
  textrank: { nodes: TEXTRANK_NODES, edges: TEXTRANK_EDGES, directed: false },
  "register-allocation-graph-coloring": {
    nodes: REGISTER_INTERFERENCE_NODES,
    edges: REGISTER_INTERFERENCE_EDGES,
    directed: false,
  },
  "de-bruijn-graph-assembly": { nodes: DE_BRUIJN_NODES, edges: DE_BRUIJN_EDGES, directed: true },
  "suffix-automaton": { nodes: SUFFIX_AUTOMATON_NODES, edges: SUFFIX_AUTOMATON_EDGES, directed: true },
};

/** 食事する哲学者問題のデモ用データ。5人の哲学者が円卓に座り、隣り合う哲学者と箸(フォーク)を共有する。
 * フォークiは哲学者iと哲学者(i+1)%5の間にある。 */
export const DINING_PHILOSOPHERS_NODES: GraphNode[] = circleLayout(["P0", "P1", "P2", "P3", "P4"]);
export const DINING_PHILOSOPHERS_EDGES: GraphEdge[] = [0, 1, 2, 3, 4].map((i) => ({
  id: `F${i}`,
  from: `P${i}`,
  to: `P${(i + 1) % 5}`,
  weight: 1,
}));

type PhilState = "thinking" | "hungry" | "eating";

/**
 * 食事する哲学者問題のステップ列を生成する。各哲学者は自分の左右のフォークを、
 * 資源の順序付けルール(番号の小さいフォークから取る)で取得する。ラウンドロビン・
 * スケジューラで1哲学者ずつ状態遷移させ、「箸を取れなければ待つ、取れれば次のフォークへ、
 * 両方揃えば食事」を繰り返し、全員が最低1回は食事できること(デッドロックが起きないこと)を
 * 確認する。
 */
export function diningPhilosophersSteps(): GraphFrame[] {
  const nodes = DINING_PHILOSOPHERS_NODES;
  const edges = DINING_PHILOSOPHERS_EDGES;
  const n = nodes.length;

  const forksOf = (i: number): number[] => {
    const left = (i - 1 + n) % n;
    const right = i;
    return left < right ? [left, right] : [right, left];
  };

  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const holder: (number | null)[] = new Array(n).fill(null);
  const state: PhilState[] = new Array(n).fill("thinking");
  const needIndex: number[] = new Array(n).fill(0);
  const eatRemain: number[] = new Array(n).fill(0);
  const eatenCount: number[] = new Array(n).fill(0);

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description:
        "食事する哲学者問題を開始。全員が「考え中」。資源の順序付け(番号の小さいフォークから取る)ルールでデッドロックを回避する",
    },
  ];

  const EAT_DURATION = 1;
  let round = 0;
  const maxRounds = 60;
  while (eatenCount.some((c) => c < 1) && round < maxRounds) {
    round++;
    for (let i = 0; i < n; i++) {
      if (state[i] === "thinking") {
        state[i] = "hungry";
        needIndex[i] = 0;
        nodeStates[`P${i}`] = "visited";
        frames.push({
          nodeStates: { ...nodeStates },
          edgeStates: { ...edgeStates },
          distances: {},
          description: `P${i}が空腹になり、フォーク${forksOf(i).join(",")}を番号の小さい順に取ろうとする`,
        });
      } else if (state[i] === "hungry") {
        const forks = forksOf(i);
        const want = forks[needIndex[i]];
        if (holder[want] === null) {
          holder[want] = i;
          edgeStates[`F${want}`] = "tree";
          needIndex[i]++;
          if (needIndex[i] === 2) {
            state[i] = "eating";
            eatRemain[i] = EAT_DURATION;
            nodeStates[`P${i}`] = "settled";
            frames.push({
              nodeStates: { ...nodeStates },
              edgeStates: { ...edgeStates },
              distances: {},
              description: `P${i}がフォーク${want}を取得し、両方のフォークが揃ったので食事を開始`,
            });
          } else {
            frames.push({
              nodeStates: { ...nodeStates },
              edgeStates: { ...edgeStates },
              distances: {},
              description: `P${i}がフォーク${want}を取得(1本目)。次にフォーク${forks[1]}を取ろうとする`,
            });
          }
        } else {
          frames.push({
            nodeStates: { ...nodeStates },
            edgeStates: { ...edgeStates },
            distances: {},
            description: `P${i}はフォーク${want}が塞がっている(P${holder[want]}が使用中)ので待機`,
          });
        }
      } else {
        eatRemain[i]--;
        if (eatRemain[i] <= 0) {
          const forks = forksOf(i);
          forks.forEach((f) => {
            holder[f] = null;
            edgeStates[`F${f}`] = "idle";
          });
          eatenCount[i]++;
          state[i] = "thinking";
          nodeStates[`P${i}`] = "idle";
          frames.push({
            nodeStates: { ...nodeStates },
            edgeStates: { ...edgeStates },
            distances: {},
            description: `P${i}が食事を終え、フォーク${forks.join(",")}を置いて再び考え始める(食事回数=${eatenCount[i]})`,
          });
        }
      }
    }
  }

  frames.push({
    nodeStates: initNodeStates(nodes, "idle"),
    edgeStates: initEdgeStates(edges, "idle"),
    distances: {},
    description: `計算完了。全${n}人の哲学者がデッドロックなく最低1回は食事できた(各自の食事回数: ${eatenCount
      .map((c, i) => `P${i}=${c}`)
      .join(", ")})`,
  });

  return frames;
}

/** ピーターソンのアルゴリズムのデモ用データ。2プロセスP0・P1の相互排他。 */
export const PETERSONS_NODES: GraphNode[] = [
  { id: "P0", label: "P0", x: 0.3, y: 0.5 },
  { id: "P1", label: "P1", x: 0.7, y: 0.5 },
];
export const PETERSONS_EDGES: GraphEdge[] = [{ id: "P0-P1", from: "P0", to: "P1", weight: 1 }];

/**
 * ピーターソンのアルゴリズムのステップ列を生成する。2つの共有変数flag[2]とturnだけで
 * 2プロセス間の相互排他を実現する。P0が先に臨界区間へ入り、その間にP1が入ろうとして
 * ビジーウェイトする様子、P0が退出した瞬間にP1が入れるようになる様子を確認する。
 */
export function petersonsAlgorithmSteps(): GraphFrame[] {
  const nodes = PETERSONS_NODES;
  const edges = PETERSONS_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const flag = { P0: 0, P1: 0 };

  const dist = (): Record<string, number | null> => ({ P0: flag.P0, P1: flag.P1 });

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: dist(),
      description:
        "ピーターソンのアルゴリズムを開始。flag[P0]=flag[P1]=0(頂点下の数字がflag)。まだどちらも臨界区間に興味なし",
    },
  ];

  flag.P0 = 1;
  nodeStates.P0 = "visited";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description: "P0: flag[P0]=1(入りたい表明)、turn=P1(相手に順番を譲る)",
  });

  edgeStates["P0-P1"] = "checking";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description:
      "P0: while(flag[P1] && turn==P1)を確認 → flag[P1]=0なので条件は偽 → 即座に臨界区間へ入る",
  });
  nodeStates.P0 = "settled";
  edgeStates["P0-P1"] = "idle";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description: "P0が臨界区間に入った",
  });

  flag.P1 = 1;
  nodeStates.P1 = "visited";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description: "P1: flag[P1]=1(入りたい表明)、turn=P0(相手に順番を譲る)",
  });

  edgeStates["P0-P1"] = "checking";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description:
      "P1: while(flag[P0] && turn==P0)を確認 → flag[P0]=1かつturn=P0なので条件は真 → ビジーウェイトで待機(P0はまだ臨界区間内)",
  });

  flag.P0 = 0;
  nodeStates.P0 = "idle";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description: "P0が臨界区間を退出。flag[P0]=0に戻す",
  });

  edgeStates["P0-P1"] = "idle";
  nodeStates.P1 = "settled";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description: "P1: 条件(flag[P0] && turn==P0)が偽になった(flag[P0]=0) → 待機を終え臨界区間へ入る",
  });

  flag.P1 = 0;
  nodeStates.P1 = "idle";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description:
      "計算完了。P1も臨界区間を退出しflag[P1]=0に戻した。2プロセス間の相互排他とデッドロックフリー性が確認できた",
  });

  return frames;
}

/** ベーカリーアルゴリズムのデモ用データ。3プロセスP0・P1・P2。 */
export const BAKERY_NODES: GraphNode[] = circleLayout(["P0", "P1", "P2"]);
export const BAKERY_EDGES: GraphEdge[] = [
  { id: "P0-P1", from: "P0", to: "P1", weight: 1 },
  { id: "P1-P2", from: "P1", to: "P2", weight: 1 },
  { id: "P0-P2", from: "P0", to: "P2", weight: 1 },
];

/**
 * ベーカリーアルゴリズムのステップ列を生成する。P0とP2が「同時に」整理券を発行し
 * (両者ともmax=0を見て同じ番号1を引いてしまう)、番号が同点の場合はプロセスIDの
 * 小さい方を優先する辞書式順序の比較によって同点が正しく解決される様子を示す。
 * その後P1が新たに整理券(番号2)を引き、既存の2人より後回しになる。
 */
export function bakeryAlgorithmSteps(): GraphFrame[] {
  const nodes = BAKERY_NODES;
  const edges = BAKERY_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const number: Record<string, number> = { P0: 0, P1: 0, P2: 0 };

  const dist = (): Record<string, number | null> => ({ ...number });

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: dist(),
      description: "ベーカリーアルゴリズムを開始。全プロセスのnumber=0(整理券なし)",
    },
  ];

  nodeStates.P0 = "visited";
  nodeStates.P2 = "visited";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description:
      "P0とP2が同時に臨界区間を要求。choosing[P0]=choosing[P2]=trueにして、現在の最大numberを調べる(まだ誰も持っていないので最大値=0)",
  });
  number.P0 = 1;
  number.P2 = 1;
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description: "P0とP2がどちらも番号1を引いてしまう(同点)。choosingをfalseに戻す",
  });

  nodeStates.P1 = "visited";
  number.P1 = 2;
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description: "P1が要求。現在の最大number(P0=1,P2=1)+1で番号2を引く",
  });

  edgeStates["P0-P1"] = "checking";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description: "P0がP1と比較: (number=1,id=0) < (number=2,id=1) → P0はP1を待たなくてよい",
  });
  edgeStates["P0-P1"] = "tree";

  edgeStates["P0-P2"] = "checking";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description:
      "P0がP2と比較: numberが同点(1=1)なのでプロセスIDで比較 → id 0 < 2 なのでP0の勝ち。P0が先に入れる",
  });
  edgeStates["P0-P2"] = "tree";

  nodeStates.P0 = "settled";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description: "P0が全プロセスに対して自分の番号が最小(またはID勝ち)であることを確認し、臨界区間へ入る",
  });

  number.P0 = 0;
  nodeStates.P0 = "idle";
  edgeStates["P0-P1"] = "idle";
  edgeStates["P0-P2"] = "idle";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description: "P0が臨界区間を退出し、number[P0]=0にリセット",
  });

  edgeStates["P0-P2"] = "checking";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description: "P2がP0を再確認: number[P0]=0(整理券なし)になったので、もう待つ必要はない",
  });
  edgeStates["P0-P2"] = "idle";
  edgeStates["P1-P2"] = "checking";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description: "P2がP1と比較: (number=1,id=2) < (number=2,id=1) → P2の勝ち",
  });
  edgeStates["P1-P2"] = "tree";
  nodeStates.P2 = "settled";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description: "P2が臨界区間へ入る",
  });

  number.P2 = 0;
  nodeStates.P2 = "idle";
  edgeStates["P1-P2"] = "idle";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description: "P2が臨界区間を退出し、number[P2]=0にリセット",
  });

  edgeStates["P0-P1"] = "checking";
  edgeStates["P1-P2"] = "checking";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description: "P1がP0・P2を再確認: どちらもnumber=0(整理券なし)になったので、もう待つ必要はない",
  });
  edgeStates["P0-P1"] = "idle";
  edgeStates["P1-P2"] = "idle";
  nodeStates.P1 = "settled";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description: "P1が臨界区間へ入る",
  });

  number.P1 = 0;
  nodeStates.P1 = "idle";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description:
      "計算完了。実行順序はP0→P2→P1(整理券番号の同点はプロセスIDの小さい方が優先され、正しく解決された)",
  });

  return frames;
}

/** 生産者消費者問題(セマフォ版)のデモ用データ。バッファサイズ2。 */
export const PRODUCER_CONSUMER_NODES: GraphNode[] = [
  { id: "Producer", label: "Producer", x: 0.15, y: 0.5 },
  { id: "Buffer", label: "Buffer", x: 0.5, y: 0.5 },
  { id: "Consumer", label: "Consumer", x: 0.85, y: 0.5 },
];
export const PRODUCER_CONSUMER_EDGES: GraphEdge[] = [
  { id: "Producer-Buffer", from: "Producer", to: "Buffer", weight: 1 },
  { id: "Buffer-Consumer", from: "Buffer", to: "Consumer", weight: 1 },
];
export const PRODUCER_CONSUMER_BUFFER_SIZE = 2;

/**
 * 生産者消費者問題(セマフォ版)のステップ列を生成する。empty(空きスロット数)・full(データ数)・
 * mutex(排他制御)の3つのセマフォを使い、バッファサイズ2に対して3個のアイテムを生産・消費する
 * シナリオを実行する。emptyが0になった時点で生産者が待たされる(バッファが満杯)様子を確認する。
 */
export function producerConsumerSemaphoreSteps(): GraphFrame[] {
  const nodes = PRODUCER_CONSUMER_NODES;
  const edges = PRODUCER_CONSUMER_EDGES;
  const bufferSize = PRODUCER_CONSUMER_BUFFER_SIZE;
  let empty = bufferSize;
  let full = 0;
  const buffer: string[] = [];

  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const dist = (): Record<string, number | null> => ({
    Producer: empty,
    Buffer: buffer.length,
    Consumer: full,
  });

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: dist(),
      description: `生産者消費者問題を開始。バッファサイズ=${bufferSize}。empty=${empty}(Producer下の数字), full=${full}(Consumer下の数字)`,
    },
  ];

  const produce = (item: string) => {
    nodeStates.Producer = "visited";
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: dist(),
      description: `生産者: empty(${empty})をP操作で確保 → データ${item}を作成`,
    });
    empty--;
    buffer.push(item);
    edgeStates["Producer-Buffer"] = "tree";
    full++;
    nodeStates.Buffer = "visited";
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: dist(),
      description: `生産者: mutexを取得しバッファに${item}を追加、mutexを解放。fullをV操作(full=${full})で消費者に通知`,
    });
    nodeStates.Producer = "idle";
    edgeStates["Producer-Buffer"] = "idle";
  };

  const consume = () => {
    nodeStates.Consumer = "visited";
    const item = buffer.shift()!;
    full--;
    edgeStates["Buffer-Consumer"] = "tree";
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: dist(),
      description: `消費者: full(${full + 1})をP操作で確保 → mutexを取得しバッファから${item}を取り出す、mutexを解放`,
    });
    empty++;
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: dist(),
      description: `消費者: emptyをV操作(empty=${empty})で生産者に通知`,
    });
    nodeStates.Consumer = "idle";
    edgeStates["Buffer-Consumer"] = "idle";
  };

  produce("A");
  produce("B");
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description: "empty=0になりバッファが満杯。これ以上生産者がproduceを呼ぶとempty(0)のP操作でブロックされる",
  });
  consume();
  produce("C");
  consume();
  consume();

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description:
      "計算完了。3個のアイテムを生産・消費し、バッファサイズの上限(empty=0での生産者ブロック)を守りながらデータ破損なく受け渡しできた",
  });

  return frames;
}

/** 読者・書込者問題のデモ用データ。読者R1・R2と書込者W。 */
export const READERS_WRITERS_NODES: GraphNode[] = [
  { id: "R1", label: "R1", x: 0.15, y: 0.2 },
  { id: "R2", label: "R2", x: 0.15, y: 0.8 },
  { id: "W", label: "W", x: 0.15, y: 0.5 },
  { id: "Data", label: "Data", x: 0.75, y: 0.5 },
];
export const READERS_WRITERS_EDGES: GraphEdge[] = [
  { id: "R1-Data", from: "R1", to: "Data", weight: 1 },
  { id: "R2-Data", from: "R2", to: "Data", weight: 1 },
  { id: "W-Data", from: "W", to: "Data", weight: 1 },
];

/**
 * 読者・書込者問題のステップ列を生成する。readCount(現在読み取り中の人数)とwriteLockを使い、
 * 「最初の読者だけがwriteLockを取得して書込みをブロックし、最後の読者だけがそれを解放する」
 * という設計により、複数の読者が同時にデータへアクセスできる(読み取りの並行性)様子と、
 * 書込者は読者が誰もいない排他的な状態でのみアクセスできる様子を確認する。
 */
export function readersWritersProblemSteps(): GraphFrame[] {
  const nodes = READERS_WRITERS_NODES;
  const edges = READERS_WRITERS_EDGES;
  let readCount = 0;

  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const dist = (): Record<string, number | null> => ({ R1: null, R2: null, W: null, Data: readCount });

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: dist(),
      description: "読者・書込者問題を開始。readCount=0(Data下の数字)、writeLockは未取得",
    },
  ];

  readCount++;
  nodeStates.R1 = "visited";
  edgeStates["R1-Data"] = "tree";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description: "R1が読み取り開始。readCount=1(自分が最初の読者)なのでwriteLockを取得し、書込みをブロックする",
  });

  readCount++;
  nodeStates.R2 = "visited";
  edgeStates["R2-Data"] = "tree";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description: "R2も読み取り開始。readCount=2。writeLockは既にR1が取得済みなので、R2は取得せずそのまま並行して読み取る",
  });

  nodeStates.W = "visited";
  edgeStates["W-Data"] = "rejected";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description: "Wが書き込みを試みるが、writeLockが読者側に取得されているためブロックされて待機",
  });

  readCount--;
  nodeStates.R1 = "idle";
  edgeStates["R1-Data"] = "idle";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description: "R1が読み取り終了。readCount=1(まだR2が読み取り中なのでwriteLockは解放しない)",
  });

  readCount--;
  nodeStates.R2 = "idle";
  edgeStates["R2-Data"] = "idle";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description: "R2が読み取り終了。readCount=0(自分が最後の読者)なのでwriteLockを解放",
  });

  edgeStates["W-Data"] = "checking";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description: "writeLockが解放されたのでWが取得し、排他的にデータへ書き込みを行う",
  });
  nodeStates.W = "settled";
  edgeStates["W-Data"] = "tree";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description: "Wが書き込みを実行中(この間、他の読者も書込者もアクセスできない)",
  });

  nodeStates.W = "idle";
  edgeStates["W-Data"] = "idle";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: dist(),
    description:
      "計算完了。Wが書き込みを終えwriteLockを解放。複数読者の並行アクセスと書込者の排他アクセスが両立できた",
  });

  return frames;
}

/** 眠れる理髪師問題のデモ用データ。待合室の椅子数2、客4人。 */
export const SLEEPING_BARBER_NODES: GraphNode[] = [
  { id: "Barber", label: "Barber", x: 0.5, y: 0.5 },
  { id: "C1", label: "C1", x: 0.5, y: 0.1 },
  { id: "C2", label: "C2", x: 0.85, y: 0.35 },
  { id: "C3", label: "C3", x: 0.85, y: 0.65 },
  { id: "C4", label: "C4", x: 0.5, y: 0.9 },
];
export const SLEEPING_BARBER_WAITING_CHAIRS = 2;
export const SLEEPING_BARBER_EDGES: GraphEdge[] = ["C1", "C2", "C3", "C4"].map((c) => ({
  id: `${c}-Barber`,
  from: c,
  to: "Barber",
  weight: 1,
}));

/**
 * 眠れる理髪師問題のステップ列を生成する。待合室の椅子数を2とし、4人の客が順番に到着する
 * シナリオを実行する。床屋は客がいなければ眠り(customersセマフォで待機)、椅子が満席のときに
 * 到着した客はサービスを受けずに帰る(C4が対象)様子を確認する。
 */
export function sleepingBarberProblemSteps(): GraphFrame[] {
  const nodes = SLEEPING_BARBER_NODES;
  const edges = SLEEPING_BARBER_EDGES;
  const chairs = SLEEPING_BARBER_WAITING_CHAIRS;

  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const waitingRoom: string[] = [];

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `眠れる理髪師問題を開始。待合室の椅子数=${chairs}。床屋は客がいないので眠っている(idle)`,
    },
  ];

  nodeStates.Barber = "visited";
  edgeStates["C1-Barber"] = "tree";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: "C1が到着。床屋は眠っていたが、customersセマフォのシグナルで起床し、即座にC1の散髪を開始",
  });

  waitingRoom.push("C2");
  nodeStates.C2 = "visited";
  edgeStates["C2-Barber"] = "checking";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: `C2が到着。床屋はC1を散髪中。待合室に空きがある(0/${chairs})ので着席して待つ(${waitingRoom.length}/${chairs})`,
  });

  waitingRoom.push("C3");
  nodeStates.C3 = "visited";
  edgeStates["C3-Barber"] = "checking";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: `C3が到着。待合室にまだ空きがある(1/${chairs})ので着席して待つ(${waitingRoom.length}/${chairs}、満席)`,
  });

  nodeStates.C4 = "idle";
  edgeStates["C4-Barber"] = "rejected";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: `C4が到着。待合室が満席(${waitingRoom.length}/${chairs})のため、サービスを受けずにそのまま帰る`,
  });

  nodeStates.C1 = "idle";
  edgeStates["C1-Barber"] = "idle";
  waitingRoom.shift();
  nodeStates.C2 = "settled";
  edgeStates["C2-Barber"] = "tree";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: `床屋がC1の散髪を終える。待合室からC2を呼び、散髪を開始(待合室 ${waitingRoom.length}/${chairs})`,
  });

  nodeStates.C2 = "idle";
  edgeStates["C2-Barber"] = "idle";
  waitingRoom.shift();
  nodeStates.C3 = "settled";
  edgeStates["C3-Barber"] = "tree";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: `床屋がC2の散髪を終える。待合室からC3を呼び、散髪を開始(待合室 ${waitingRoom.length}/${chairs})`,
  });

  nodeStates.C3 = "idle";
  edgeStates["C3-Barber"] = "idle";
  nodeStates.Barber = "idle";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description:
      "床屋がC3の散髪を終える。待合室に客がいないので、床屋は再び眠りにつく。計算完了(C1〜C3はサービスを受け、C4だけが待合室満席のため帰された)",
  });

  return frames;
}

/** Chang-Robertsリーダー選出のデモ用データ。単方向リング上の5プロセス。 */
export const CHANG_ROBERTS_NODES: GraphNode[] = circleLayout(["P0", "P1", "P2", "P3", "P4"]);
export const CHANG_ROBERTS_IDS: Record<string, number> = { P0: 3, P1: 7, P2: 1, P3: 9, P4: 4 };
export const CHANG_ROBERTS_EDGES: GraphEdge[] = [0, 1, 2, 3, 4].map((i) => ({
  id: `P${i}-P${(i + 1) % 5}`,
  from: `P${i}`,
  to: `P${(i + 1) % 5}`,
  weight: 1,
}));

/**
 * Chang-Robertsリーダー選出アルゴリズムのステップ列を生成する。単方向リング上の5プロセス
 * (ID: P0=3, P1=7, P2=1, P3=9, P4=4)が、まず自分のIDを次のプロセスへ送信する。
 * 受信したIDが自分より大きければ転送、小さければ破棄、自分自身のIDが一周して戻ってきたら
 * リーダー宣言、という規則により、最大ID(P3=9)だけが生き残ってリーダーに選出される様子を
 * FIFOキューによる確定的なメッセージ処理シミュレーションで示す。
 */
export function changRobertsLeaderElectionSteps(): GraphFrame[] {
  const nodes = CHANG_ROBERTS_NODES;
  const edges = CHANG_ROBERTS_EDGES;
  const ids = CHANG_ROBERTS_IDS;
  const n = nodes.length;

  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const edgeLabels: Record<string, string> = Object.fromEntries(edges.map((e) => [e.id, ""]));

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description: `Chang-Robertsリーダー選出を開始。リング上のID: ${nodes
        .map((nd) => `${nd.id}=${ids[nd.id]}`)
        .join(", ")}`,
    },
  ];

  const edgeIdFrom = (i: number) => `P${i}-P${(i + 1) % n}`;
  type Msg = { from: number; value: number };
  const queue: Msg[] = [];
  for (let i = 0; i < n; i++) queue.push({ from: i, value: ids[`P${i}`] });

  for (let i = 0; i < n; i++) {
    edgeStates[edgeIdFrom(i)] = "checking";
    edgeLabels[edgeIdFrom(i)] = String(ids[`P${i}`]);
  }
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: { ...edgeLabels },
    description: "各プロセスが自分自身のIDを次のプロセスへ送信",
  });

  let leader: number | null = null;
  let guard = 0;
  while (queue.length > 0 && guard < 100) {
    guard++;
    const msg = queue.shift()!;
    const to = (msg.from + 1) % n;
    const eId = edgeIdFrom(msg.from);
    const toId = `P${to}`;
    const ownId = ids[toId];

    if (msg.value === ownId) {
      leader = to;
      edgeStates[eId] = "tree";
      edgeLabels[eId] = `${msg.value}(一致)`;
      nodeStates[toId] = "settled";
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: {},
        edgeLabels: { ...edgeLabels },
        description: `${toId}が自分自身のID(${msg.value})を受け取った → 自分の主張が一周した唯一の生き残り → ${toId}をリーダーとして宣言`,
      });
      break;
    } else if (msg.value > ownId) {
      edgeStates[eId] = "tree";
      edgeLabels[eId] = String(msg.value);
      nodeStates[toId] = "visited";
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: {},
        edgeLabels: { ...edgeLabels },
        description: `${toId}(ID=${ownId})がID ${msg.value}を受信。自分より大きいので次のプロセスへ転送`,
      });
      queue.push({ from: to, value: msg.value });
    } else {
      edgeStates[eId] = "rejected";
      edgeLabels[eId] = `${msg.value}(破棄)`;
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: {},
        edgeLabels: { ...edgeLabels },
        description: `${toId}(ID=${ownId})がID ${msg.value}を受信。自分より小さいので破棄`,
      });
    }
  }

  if (leader !== null) {
    let cur = leader;
    for (let step = 0; step < n - 1; step++) {
      const next = (cur + 1) % n;
      const eId = edgeIdFrom(cur);
      edgeStates[eId] = "tree";
      edgeLabels[eId] = "COORDINATOR";
      nodeStates[`P${next}`] = "settled";
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: {},
        edgeLabels: { ...edgeLabels },
        description: `リーダー宣言メッセージ(COORDINATOR)がP${cur}からP${next}へ伝播`,
      });
      cur = next;
    }
  }

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: { ...edgeLabels },
    description: `計算完了。最大ID(${leader !== null ? ids[`P${leader}`] : "?"})を持つP${leader}がリーダーに選出された`,
  });

  return frames;
}

/** MapReduceのデモ用データ(単語カウント)。3スプリット→3マッパー→2リデューサー→出力。 */
export const MAPREDUCE_NODES: GraphNode[] = [
  { id: "Split1", label: "Split1", x: 0.05, y: 0.15 },
  { id: "Split2", label: "Split2", x: 0.05, y: 0.5 },
  { id: "Split3", label: "Split3", x: 0.05, y: 0.85 },
  { id: "M1", label: "M1", x: 0.35, y: 0.15 },
  { id: "M2", label: "M2", x: 0.35, y: 0.5 },
  { id: "M3", label: "M3", x: 0.35, y: 0.85 },
  { id: "R1", label: "R1", x: 0.68, y: 0.3 },
  { id: "R2", label: "R2", x: 0.68, y: 0.7 },
  { id: "Output", label: "Output", x: 0.92, y: 0.5 },
];
export const MAPREDUCE_SPLITS: Record<string, string[]> = {
  Split1: ["the", "cat", "sat"],
  Split2: ["the", "dog", "ran"],
  Split3: ["cat", "ran", "fast"],
};
export const MAPREDUCE_REDUCER_OF: Record<string, "R1" | "R2"> = {
  the: "R1",
  cat: "R1",
  ran: "R1",
  sat: "R2",
  dog: "R2",
  fast: "R2",
};
export const MAPREDUCE_EDGES: GraphEdge[] = [
  { id: "Split1-M1", from: "Split1", to: "M1", weight: 1 },
  { id: "Split2-M2", from: "Split2", to: "M2", weight: 1 },
  { id: "Split3-M3", from: "Split3", to: "M3", weight: 1 },
  { id: "M1-R1", from: "M1", to: "R1", weight: 1 },
  { id: "M1-R2", from: "M1", to: "R2", weight: 1 },
  { id: "M2-R1", from: "M2", to: "R1", weight: 1 },
  { id: "M2-R2", from: "M2", to: "R2", weight: 1 },
  { id: "M3-R1", from: "M3", to: "R1", weight: 1 },
  { id: "M3-R2", from: "M3", to: "R2", weight: 1 },
  { id: "R1-Output", from: "R1", to: "Output", weight: 1 },
  { id: "R2-Output", from: "R2", to: "Output", weight: 1 },
];

/**
 * MapReduceのステップ列を生成する。単語カウントの例で、3つの入力スプリットをMapフェーズで
 * (単語,1)のペアに変換し、シャッフルフェーズで同じキーが同じReducerに集まるよう再配置し、
 * Reduceフェーズで合計する、という3段階のパイプラインを実行する。
 */
export function mapreduceSteps(): GraphFrame[] {
  const nodes = MAPREDUCE_NODES;
  const edges = MAPREDUCE_EDGES;
  const splits = MAPREDUCE_SPLITS;
  const reducerOf = MAPREDUCE_REDUCER_OF;

  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `MapReduceを開始(単語カウント)。入力: Split1="${splits.Split1.join(
        " ",
      )}", Split2="${splits.Split2.join(" ")}", Split3="${splits.Split3.join(" ")}"`,
    },
  ];

  const splitNames = ["Split1", "Split2", "Split3"] as const;
  const mapperOf: Record<string, string> = { Split1: "M1", Split2: "M2", Split3: "M3" };
  const emitted: Record<string, [string, number][]> = {};
  for (const s of splitNames) {
    const m = mapperOf[s];
    nodeStates[s] = "settled";
    edgeStates[`${s}-${m}`] = "tree";
    nodeStates[m] = "visited";
    emitted[m] = splits[s].map((w) => [w, 1]);
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `[Mapフェーズ] ${m}が${s}を処理: ${splits[s].map((w) => `(${w},1)`).join(", ")}を出力`,
    });
  }

  const reducerInputs: Record<string, [string, number][]> = { R1: [], R2: [] };
  for (const m of ["M1", "M2", "M3"]) {
    for (const [word, v] of emitted[m]) {
      const r = reducerOf[word];
      reducerInputs[r].push([word, v]);
      edgeStates[`${m}-${r}`] = "tree";
      nodeStates[r] = "visited";
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: {},
        description: `[シャッフル] キー"${word}"は${r}の担当なので、${m}から${r}へ送られる`,
      });
    }
  }

  const finalCounts: Record<string, number> = {};
  for (const r of ["R1", "R2"] as const) {
    const grouped = new Map<string, number>();
    reducerInputs[r].forEach(([w, v]) => grouped.set(w, (grouped.get(w) ?? 0) + v));
    grouped.forEach((cnt, w) => {
      finalCounts[w] = cnt;
    });
    nodeStates[r] = "settled";
    edgeStates[`${r}-Output`] = "tree";
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `[Reduceフェーズ] ${r}が集計: ${[...grouped.entries()].map(([w, c]) => `${w}=${c}`).join(", ")}`,
    });
  }

  nodeStates.Output = "settled";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: `計算完了。最終的な単語カウント: ${Object.entries(finalCounts)
      .map(([w, c]) => `${w}=${c}`)
      .join(", ")}`,
  });

  return frames;
}

/** ゴシッププロトコルのデモ用データ。6ノード、N0が発信源。 */
export const GOSSIP_NODES: GraphNode[] = circleLayout(["N0", "N1", "N2", "N3", "N4", "N5"]);
export const GOSSIP_SOURCE = "N0";
export const GOSSIP_SCHEDULE: [string, string][][] = [
  [["N0", "N1"]],
  [
    ["N0", "N2"],
    ["N1", "N3"],
  ],
  [
    ["N0", "N4"],
    ["N2", "N5"],
  ],
];
export const GOSSIP_EDGES: GraphEdge[] = GOSSIP_SCHEDULE.flat().map(([from, to]) => ({
  id: `${from}-${to}`,
  from,
  to,
  weight: 1,
}));

/**
 * ゴシッププロトコルのステップ列を生成する。情報を持つノードが毎ラウンド、まだ知らない
 * 別のノードに情報を伝える(ここでは固定シナリオ)。情報を知っているノードの数が各ラウンドで
 * およそ2倍に増えていき、6ノード全体にO(log n)ラウンド(ここでは3ラウンド)で情報が
 * 行き渡る(結果整合性に収束する)様子を確認する。
 */
export function gossipProtocolSteps(): GraphFrame[] {
  const nodes = GOSSIP_NODES;
  const edges = GOSSIP_EDGES;
  const schedule = GOSSIP_SCHEDULE;

  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const informed = new Set<string>([GOSSIP_SOURCE]);
  nodeStates[GOSSIP_SOURCE] = "settled";

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: `ゴシッププロトコルを開始。${GOSSIP_SOURCE}だけが情報を保持している(既知ノード数=1/${nodes.length})`,
    },
  ];

  schedule.forEach((round, idx) => {
    for (const [from, to] of round) {
      edgeStates[`${from}-${to}`] = "checking";
      nodeStates[from] = "settled";
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: {},
        description: `[ラウンド${idx + 1}] ${from}が${to}へ情報をゴシップ`,
      });
      informed.add(to);
      edgeStates[`${from}-${to}`] = "tree";
      nodeStates[to] = "settled";
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: {},
        description: `${to}が情報を取り込んだ(既知ノード数=${informed.size}/${nodes.length})。次ラウンドから${to}もゴシップする側になる`,
      });
    }
  });

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: `計算完了。${schedule.length}ラウンドで全${nodes.length}ノードに情報が行き渡った(O(log n)ラウンドで収束する疫学的モデルの通り)`,
  });

  return frames;
}

/** Chandy-Lamportスナップショットのデモ用データ。3プロセスP0・P1・P2。 */
export const CHANDY_LAMPORT_NODES: GraphNode[] = [
  { id: "P0", label: "P0", x: 0.2, y: 0.2 },
  { id: "P1", label: "P1", x: 0.8, y: 0.2 },
  { id: "P2", label: "P2", x: 0.5, y: 0.85 },
];
export const CHANDY_LAMPORT_EDGES: GraphEdge[] = [
  { id: "P0-P1", from: "P0", to: "P1", weight: 1 },
  { id: "P0-P2", from: "P0", to: "P2", weight: 1 },
  { id: "P1-P2", from: "P1", to: "P2", weight: 1 },
];

/**
 * Chandy-Lamportスナップショットアルゴリズムのステップ列を生成する。発起プロセスP0が
 * 自分の状態を記録して全ての出力チャネルにMARKERを送信し、各プロセスは「あるチャネルから
 * 初めてMARKERを受け取った時点」で自分の状態とそのチャネルを空として記録、それ以降そのチャネルで
 * MARKER受信までに届いたメッセージを「飛行中のメッセージ」として記録する、という規則を確認する。
 * P2はP0とP1の両方からチャネルを持つため、2つの入力チャネルそれぞれで初回MARKER受信の意味
 * (状態記録トリガー、あるいはチャネル記録の確定)が異なる様子を対比できる。
 */
export function chandyLamportSnapshotSteps(): GraphFrame[] {
  const nodes = CHANDY_LAMPORT_NODES;
  const edges = CHANDY_LAMPORT_EDGES;

  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const edgeLabels: Record<string, string> = Object.fromEntries(edges.map((e) => [e.id, ""]));

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description: "Chandy-Lamportスナップショットを開始。P0が発起プロセスとしてグローバルスナップショットの記録を始める",
    },
  ];

  const send = (id: string, label: string, state: GraphEdgeState, description: string) => {
    edgeLabels[id] = label;
    edgeStates[id] = state;
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description,
    });
  };

  nodeStates.P0 = "settled";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: { ...edgeLabels },
    description: "P0が自分自身のローカル状態を記録",
  });
  send("P0-P1", "MARKER", "tree", "P0 → P1: MARKER送信");
  send("P0-P2", "MARKER", "tree", "P0 → P2: MARKER送信");

  send(
    "P1-P2",
    "m(app)",
    "checking",
    "P1がまだMARKERを受け取っていない状態で、アプリケーションメッセージmをP2へ送信(この後P0のMARKERがP1に届く)",
  );

  nodeStates.P2 = "visited";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: { ...edgeLabels },
    description:
      "P2がP0からのMARKERを初めて受信 → 自分の状態を記録し、チャネルP0→P2を「空」として記録。P1→P2チャネルの記録を開始(メッセージが届き次第、飛行中メッセージとして記録する)",
  });

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: { ...edgeLabels },
    description:
      "P2がP1からのメッセージmを受信(P1→P2チャネルはまだMARKER未受信のため記録モード中) → mを「P1→P2チャネルの飛行中メッセージ」として記録",
  });

  nodeStates.P1 = "visited";
  edgeStates["P0-P1"] = "idle";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: { ...edgeLabels },
    description: "P1がP0からのMARKERを受信 → 自分の状態を記録し、チャネルP0→P1を「空」として記録",
  });
  send("P1-P2", "MARKER", "tree", "P1 → P2: MARKER送信(自分の状態記録後、出力チャネルにMARKERを送る)");

  edgeStates["P1-P2"] = "idle";
  nodeStates.P2 = "settled";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: { ...edgeLabels },
    description:
      "P2がP1からのMARKERを受信(このチャネルでは初回のMARKERだが、P2は既にP0からのMARKERで状態記録済み) → チャネルP1→P2の記録を確定: [m](MARKER受信までに届いた1件のメッセージ)",
  });

  nodeStates.P1 = "settled";
  nodeStates.P0 = "settled";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: { ...edgeLabels },
    description:
      "計算完了。全プロセスの状態(P0,P1,P2)と全チャネルの状態(P0→P1:空, P0→P2:空, P1→P2:[m])を合わせて、因果関係を壊さない一貫したグローバルスナップショットが完成",
  });

  return frames;
}

/** CASロックフリースタックのデモ用データ。 */
export const LOCK_FREE_STACK_NODES: GraphNode[] = [
  { id: "Top", label: "Top", x: 0.5, y: 0.1 },
  { id: "A", label: "A", x: 0.3, y: 0.5 },
  { id: "B", label: "B", x: 0.7, y: 0.5 },
];
export const LOCK_FREE_STACK_EDGES: GraphEdge[] = [
  { id: "Top-A", from: "Top", to: "A", weight: 1 },
  { id: "Top-B", from: "Top", to: "B", weight: 1 },
  { id: "A-B", from: "A", to: "B", weight: 1 },
];

/**
 * CASロックフリースタックのステップ列を生成する。2つのスレッドT1(push A)とT2(push B)が
 * 同時に空のスタックへpushを試みる競合状態を再現する: 両者ともoldTop=nullを読み取るが、
 * T2のCAS(top,null,B)が先に成功しT1のCASは失敗する。T1はoldTopを読み直してリトライし、
 * CAS(top,B,A)に成功してA→Bという正しい連結リストを作る。最後にpop()でCAS(top,A,B)により
 * Aを取り出し、スタックの整合性(要素を失わない、LIFO順序が壊れない)が保たれることを確認する。
 */
export function lockFreeStackCasSteps(): GraphFrame[] {
  const nodes = LOCK_FREE_STACK_NODES;
  const edges = LOCK_FREE_STACK_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: "CASロックフリースタックを開始。スタックは空(top=null)。T1がpush(A)、T2がpush(B)を同時に試みる",
    },
  ];

  nodeStates.A = "visited";
  nodeStates.B = "visited";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: "T1・T2ともにoldTop=null(現在のtop)を読み取り、それぞれA.next=null、B.next=nullとする",
  });

  edgeStates["Top-B"] = "tree";
  nodeStates.B = "settled";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: "T2: CAS(top, null, B)が先に成功。top=Bになる",
  });

  edgeStates["Top-A"] = "rejected";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: "T1: CAS(top, null, A)を試みるが、topは既にnullではなくB(T2に書き換えられた)なので失敗 → CASループでリトライ",
  });

  edgeStates["Top-A"] = "idle";
  edgeStates["A-B"] = "tree";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: "T1: oldTopを読み直す(oldTop=B)。A.next=Bに設定してCAS(top, B, A)を再試行",
  });

  edgeStates["Top-B"] = "idle";
  edgeStates["Top-A"] = "tree";
  nodeStates.A = "settled";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: "T1: CAS(top, B, A)が成功。top=A(A→Bという正しい連結リストが完成、両方の要素が失われずにスタックに積まれた)",
  });

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: "pop()を実行: oldTop=A、A.nextであるBをnewTopとして読み取る",
  });

  edgeStates["Top-A"] = "idle";
  edgeStates["A-B"] = "idle";
  nodeStates.A = "idle";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: "CAS(top, A, B)が成功。top=Bとなり、Aがスタックから取り出される(戻り値=A)",
  });

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description:
      "計算完了。競合したpush(A),push(B)は両方とも要素を失わずに積まれ、pop()も正しくA(最後に積んだ要素)を取り出せた(LIFOの整合性)。ロックを使わずに一貫性が保たれた",
  });

  return frames;
}

/** Michael-Scottキュー(ロックフリーキュー)のデモ用データ。 */
export const MICHAEL_SCOTT_QUEUE_NODES: GraphNode[] = [
  { id: "Dummy", label: "Dummy", x: 0.15, y: 0.5 },
  { id: "X", label: "X", x: 0.5, y: 0.5 },
  { id: "Y", label: "Y", x: 0.85, y: 0.5 },
];
export const MICHAEL_SCOTT_QUEUE_EDGES: GraphEdge[] = [
  { id: "Dummy-X", from: "Dummy", to: "X", weight: 1 },
  { id: "X-Y", from: "X", to: "Y", weight: 1 },
];

/**
 * Michael-Scottキュー(ロックフリーキュー)のステップ列を生成する。番兵となるダミーノードを
 * 常に先頭に持つ連結リストとして実装し、enqueue(X)、enqueue(Y)、そして「あるスレッドがtailの
 * 前進を完了する前に別スレッドが代わりに前進させる」協調の様子、最後にdequeue()で
 * 先頭の実データを取り出す様子を確認する。
 */
export function michaelScottQueueSteps(): GraphFrame[] {
  const nodes = MICHAEL_SCOTT_QUEUE_NODES;
  const edges = MICHAEL_SCOTT_QUEUE_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");

  nodeStates.Dummy = "settled";
  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: "Michael-Scottキューを開始。番兵のDummyノードのみが存在し、head=tail=Dummy",
    },
  ];

  nodeStates.X = "visited";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: "enqueue(X): 新ノードXを作成。tailが指すDummyのnextをCASでnull→Xに更新",
  });
  edgeStates["Dummy-X"] = "tree";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: "Dummy.next=Xへの更新に成功。続けてtailポインタ自体をCASでDummy→Xに前進",
  });
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: "tail=Xに前進。tail=X、head=Dummyの状態になった",
  });

  nodeStates.Y = "visited";
  edgeStates["X-Y"] = "tree";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description:
      "enqueue(Y): 新ノードYを作成。tail(X)が指すノードのnextをCASでnull→Yに更新。この時点でtailはまだXを指したまま(2段階目が未完了)",
  });

  nodeStates.X = "idle";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description:
      "別のスレッドがtailの遅れに気づき、代わりにCAS(tail, X, Y)を実行して前進させる(協調)。元のenqueueスレッドが自分でtail更新を試みても、既に正しい値になっているため実質的に成功扱いとなる",
  });

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: "dequeue(): headが指すDummyのnext(X)を読み取る。Xが存在するのでCAS(head, Dummy, X)を試みる",
  });

  nodeStates.Dummy = "idle";
  nodeStates.X = "settled";
  edgeStates["Dummy-X"] = "idle";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: "CAS(head, Dummy, X)が成功。head=X(Xが新しい番兵になる)。取り出した値はXが元々保持していたデータ",
  });

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description:
      "計算完了。enqueue(X)→enqueue(Y)→dequeue()を実行し、キューの中身はY 1件のみが残った(head=X(新ダミー)、tail=Y)。他スレッドの協調によりtailが遅れてもFIFOの整合性が保たれた",
  });

  return frames;
}

/** Mementoパターンのデモ用データ。content/algorithms/memento-pattern.mdのテキストエディタUndo機能と対応する。 */
export const MEMENTO_PATTERN_NODES: GraphNode[] = [
  { id: "history", label: "History", x: 0.5, y: 0.12 },
  { id: "memento1", label: 'M1: "Hello"', x: 0.22, y: 0.5 },
  { id: "memento2", label: 'M2: "Hello, World"', x: 0.78, y: 0.5 },
  { id: "editor", label: "Editor", x: 0.5, y: 0.88 },
];
export const MEMENTO_PATTERN_EDGES: GraphEdge[] = [
  { id: "history-memento1", from: "history", to: "memento1", weight: 1 },
  { id: "history-memento2", from: "history", to: "memento2", weight: 1 },
  { id: "memento1-editor", from: "memento1", to: "editor", weight: 1 },
  { id: "memento2-editor", from: "memento2", to: "editor", weight: 1 },
];

/**
 * Mementoパターンのステップ列を生成する。content/algorithms/memento-pattern.mdのdemo()と同じ
 * (type→save→type→save→type→restore→restore)という流れを、EditorがHistory(ケアテイカー)に
 * 気付かれないままMementoを生成・復元する様子として可視化する。memento→editor辺は、生成時は
 * 「capture」、復元時は「restore」とラベルを差し替えて再利用する(Commandパターンのexecute/undo
 * 再利用と同じ idiom)。HistoryはMementoの中身に一度も直接アクセスしない点を説明文で強調する。
 */
export function mementoPatternSteps(): GraphFrame[] {
  const nodes = MEMENTO_PATTERN_NODES;
  const edges = MEMENTO_PATTERN_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const edgeLabels: Record<string, string> = Object.fromEntries(edges.map((e) => [e.id, ""]));

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description: "Editorは空文字列。Historyはまだ何も保持していない",
    },
  ];
  const push = (description: string) =>
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description,
    });

  push('editor.type("Hello"): content = "Hello"');

  edgeLabels["memento1-editor"] = "capture";
  edgeStates["memento1-editor"] = "tree";
  nodeStates.memento1 = "visited";
  edgeStates["history-memento1"] = "tree";
  push('editor.save(): 現在の内容"Hello"をメメントM1として生成し、History.push(M1)');

  push('editor.type(", World"): content = "Hello, World"');

  edgeLabels["memento2-editor"] = "capture";
  edgeStates["memento2-editor"] = "tree";
  nodeStates.memento2 = "visited";
  edgeStates["history-memento2"] = "tree";
  push('editor.save(): 現在の内容"Hello, World"をメメントM2として生成し、History.push(M2)');

  push('editor.type("!"): content = "Hello, World!"(保存されていない、snapshot1)');

  edgeLabels["memento2-editor"] = "restore";
  edgeStates["history-memento2"] = "rejected";
  nodeStates.memento2 = "settled";
  push('history.pop()はM2を返す。editor.restore(M2) → content = "Hello, World"(snapshot2)');

  edgeLabels["memento1-editor"] = "restore";
  edgeStates["history-memento1"] = "rejected";
  nodeStates.memento1 = "settled";
  push('history.pop()はM1を返す。editor.restore(M1) → content = "Hello"(snapshot3)');

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: { ...edgeLabels },
    description:
      '計算完了。結果は["Hello, World!", "Hello, World", "Hello"]。HistoryはEditorの内部フィールドに一度も直接アクセスしていない',
  });

  return frames;
}

/**
 * ビヘイビアツリーのデモ用データ。content/algorithms/behavior-tree.mdのenemy_ai例
 * (Selector[Sequence[見える?, Selector[Sequence[近い?, 攻撃], 追跡]], パトロール])と対応する木構造。
 */
export const BEHAVIOR_TREE_NODES: GraphNode[] = [
  { id: "root", label: "Sel(根)", x: 0.5, y: 0.08 },
  { id: "seqA", label: "Seq", x: 0.3, y: 0.3 },
  { id: "actPatrol", label: "パトロール", x: 0.78, y: 0.3 },
  { id: "condVisible", label: "見える?", x: 0.14, y: 0.52 },
  { id: "selB", label: "Sel", x: 0.42, y: 0.52 },
  { id: "seqC", label: "Seq", x: 0.3, y: 0.74 },
  { id: "actChase", label: "追跡", x: 0.56, y: 0.74 },
  { id: "condDist", label: "近い?", x: 0.2, y: 0.94 },
  { id: "actAttack", label: "攻撃", x: 0.42, y: 0.94 },
];
export const BEHAVIOR_TREE_EDGES: GraphEdge[] = [
  { id: "root-seqA", from: "root", to: "seqA", weight: 1 },
  { id: "root-actPatrol", from: "root", to: "actPatrol", weight: 1 },
  { id: "seqA-condVisible", from: "seqA", to: "condVisible", weight: 1 },
  { id: "seqA-selB", from: "seqA", to: "selB", weight: 1 },
  { id: "selB-seqC", from: "selB", to: "seqC", weight: 1 },
  { id: "selB-actChase", from: "selB", to: "actChase", weight: 1 },
  { id: "seqC-condDist", from: "seqC", to: "condDist", weight: 1 },
  { id: "seqC-actAttack", from: "seqC", to: "actAttack", weight: 1 },
];

/**
 * ビヘイビアツリーのステップ列を生成する。content/algorithms/behavior-tree.mdのenemy_ai例に対し、
 * 「敵が見えて近い(攻撃成功)」「敵が見えない(パトロールへフォールバック)」の2シナリオをtickする。
 * Sequence(AND、最初の失敗で即座に失敗)とSelector(OR、最初の成功で即座に成功=残りの子は
 * 一切tickされない)の短絡評価の違いを、2シナリオの対比としてそのまま可視化する。
 */
export function behaviorTreeSteps(): GraphFrame[] {
  const nodes = BEHAVIOR_TREE_NODES;
  const edges = BEHAVIOR_TREE_EDGES;

  const frames: GraphFrame[] = [
    {
      nodeStates: initNodeStates(nodes, "idle"),
      edgeStates: initEdgeStates(edges, "idle"),
      distances: {},
      description: "ビヘイビアツリーを構築。ルートはSelector(セレクタ)で、左の子から優先的にtickする",
    },
  ];

  const runScenario = (title: string, enemyVisible: boolean, close: boolean) => {
    const nodeStates = initNodeStates(nodes, "idle");
    const edgeStates = initEdgeStates(edges, "idle");
    const push = (description: string) =>
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: {},
        description: `[${title}] ${description}`,
      });

    nodeStates.root = "visited";
    push("root(Selector)をtick。1番目の子Seqから試す");

    edgeStates["root-seqA"] = "checking";
    nodeStates.seqA = "visited";
    push("Seq(Sequence)をtick。1番目の子(見える?)から試す");

    edgeStates["seqA-condVisible"] = "checking";
    nodeStates.condVisible = "visited";
    if (enemyVisible) {
      edgeStates["seqA-condVisible"] = "tree";
      nodeStates.condVisible = "settled";
      push("見える? → SUCCESS。Seqは次の子(Sel)へ進む");

      edgeStates["seqA-selB"] = "checking";
      nodeStates.selB = "visited";
      push("Sel(Selector)をtick。1番目の子Seq(近接攻撃判定)から試す");

      edgeStates["selB-seqC"] = "checking";
      nodeStates.seqC = "visited";
      push("Seqをtick。1番目の子(近い?)から試す");

      edgeStates["seqC-condDist"] = "checking";
      nodeStates.condDist = "visited";
      if (close) {
        edgeStates["seqC-condDist"] = "tree";
        nodeStates.condDist = "settled";
        push("近い? → SUCCESS。Seqは次の子(攻撃)へ進む");

        edgeStates["seqC-actAttack"] = "checking";
        nodeStates.actAttack = "visited";
        edgeStates["seqC-actAttack"] = "tree";
        nodeStates.actAttack = "settled";
        push("攻撃 → SUCCESS");

        nodeStates.seqC = "settled";
        push("Seq(近接攻撃判定)は全ての子が成功 → SUCCESS");

        edgeStates["selB-seqC"] = "tree";
        nodeStates.selB = "settled";
        push("Selは1番目の子が成功したため即座にSUCCESS。2番目の子(追跡)は一切tickされない(短絡評価)");
      } else {
        edgeStates["seqC-condDist"] = "rejected";
        push("近い? → FAILURE。Seqはこの時点で即座にFAILUREを返す(残りの子=攻撃は一切tickされない)");

        edgeStates["selB-seqC"] = "rejected";
        push("Selの1番目の子(Seq)が失敗したため、2番目の子(追跡)を試す");

        edgeStates["selB-actChase"] = "checking";
        nodeStates.actChase = "visited";
        edgeStates["selB-actChase"] = "tree";
        nodeStates.actChase = "settled";
        nodeStates.selB = "settled";
        push("追跡 → RUNNING。Selはこれを採用しSUCCESS/RUNNINGとして返す");
      }

      edgeStates["seqA-selB"] = "tree";
      nodeStates.seqA = "settled";
      push("Seq(root直下)は全ての子が成功 → SUCCESS");

      edgeStates["root-seqA"] = "tree";
      nodeStates.root = "settled";
      push("rootは1番目の子が成功したため即座にSUCCESS。2番目の子(パトロール)は一切tickされない(短絡評価)");
    } else {
      edgeStates["seqA-condVisible"] = "rejected";
      push("見える? → FAILURE。Seqはこの時点で即座にFAILUREを返す(Sel以下のサブツリーは一切tickされない)");

      edgeStates["root-seqA"] = "rejected";
      push("rootの1番目の子(Seq)が失敗したため、2番目の子(パトロール)を試す");

      edgeStates["root-actPatrol"] = "checking";
      nodeStates.actPatrol = "visited";
      edgeStates["root-actPatrol"] = "tree";
      nodeStates.actPatrol = "settled";
      nodeStates.root = "settled";
      push("パトロール → RUNNING。rootはこれを採用しフォールバックする");
    }
  };

  runScenario("敵を発見・近距離", true, true);
  runScenario("敵を発見できず", false, false);

  frames.push({
    nodeStates: initNodeStates(nodes, "idle"),
    edgeStates: initEdgeStates(edges, "idle"),
    distances: {},
    description:
      "計算完了。同じ木構造のまま、世界の状況(ブラックボード)が変わるだけでSelector/Sequenceの短絡評価が異なる行動を自動的に選び出した",
  });

  return frames;
}

/**
 * GOAPのデモ用データ。content/algorithms/goap.mdの世界状態探索と対応する。開始状態
 * {ammo:false, dead:false}から、行動PickupAmmo→Attackを適用して目標{dead:true}に至る
 * 最小コストのプランをA*探索と同様の手法(優先度付きキュー)で求める過程を可視化する。
 */
export const GOAP_NODES: GraphNode[] = [
  { id: "s0", label: "S0", x: 0.12, y: 0.5 },
  { id: "sAmmo", label: "S1", x: 0.5, y: 0.5 },
  { id: "sGoal", label: "Sゴール", x: 0.88, y: 0.5 },
];
export const GOAP_EDGES: GraphEdge[] = [
  { id: "s0-sAmmo", from: "s0", to: "sAmmo", weight: 2 },
  { id: "sAmmo-sGoal", from: "sAmmo", to: "sGoal", weight: 1 },
];

export function goapSteps(): GraphFrame[] {
  const nodes = GOAP_NODES;
  const edges = GOAP_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const edgeLabels: Record<string, string> = { "s0-sAmmo": "", "sAmmo-sGoal": "" };

  nodeStates.s0 = "visited";
  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description: "初期世界状態 S0={ammo:false, dead:false}をフロンティア(コスト0)に投入。目標は{dead:true}",
    },
  ];
  const push = (description: string) =>
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description,
    });

  push("S0をフロンティアから取り出す。行動Attackの事前条件{ammo:true}を確認 → 満たさないため却下");

  edgeStates["s0-sAmmo"] = "checking";
  nodeStates.sAmmo = "visited";
  push("行動PickupAmmoの事前条件({ammo:false})を確認 → 満たす。適用しS1={ammo:true, dead:false}を生成(コスト2)");

  edgeLabels["s0-sAmmo"] = "PickupAmmo";
  edgeStates["s0-sAmmo"] = "tree";
  push("S1をフロンティアに追加。S0={ammo:false,dead:false}を展開済み集合へ");

  push("フロンティアから最小コストのS1を取り出す。S1は目標{dead:true}を満たさないため展開を続ける");

  edgeStates["sAmmo-sGoal"] = "checking";
  nodeStates.sGoal = "visited";
  push("行動Attackの事前条件({ammo:true})を確認 → 満たす。適用しSゴール={ammo:true, dead:true}を生成(累積コスト3)");

  edgeLabels["sAmmo-sGoal"] = "Attack";
  edgeStates["sAmmo-sGoal"] = "tree";
  push("Sゴールをフロンティアに追加。S1を展開済み集合へ");

  nodeStates.s0 = "settled";
  nodeStates.sAmmo = "settled";
  nodeStates.sGoal = "settled";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: { ...edgeLabels },
    description:
      "計算完了。Sゴールは目標{dead:true}を満たす。プラン=[PickupAmmo, Attack]、総コスト3が確定した(弾薬がなければ拾ってから攻撃する、というシナリオが手書きなしに導出された)",
  });

  return frames;
}

/**
 * ウェイポイントグラフによる経路探索のデモ用データ。content/algorithms/waypoint-graph-navigation.mdの
 * 「疎なグラフ上でA*探索やダイクストラ法を実行する」という核心を、6頂点の小さなウェイポイントグラフで示す。
 */
export const WAYPOINT_GRAPH_NODES: GraphNode[] = [
  { id: "w1", label: "W1(start)", x: 0.08, y: 0.5 },
  { id: "w2", label: "W2", x: 0.35, y: 0.2 },
  { id: "w3", label: "W3", x: 0.35, y: 0.8 },
  { id: "w4", label: "W4", x: 0.65, y: 0.2 },
  { id: "w5", label: "W5", x: 0.65, y: 0.8 },
  { id: "w6", label: "W6(goal)", x: 0.92, y: 0.5 },
];
export const WAYPOINT_GRAPH_EDGES: GraphEdge[] = [
  { id: "w1-w2", from: "w1", to: "w2", weight: 3 },
  { id: "w1-w3", from: "w1", to: "w3", weight: 3 },
  { id: "w2-w3", from: "w2", to: "w3", weight: 5 },
  { id: "w2-w4", from: "w2", to: "w4", weight: 4 },
  { id: "w3-w5", from: "w3", to: "w5", weight: 4 },
  { id: "w4-w5", from: "w4", to: "w5", weight: 5 },
  { id: "w4-w6", from: "w4", to: "w6", weight: 3 },
  { id: "w5-w6", from: "w5", to: "w6", weight: 3 },
];

/**
 * ウェイポイントグラフ上のダイクストラ法探索のステップ列を生成する。W1(現在位置に最も近いウェイポイント)
 * からW6(目的地に最も近いウェイポイント)までの最短経路を、辺の重み(2点間のユークリッド距離を想定)
 * に基づいて求める。
 */
export function waypointGraphNavigationSteps(): GraphFrame[] {
  const nodes = WAYPOINT_GRAPH_NODES;
  const edges = WAYPOINT_GRAPH_EDGES;
  const adjacency = new Map<string, { to: string; edgeId: string; weight: number }[]>();
  for (const n of nodes) adjacency.set(n.id, []);
  for (const e of edges) {
    adjacency.get(e.from)!.push({ to: e.to, edgeId: e.id, weight: e.weight });
    adjacency.get(e.to)!.push({ to: e.from, edgeId: e.id, weight: e.weight });
  }

  const dist = new Map<string, number>(nodes.map((n) => [n.id, Infinity]));
  const parent = new Map<string, string>();
  const settled = new Set<string>();
  dist.set("w1", 0);

  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: Object.fromEntries(nodes.map((n) => [n.id, n.id === "w1" ? 0 : null])),
      description: "W1(現在地に最も近いウェイポイント)を起点にダイクストラ法で最短経路を探索する",
    },
  ];

  while (settled.size < nodes.length) {
    let current: string | null = null;
    let currentDist = Infinity;
    for (const [id, d] of dist) {
      if (!settled.has(id) && d < currentDist) {
        currentDist = d;
        current = id;
      }
    }
    if (current === null) break;
    settled.add(current);
    nodeStates[current] = "settled";
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: Object.fromEntries(nodes.map((n) => [n.id, dist.get(n.id) === Infinity ? null : dist.get(n.id)!])),
      description: `${current}を確定(距離${currentDist})`,
    });
    if (current === "w6") break;

    for (const { to, edgeId, weight } of adjacency.get(current)!) {
      if (settled.has(to)) continue;
      edgeStates[edgeId] = "checking";
      const newDist = currentDist + weight;
      if (newDist < (dist.get(to) ?? Infinity)) {
        dist.set(to, newDist);
        parent.set(to, current);
        edgeStates[edgeId] = "relaxed";
        nodeStates[to] = nodeStates[to] === "settled" ? "settled" : "visited";
      }
    }
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: Object.fromEntries(nodes.map((n) => [n.id, dist.get(n.id) === Infinity ? null : dist.get(n.id)!])),
      description: `${current}から隣接ウェイポイントへ距離を緩和`,
    });
  }

  let cur: string | undefined = "w6";
  while (cur && parent.has(cur)) {
    const prev: string = parent.get(cur)!;
    const from = cur;
    const edgeId = edges.find((e) => (e.from === prev && e.to === from) || (e.from === from && e.to === prev))!.id;
    edgeStates[edgeId] = "tree";
    cur = prev;
  }

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: Object.fromEntries(nodes.map((n) => [n.id, dist.get(n.id) === Infinity ? null : dist.get(n.id)!])),
    description: `計算完了。W1→W6の最短経路(距離${dist.get("w6")})が確定した。この経路に沿ってseek/arriveで移動する`,
  });

  return frames;
}

/** ブラックボードアーキテクチャのデモ用データ。3つの知識源が共有ブラックボードへ段階的に書き込む星型構造。 */
export const BLACKBOARD_NODES: GraphNode[] = [
  { id: "board", label: "Blackboard", x: 0.5, y: 0.15 },
  { id: "ksAudio", label: "聴覚KS", x: 0.18, y: 0.82 },
  { id: "ksVisual", label: "視覚KS", x: 0.5, y: 0.92 },
  { id: "ksTactics", label: "戦術KS", x: 0.82, y: 0.82 },
];
export const BLACKBOARD_EDGES: GraphEdge[] = [
  { id: "ksAudio-board", from: "ksAudio", to: "board", weight: 1 },
  { id: "ksVisual-board", from: "ksVisual", to: "board", weight: 1 },
  { id: "ksTactics-board", from: "ksTactics", to: "board", weight: 1 },
];

/**
 * ブラックボードアーキテクチャのステップ列を生成する。content/algorithms/blackboard-architecture.mdが
 * 挙げる例(「敵らしき音を検知した(低確度)」→「視認できた(確度が上がる)」→「敵と確定、戦闘態勢へ」)を
 * そのまま3つの知識源(聴覚KS・視覚KS・戦術KS)による段階的な黒板更新として可視化する。
 * 各知識源は他の知識源を直接参照せず、黒板の内容だけを見て前提条件の充足を判定する。
 */
export function blackboardArchitectureSteps(): GraphFrame[] {
  const nodes = BLACKBOARD_NODES;
  const edges = BLACKBOARD_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const edgeLabels: Record<string, string> = Object.fromEntries(edges.map((e) => [e.id, ""]));

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description: "黒板は空。3つの知識源(聴覚・視覚・戦術)がそれぞれ独立に黒板の内容を監視している",
    },
  ];
  const push = (description: string) =>
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description,
    });

  nodeStates.board = "visited";
  edgeLabels["ksAudio-board"] = "書込み";
  edgeStates["ksAudio-board"] = "tree";
  nodeStates.ksAudio = "settled";
  push("サイクル1: 聴覚KSの前提条件(常に監視中)が満たされ、黒板に「敵らしき音を検知(低確度)」を書き込む");

  push("サイクル2: 視覚KSの前提条件(黒板に低確度の手がかりがある)が新たに満たされる");
  edgeLabels["ksVisual-board"] = "書込み";
  edgeStates["ksVisual-board"] = "tree";
  nodeStates.ksVisual = "settled";
  push("視覚KSが黒板を更新: 「視認できた(確度が上がる)」");

  push("サイクル3: 戦術KSの前提条件(黒板の確度が十分高い)が新たに満たされる");
  edgeLabels["ksTactics-board"] = "書込み";
  edgeStates["ksTactics-board"] = "tree";
  nodeStates.ksTactics = "settled";
  nodeStates.board = "settled";
  push("戦術KSが黒板を更新: 「敵と確定、戦闘態勢へ移行」");

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: { ...edgeLabels },
    description:
      "計算完了。3つの知識源は互いの実装を一切知らず、黒板を介した間接的なやり取りだけで段階的に状況認識を確定させた",
  });

  return frames;
}

/** サブサンプションアーキテクチャのデモ用データ。層(下から障害物回避・徘徊・目的地志向)がアクチュエータ出力を奪い合う。 */
export const SUBSUMPTION_NODES: GraphNode[] = [
  { id: "l0", label: "L0 障害物回避", x: 0.5, y: 0.1 },
  { id: "l1", label: "L1 徘徊", x: 0.5, y: 0.4 },
  { id: "l2", label: "L2 目的地志向", x: 0.5, y: 0.7 },
  { id: "output", label: "アクチュエータ", x: 0.5, y: 0.95 },
];
export const SUBSUMPTION_EDGES: GraphEdge[] = [
  { id: "l0-output", from: "l0", to: "output", weight: 1 },
  { id: "l1-output", from: "l1", to: "output", weight: 1 },
  { id: "l2-output", from: "l2", to: "output", weight: 1 },
];

/**
 * サブサンプションアーキテクチャのステップ列を生成する。content/algorithms/subsumption-architecture.mdの
 * 「上位層は、自分が行動したいときだけ下位層のアクチュエータ出力を上書きする。上位層が何も言わなければ
 * 下位層の信号がそのまま素通りする」という規則を2シナリオで対比する。障害物回避(最下層)と
 * 目的地志向(最上層)が競合する複雑なケースは、記事本文が明示的に扱っていないため今回は含めない。
 */
export function subsumptionArchitectureSteps(): GraphFrame[] {
  const nodes = SUBSUMPTION_NODES;
  const edges = SUBSUMPTION_EDGES;

  const frames: GraphFrame[] = [
    {
      nodeStates: initNodeStates(nodes, "idle"),
      edgeStates: initEdgeStates(edges, "idle"),
      distances: {},
      description: "3層(L0障害物回避・L1徘徊・L2目的地志向)は常に並行して動作し、それぞれ独立にアクチュエータへの出力を計算し続ける",
    },
  ];

  const runScenario = (title: string, goalKnown: boolean) => {
    const nodeStates = initNodeStates(nodes, "idle");
    const edgeStates = initEdgeStates(edges, "idle");
    const push = (description: string) =>
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: {},
        description: `[${title}] ${description}`,
      });

    push("L0(障害物回避)は障害物を検知していないため行動を提案しない");

    nodeStates.l1 = "visited";
    edgeStates["l1-output"] = "checking";
    push("L1(徘徊)はデフォルトで行動を提案する(ランダムに歩き回る信号)");

    if (goalKnown) {
      nodeStates.l2 = "visited";
      edgeStates["l2-output"] = "checking";
      push("L2(目的地志向)も目的地が分かっているため行動を提案する");

      edgeStates["l1-output"] = "rejected";
      edgeStates["l2-output"] = "tree";
      nodeStates.l1 = "visited";
      nodeStates.l2 = "settled";
      push("L2はL1より上位のため、L1の信号を上書き(サブサンプト)する。アクチュエータにはL2の信号だけが届く");
    } else {
      edgeStates["l1-output"] = "tree";
      nodeStates.l1 = "settled";
      push("L2は目的地が不明なため何も提案しない。上位層が何も言わないのでL1の信号がそのまま素通りする");
    }
  };

  runScenario("目的地が不明", false);
  runScenario("目的地が既知", true);

  frames.push({
    nodeStates: initNodeStates(nodes, "idle"),
    edgeStates: initEdgeStates(edges, "idle"),
    distances: {},
    description:
      "計算完了。中央の世界モデルやプランナーを一切持たず、層同士の単純な上書き関係だけから一貫した行動が創発した",
  });

  return frames;
}

/** 効用ベースAIのデモ用データ。状況ハブから4つの行動候補への評価。 */
export const UTILITY_AI_NODES: GraphNode[] = [
  { id: "context", label: "状況", x: 0.5, y: 0.12 },
  { id: "attack", label: "攻撃", x: 0.15, y: 0.75 },
  { id: "flee", label: "逃げる", x: 0.4, y: 0.9 },
  { id: "heal", label: "回復", x: 0.65, y: 0.9 },
  { id: "wait", label: "待機", x: 0.88, y: 0.75 },
];
export const UTILITY_AI_EDGES: GraphEdge[] = [
  { id: "context-attack", from: "context", to: "attack", weight: 1 },
  { id: "context-flee", from: "context", to: "flee", weight: 1 },
  { id: "context-heal", from: "context", to: "heal", weight: 1 },
  { id: "context-wait", from: "context", to: "wait", weight: 1 },
];

/**
 * 効用ベースAIのステップ列を生成する。content/algorithms/utility-ai.mdの評価カーブの積という仕組みを、
 * 「体力30%・敵接近・弾薬わずか」という状況で4つの行動候補(攻撃/逃げる/回復/待機)を評価し、
 * 最もスコアの高い行動を選ぶ過程として可視化する。
 */
export function utilityAiSteps(): GraphFrame[] {
  const nodes = UTILITY_AI_NODES;
  const edges = UTILITY_AI_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const edgeLabels: Record<string, string> = Object.fromEntries(edges.map((e) => [e.id, ""]));
  nodeStates.context = "visited";

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description: "状況: 体力30%・敵が接近・弾薬わずか。4つの行動候補それぞれの効用値を評価カーブの積で計算する",
    },
  ];

  const scores: [string, string, number][] = [
    ["context-attack", "attack", 0.2],
    ["context-flee", "flee", 0.8],
    ["context-heal", "heal", 0.3],
    ["context-wait", "wait", 0.1],
  ];
  for (const [edgeId, nodeId, score] of scores) {
    edgeStates[edgeId] = "checking";
    nodeStates[nodeId] = "visited";
    edgeLabels[edgeId] = score.toFixed(1);
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description: `${nodeId}の効用値 = ${score.toFixed(1)}(複数の評価カーブの積)`,
    });
  }

  const winner = scores.reduce((best, cur) => (cur[2] > best[2] ? cur : best));
  for (const [edgeId, nodeId] of scores) {
    if (nodeId === winner[1]) {
      edgeStates[edgeId] = "tree";
      nodeStates[nodeId] = "settled";
    } else {
      edgeStates[edgeId] = "rejected";
    }
  }
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: { ...edgeLabels },
    description: `計算完了。最も効用値が高い「${winner[1]}」(${winner[2].toFixed(1)})が選択された。次のサイクルで状況が変われば選択は滑らかに変わる`,
  });

  return frames;
}

/** スクワッド戦術ポジショニングのデモ用データ。2メンバー×3カバー地点の二部グラフ。 */
export const SQUAD_POSITIONING_NODES: GraphNode[] = [
  { id: "m1", label: "M1", x: 0.15, y: 0.3 },
  { id: "m2", label: "M2", x: 0.15, y: 0.7 },
  { id: "c1", label: "C1", x: 0.8, y: 0.15 },
  { id: "c2", label: "C2", x: 0.8, y: 0.5 },
  { id: "c3", label: "C3", x: 0.8, y: 0.85 },
];
export const SQUAD_POSITIONING_EDGES: GraphEdge[] = [
  { id: "m1-c1", from: "m1", to: "c1", weight: 1 },
  { id: "m1-c2", from: "m1", to: "c2", weight: 1 },
  { id: "m1-c3", from: "m1", to: "c3", weight: 1 },
  { id: "m2-c1", from: "m2", to: "c1", weight: 1 },
  { id: "m2-c2", from: "m2", to: "c2", weight: 1 },
  { id: "m2-c3", from: "m2", to: "c3", weight: 1 },
];

/**
 * スクワッド戦術ポジショニングのステップ列を生成する。content/algorithms/squad-tactical-positioning.mdの
 * 「スコアが高いメンバーから貪欲に地点を確保していく」逐次割り当てを、2メンバー×3カバー地点で示す。
 * M1が確保した地点はM2の評価時に重複ペナルティ(-0.5)が適用され、M2は次善の地点を選ぶ。
 */
export function squadTacticalPositioningSteps(): GraphFrame[] {
  const nodes = SQUAD_POSITIONING_NODES;
  const edges = SQUAD_POSITIONING_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const edgeLabels: Record<string, string> = Object.fromEntries(edges.map((e) => [e.id, ""]));

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description: "M1・M2それぞれが3つのカバー地点候補(C1〜C3)を被視認性・攻撃可能性・移動コストでスコアリングする",
    },
  ];
  const push = (description: string) =>
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description,
    });

  const m1Scores: Record<string, number> = { "m1-c1": 0.9, "m1-c2": 0.6, "m1-c3": 0.4 };
  nodeStates.m1 = "visited";
  for (const [edgeId, score] of Object.entries(m1Scores)) {
    edgeStates[edgeId] = "checking";
    edgeLabels[edgeId] = score.toFixed(1);
  }
  push("M1の各地点へのスコアを計算(まだ誰も地点を確保していない)");

  edgeStates["m1-c1"] = "tree";
  edgeStates["m1-c2"] = "rejected";
  edgeStates["m1-c3"] = "rejected";
  nodeStates.m1 = "settled";
  nodeStates.c1 = "settled";
  push("M1はスコア最高のC1(0.9)を確保する");

  const m2RawScores: Record<string, number> = { "m2-c1": 0.7, "m2-c2": 0.65, "m2-c3": 0.5 };
  const m2Penalized = { ...m2RawScores, "m2-c1": m2RawScores["m2-c1"] - 0.5 };
  nodeStates.m2 = "visited";
  for (const [edgeId, score] of Object.entries(m2Penalized)) {
    edgeStates[edgeId] = "checking";
    edgeLabels[edgeId] = score.toFixed(1);
  }
  push("M2の各地点へのスコアを再計算。C1は既にM1が確保済みのため重複ペナルティ(-0.5)を適用: 0.7→0.2");

  edgeStates["m2-c2"] = "tree";
  edgeStates["m2-c1"] = "rejected";
  edgeStates["m2-c3"] = "rejected";
  nodeStates.m2 = "settled";
  nodeStates.c2 = "settled";
  push("M2はペナルティ適用後のスコア最高であるC2(0.65)を確保する(C1ではなく重複を避けた地点を選んだ)");

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: { ...edgeLabels },
    description: "計算完了。各メンバーが独立に最善手を選ぶだけでは生まれない、重複のない連携したポジショニングが実現した",
  });

  return frames;
}

/**
 * RRTのデモ用データ。content/algorithms/rrt.mdの「ランダムサンプル点へ向かって、木の中で
 * 最も近い頂点から接続する」という核心を5頂点(start, p1〜p3, goal)で示す。座標はRRT*との
 * 比較用に、RRT(単純な最近傍接続)とRRT*(コスト最小の親選択+リワイヤリング)が異なる木を
 * 構築する(RRTは総距離約0.88、RRT*は約0.78)ように意図的に設計している。
 */
export const RRT_NODES: GraphNode[] = [
  { id: "start", label: "start", x: 0.1, y: 0.5 },
  { id: "p1", label: "p1", x: 0.35, y: 0.35 },
  { id: "p2", label: "p2", x: 0.55, y: 0.55 },
  { id: "p3", label: "p3", x: 0.4, y: 0.6 },
  { id: "goal", label: "goal", x: 0.85, y: 0.5 },
];
export const RRT_EDGES: GraphEdge[] = [
  { id: "start-p1", from: "start", to: "p1", weight: 1 },
  { id: "p1-p2", from: "p1", to: "p2", weight: 1 },
  { id: "p2-p3", from: "p2", to: "p3", weight: 1 },
  { id: "p2-goal", from: "p2", to: "goal", weight: 1 },
];

function nodeDist(nodes: GraphNode[], a: string, b: string): number {
  const na = nodes.find((n) => n.id === a)!;
  const nb = nodes.find((n) => n.id === b)!;
  return Math.hypot(na.x - nb.x, na.y - nb.y);
}

/**
 * RRTのステップ列を生成する。スタートを根に、サンプル点p1→p2→p3→goalの順に、
 * その時点の木の中で最も近い頂点だけを見て(コストの最適性は一切考えず)接続していく。
 */
export function rrtSteps(): GraphFrame[] {
  const nodes = RRT_NODES;
  const edges = RRT_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  nodeStates.start = "settled";

  const frames: GraphFrame[] = [
    { nodeStates: { ...nodeStates }, edgeStates: { ...edgeStates }, distances: {}, description: "スタートを根とする木を初期化する" },
  ];
  const push = (description: string) =>
    frames.push({ nodeStates: { ...nodeStates }, edgeStates: { ...edgeStates }, distances: {}, description });

  const order = ["p1", "p2", "p3", "goal"];
  const tree: string[] = ["start"];
  let totalCost = 0;

  for (const sample of order) {
    let nearest = tree[0];
    let nearestDist = nodeDist(nodes, tree[0], sample);
    for (const t of tree) {
      const d = nodeDist(nodes, t, sample);
      if (d < nearestDist) {
        nearestDist = d;
        nearest = t;
      }
    }
    const edgeId = edges.find((e) => (e.from === nearest && e.to === sample) || (e.from === sample && e.to === nearest))!.id;
    edgeStates[edgeId] = "tree";
    nodeStates[sample] = "settled";
    tree.push(sample);
    totalCost += nearestDist;
    push(`サンプル点${sample}を打ち、木の中で最も近い頂点${nearest}(距離${nearestDist.toFixed(2)})へ接続する`);
  }

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: `計算完了。start→p1→p2→goalの経路(総距離約${totalCost.toFixed(2)})が見つかった。実行可能だが最短である保証はない(RRT*が改善する対象)`,
  });

  return frames;
}

/**
 * RRT*のデモ用データ。RRTと同じ5頂点を使うが、新頂点の追加時に半径内の候補から
 * コスト最小の親を選び直し(親の選び直し)、さらに追加後に周辺頂点のリワイヤリングを行う。
 */
export const RRT_STAR_NODES: GraphNode[] = RRT_NODES;
export const RRT_STAR_EDGES: GraphEdge[] = [
  { id: "start-p1", from: "start", to: "p1", weight: 1 },
  { id: "p1-p2", from: "p1", to: "p2", weight: 1 },
  { id: "start-p3", from: "start", to: "p3", weight: 1 },
  { id: "p3-p2", from: "p3", to: "p2", weight: 1 },
  { id: "p2-goal", from: "p2", to: "goal", weight: 1 },
];
const RRT_STAR_RADIUS = 0.35;

export function rrtStarSteps(): GraphFrame[] {
  const nodes = RRT_STAR_NODES;
  const edges = RRT_STAR_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  nodeStates.start = "settled";
  const cost = new Map<string, number>([["start", 0]]);
  const parentEdge = new Map<string, string>();

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: "スタートを根とする木を初期化する(半径内の候補からコスト最小の親を選び、追加のたびに周辺を再配線する)",
    },
  ];
  const push = (description: string) =>
    frames.push({ nodeStates: { ...nodeStates }, edgeStates: { ...edgeStates }, distances: {}, description });

  const findEdge = (a: string, b: string) => edges.find((e) => (e.from === a && e.to === b) || (e.from === b && e.to === a))!.id;

  const order = ["p1", "p2", "p3", "goal"];
  const tree: string[] = ["start"];

  for (const sample of order) {
    const candidates = tree.filter((t) => nodeDist(nodes, t, sample) <= RRT_STAR_RADIUS);
    const pool = candidates.length > 0 ? candidates : tree;
    let bestParent = pool[0];
    let bestCost = cost.get(pool[0])! + nodeDist(nodes, pool[0], sample);
    for (const t of pool) {
      const c = cost.get(t)! + nodeDist(nodes, t, sample);
      if (c < bestCost - 1e-9) {
        bestCost = c;
        bestParent = t;
      }
    }
    const edgeId = findEdge(bestParent, sample);
    edgeStates[edgeId] = "tree";
    parentEdge.set(sample, edgeId);
    nodeStates[sample] = "settled";
    cost.set(sample, bestCost);
    tree.push(sample);
    push(
      `${sample}を追加。半径${RRT_STAR_RADIUS}内の候補のうち根からの累積コストが最小になる${bestParent}を親として選ぶ(コスト${bestCost.toFixed(2)})`,
    );

    for (const other of tree) {
      if (other === sample || other === bestParent) continue;
      if (nodeDist(nodes, sample, other) > RRT_STAR_RADIUS) continue;
      const throughSample = cost.get(sample)! + nodeDist(nodes, sample, other);
      if (throughSample < cost.get(other)! - 1e-9) {
        const oldEdgeId = parentEdge.get(other);
        if (oldEdgeId) edgeStates[oldEdgeId] = "rejected";
        const newEdgeId = findEdge(sample, other);
        edgeStates[newEdgeId] = "tree";
        parentEdge.set(other, newEdgeId);
        const oldCost = cost.get(other)!;
        cost.set(other, throughSample);
        push(
          `リワイヤリング: ${other}にとって${sample}経由(コスト${throughSample.toFixed(2)})の方が現在の親経由(コスト${oldCost.toFixed(2)})より短い。親を${sample}へ付け替える`,
        );
      }
    }
  }

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: `計算完了。リワイヤリングにより、start→p3→p2→goalという経路(総距離約${cost.get("goal")!.toFixed(2)})に収束した。素のRRTの結果より短い`,
  });

  return frames;
}

/**
 * PRMのデモ用データ。RRT/RRT*と同じ5点を使い、まず半径内の全ペアを結んだロードマップを
 * 事前構築してから、クエリのたびにダイクストラ法でstart→goalの最短経路を探索する。
 */
export const PRM_NODES: GraphNode[] = RRT_NODES;
export const PRM_EDGES: GraphEdge[] = [
  { id: "start-p1", from: "start", to: "p1", weight: 1 },
  { id: "start-p3", from: "start", to: "p3", weight: 1 },
  { id: "p1-p2", from: "p1", to: "p2", weight: 1 },
  { id: "p1-p3", from: "p1", to: "p3", weight: 1 },
  { id: "p2-p3", from: "p2", to: "p3", weight: 1 },
  { id: "p2-goal", from: "p2", to: "goal", weight: 1 },
];
const PRM_RADIUS = 0.35;

export function probabilisticRoadmapSteps(): GraphFrame[] {
  const nodes = PRM_NODES;
  const edges = PRM_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: "configuration space上にサンプル点を配置する(ロードマップ構築フェーズ)",
    },
  ];
  const push = (description: string) =>
    frames.push({ nodeStates: { ...nodeStates }, edgeStates: { ...edgeStates }, distances: {}, description });

  for (const n of nodes) nodeStates[n.id] = "visited";
  for (const e of edges) {
    if (nodeDist(nodes, e.from, e.to) <= PRM_RADIUS) edgeStates[e.id] = "checking";
  }
  push(`半径${PRM_RADIUS}以内で障害物なく接続できる点同士を辺で結び、ロードマップを構築する`);
  for (const e of edges) {
    if (nodeDist(nodes, e.from, e.to) <= PRM_RADIUS) edgeStates[e.id] = "tree";
  }
  push("ロードマップが完成。このグラフはスタート・ゴールに依存せず、同じ環境なら何度でも再利用できる");

  nodeStates.start = "visited";
  nodeStates.goal = "visited";
  push("クエリフェーズ: スタートとゴールをそれぞれ最寄りのロードマップ上の頂点に接続する");

  const adjacency = new Map<string, { to: string; edgeId: string }[]>();
  for (const n of nodes) adjacency.set(n.id, []);
  for (const e of edges) {
    adjacency.get(e.from)!.push({ to: e.to, edgeId: e.id });
    adjacency.get(e.to)!.push({ to: e.from, edgeId: e.id });
  }
  const dist = new Map<string, number>(nodes.map((n) => [n.id, Infinity]));
  const parentEdge = new Map<string, string>();
  const settled = new Set<string>();
  dist.set("start", 0);

  while (settled.size < nodes.length) {
    let current: string | null = null;
    let best = Infinity;
    for (const [id, d] of dist) {
      if (!settled.has(id) && d < best) {
        best = d;
        current = id;
      }
    }
    if (current === null) break;
    settled.add(current);
    if (current === "goal") break;
    for (const { to, edgeId } of adjacency.get(current)!) {
      if (settled.has(to)) continue;
      const cand = dist.get(current)! + nodeDist(nodes, current, to);
      if (cand < (dist.get(to) ?? Infinity)) {
        dist.set(to, cand);
        parentEdge.set(to, edgeId);
      }
    }
  }

  let cur: string | undefined = "goal";
  while (cur && parentEdge.has(cur)) {
    const edgeId: string = parentEdge.get(cur)!;
    edgeStates[edgeId] = "tree";
    const from: string = cur;
    const e = edges.find((x) => x.id === edgeId)!;
    cur = e.from === from ? e.to : e.from;
  }
  nodeStates.start = "settled";
  nodeStates.goal = "settled";

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: `計算完了。ロードマップ上でダイクストラ法により最短経路(総距離約${dist.get("goal")!.toFixed(2)})が求まった。スタート・ゴールが変わってもロードマップ自体は再構築不要`,
  });

  return frames;
}

/** Dynamic Window Approachのデモ用データ。現在の動的窓から4つの速度候補を評価する。 */
export const DWA_NODES: GraphNode[] = [
  { id: "window", label: "動的窓", x: 0.5, y: 0.12 },
  { id: "straight", label: "直進・高速", x: 0.15, y: 0.75 },
  { id: "left", label: "左旋回", x: 0.4, y: 0.9 },
  { id: "right", label: "右旋回", x: 0.65, y: 0.9 },
  { id: "brake", label: "減速", x: 0.88, y: 0.75 },
];
export const DWA_EDGES: GraphEdge[] = [
  { id: "window-straight", from: "window", to: "straight", weight: 1 },
  { id: "window-left", from: "window", to: "left", weight: 1 },
  { id: "window-right", from: "window", to: "right", weight: 1 },
  { id: "window-brake", from: "window", to: "brake", weight: 1 },
];

/**
 * Dynamic Window Approachのステップ列を生成する。content/algorithms/dynamic-window-approach.mdの
 * 「目標への接近・安全マージン・速度維持を重み付けして合成したスコアで最良の速度候補を選ぶ」
 * という仕組みを、4つの速度・角速度候補の評価として可視化する。
 */
export function dynamicWindowApproachSteps(): GraphFrame[] {
  const nodes = DWA_NODES;
  const edges = DWA_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const edgeLabels: Record<string, string> = Object.fromEntries(edges.map((e) => [e.id, ""]));
  nodeStates.window = "visited";

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description: "現在の速度・角速度から到達可能な動的窓を計算し、4つの速度候補をサンプリングする",
    },
  ];

  // [目標接近度, 安全マージン, 速度維持] を重み(0.4, 0.4, 0.2)で合成
  const candidates: [string, string, number, number, number][] = [
    ["window-straight", "straight", 0.9, 0.8, 1.0],
    ["window-left", "left", 0.5, 0.9, 0.6],
    ["window-right", "right", 0.6, 0.2, 0.7],
    ["window-brake", "brake", 0.3, 1.0, 0.1],
  ];
  const scored = candidates.map(([edgeId, nodeId, goal, safety, speed]) => {
    const score = 0.4 * goal + 0.4 * safety + 0.2 * speed;
    return { edgeId, nodeId, score };
  });

  for (const { edgeId, nodeId, score } of scored) {
    edgeStates[edgeId] = "checking";
    nodeStates[nodeId] = "visited";
    edgeLabels[edgeId] = score.toFixed(2);
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description: `${nodeId}の予測軌道をシミュレートし、目標接近度・安全マージン・速度維持を重み付け合成したスコア${score.toFixed(2)}を得る`,
    });
  }

  const winner = scored.reduce((best, cur) => (cur.score > best.score ? cur : best));
  for (const { edgeId, nodeId } of scored) {
    if (nodeId === winner.nodeId) {
      edgeStates[edgeId] = "tree";
      nodeStates[nodeId] = "settled";
    } else {
      edgeStates[edgeId] = "rejected";
    }
  }
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: { ...edgeLabels },
    description: `計算完了。最もスコアの高い「${winner.nodeId}」(${winner.score.toFixed(2)})を制御指令として送る。次の制御周期でまた1から選び直す`,
  });

  return frames;
}

/** 階層型有限状態機械(HFSM)のデモ用データ。Combatは複合状態で、Attack/Defend/Evadeを子に持つ。 */
export const HFSM_NODES: GraphNode[] = [
  { id: "idleState", label: "Idle", x: 0.15, y: 0.15 },
  { id: "combat", label: "Combat(複合)", x: 0.6, y: 0.15 },
  { id: "attack", label: "Attack", x: 0.4, y: 0.55 },
  { id: "defend", label: "Defend", x: 0.62, y: 0.55 },
  { id: "evade", label: "Evade", x: 0.84, y: 0.55 },
  { id: "stunned", label: "Stunned", x: 0.6, y: 0.92 },
];
export const HFSM_EDGES: GraphEdge[] = [
  { id: "combat-attack", from: "combat", to: "attack", weight: 1 },
  { id: "combat-defend", from: "combat", to: "defend", weight: 1 },
  { id: "combat-evade", from: "combat", to: "evade", weight: 1 },
  { id: "idleState-combat", from: "idleState", to: "combat", weight: 1 },
  { id: "attack-defend", from: "attack", to: "defend", weight: 1 },
  { id: "combat-stunned", from: "combat", to: "stunned", weight: 1 },
];

/**
 * 階層型有限状態機械(HFSM)のステップ列を生成する。content/algorithms/hierarchical-fsm.mdの
 * 「現在アクティブな葉状態から親方向へ遷移条件を探索する」という核心を、Combat(複合状態)に
 * 1回だけ定義されたstunned遷移が、その子状態(Attack/Defend/Evade)のどこがアクティブでも
 * 有効に働く様子として可視化する。combat-attack/defend/evade辺は親子の入れ子構造(常時存在する
 * 構造)を表し、idleState-combat/attack-defend/combat-stunned辺が実際に発火するイベント遷移を表す。
 */
export function hierarchicalFsmSteps(): GraphFrame[] {
  const nodes = HFSM_NODES;
  const edges = HFSM_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  nodeStates.idleState = "settled";

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: "現在アクティブな状態はIdle。Combatは複合状態で、初期子状態Attackを持つ(combat-attack/defend/evade辺は常設の親子構造)",
    },
  ];
  const push = (description: string) =>
    frames.push({ nodeStates: { ...nodeStates }, edgeStates: { ...edgeStates }, distances: {}, description });

  edgeStates["idleState-combat"] = "checking";
  push("start_combatイベントが発生。ルートレベルで定義された遷移Idle→Combatを検索して発見する");

  edgeStates["idleState-combat"] = "tree";
  nodeStates.idleState = "visited";
  nodeStates.combat = "settled";
  edgeStates["combat-attack"] = "tree";
  nodeStates.attack = "settled";
  push("Idleを退出しCombatへ進入。Combatの初期子状態Attackが連動してアクティブになる(現在の葉状態=Attack)");

  edgeStates["attack-defend"] = "checking";
  push("ユーザー操作でAttack→Defendへの切り替えを試みる(Combat内部の同階層の遷移)");

  edgeStates["attack-defend"] = "tree";
  nodeStates.attack = "visited";
  nodeStates.defend = "settled";
  push("Attackを退出しDefendへ進入。Combatは引き続きアクティブな祖先のまま(現在の葉状態=Defend)");

  push("stunnedイベントが発生。現在アクティブな葉状態Defendを確認する → stunnedへの遷移は定義されていない");
  push("1つ上の親Combatを確認する → stunnedへの遷移が見つかった(この1回の定義がどの子状態からでも有効に働く)");

  edgeStates["combat-stunned"] = "tree";
  nodeStates.defend = "visited";
  nodeStates.combat = "visited";
  nodeStates.stunned = "settled";
  push("DefendとCombatの両方を退出し、Stunnedへ進入する");

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description:
      "計算完了。フラットなFSMならAttack・Defend・Evadeそれぞれに個別のstunned遷移を書く必要があったが、HFSMでは親Combatに1回書くだけで済んだ",
  });

  return frames;
}

/** Stateパターンのデモ用データ。content/algorithms/state-pattern.mdの自動販売機と対応する2状態。 */
export const STATE_PATTERN_NODES: GraphNode[] = [
  { id: "waiting", label: "WaitingForCoin", x: 0.28, y: 0.5 },
  { id: "dispensing", label: "Dispensing", x: 0.72, y: 0.5 },
];
export const STATE_PATTERN_EDGES: GraphEdge[] = [
  { id: "waiting-dispensing", from: "waiting", to: "dispensing", weight: 1 },
  { id: "dispensing-waiting", from: "dispensing", to: "waiting", weight: 1 },
];

/**
 * Stateパターンのステップ列を生成する。content/algorithms/state-pattern.mdのdemo()と同じ4回の呼び出し
 * (dispense→拒否、insertCoin→遷移、insertCoin→拒否、dispense→遷移)を、状態オブジェクトの差し替えとして
 * 可視化する。呼び出し側が一度もif文で「今どの状態か」を判定していない点を各フレームの説明文で強調する。
 */
export function statePatternSteps(): GraphFrame[] {
  const nodes = STATE_PATTERN_NODES;
  const edges = STATE_PATTERN_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  nodeStates.waiting = "settled";

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: "初期状態はWaitingForCoin。VendingMachineは現在の状態オブジェクトへの参照を1つだけ保持する",
    },
  ];

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: "dispense()を呼ぶ → WaitingForCoinは「先にコインを入れてください」を返すだけで状態遷移しない",
  });

  edgeStates["waiting-dispensing"] = "tree";
  nodeStates.waiting = "visited";
  nodeStates.dispensing = "settled";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: "insertCoin()を呼ぶ → WaitingForCoinが自分自身をDispensingに差し替える(状態遷移)",
  });

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: "再度insertCoin()を呼ぶ → Dispensingは「既にコインが投入済みです」を返すだけで状態遷移しない",
  });

  edgeStates["dispensing-waiting"] = "tree";
  nodeStates.dispensing = "visited";
  nodeStates.waiting = "settled";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: "dispense()を呼ぶ → Dispensingが自分自身をWaitingForCoinに差し替える(状態遷移)",
  });

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description: "計算完了。呼び出し側は一度もif文で「今どの状態か」を判定していない",
  });

  return frames;
}

/** Observerパターンのデモ用データ。content/algorithms/observer-pattern.mdのSubject+観測者A/Bと対応する。 */
export const OBSERVER_PATTERN_NODES: GraphNode[] = [
  { id: "subject", label: "Subject", x: 0.5, y: 0.15 },
  { id: "a", label: "A", x: 0.25, y: 0.85 },
  { id: "b", label: "B", x: 0.75, y: 0.85 },
];
export const OBSERVER_PATTERN_EDGES: GraphEdge[] = [
  { id: "subject-a", from: "subject", to: "a", weight: 1 },
  { id: "subject-b", from: "subject", to: "b", weight: 1 },
];

/**
 * Observerパターンのステップ列を生成する。content/algorithms/observer-pattern.mdのobserver_demo()と同じ
 * (subscribe(A)→subscribe(B)→setState(1)→unsubscribe(B)→setState(2))という流れを、
 * 通知(notify)がSubjectから購読者リストへ順番に配送される様子として可視化する。
 * unsubscribe後は該当の辺を「rejected」にして、以降の通知が届かないことを示す。
 */
export function observerPatternSteps(): GraphFrame[] {
  const nodes = OBSERVER_PATTERN_NODES;
  const edges = OBSERVER_PATTERN_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: "SubjectはまだオブザーバーA・Bのどちらも購読していない",
    },
  ];
  const push = (description: string) =>
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description,
    });

  nodeStates.a = "visited";
  push("subscribe(A): AがSubjectを購読する");
  nodeStates.b = "visited";
  push("subscribe(B): BがSubjectを購読する");

  nodeStates.subject = "visited";
  push("setState(1)を呼ぶ → Subjectの状態が変化し、購読者リストの走査(notify)が始まる");

  edgeStates["subject-a"] = "tree";
  nodeStates.a = "settled";
  push("Subject → A: update(1)を呼び出す");

  edgeStates["subject-b"] = "tree";
  nodeStates.b = "settled";
  push("Subject → B: update(1)を呼び出す");

  edgeStates["subject-b"] = "rejected";
  nodeStates.b = "visited";
  push("unsubscribe(B): Bが購読を解除する。以降Bには通知が届かない");

  edgeStates["subject-a"] = "tree";
  nodeStates.a = "settled";
  push("setState(2)を呼ぶ → 購読中なのはAだけなので、Subject → A: update(2)だけが呼ばれる");

  push("計算完了。A.received=[1, 2]、B.received=[1](解除後のsetState(2)はBに届かない)");

  return frames;
}

/** Chain of Responsibilityパターンのデモ用データ。content/algorithms/chain-of-responsibility-pattern.mdの承認フローと対応する。 */
export const CHAIN_OF_RESPONSIBILITY_NODES: GraphNode[] = [
  { id: "staff", label: "Staff", x: 0.15, y: 0.5 },
  { id: "manager", label: "Manager", x: 0.5, y: 0.5 },
  { id: "director", label: "Director", x: 0.85, y: 0.5 },
];
export const CHAIN_OF_RESPONSIBILITY_EDGES: GraphEdge[] = [
  { id: "staff-manager", from: "staff", to: "manager", weight: 1 },
  { id: "manager-director", from: "manager", to: "director", weight: 1 },
];
const CHAIN_OF_RESPONSIBILITY_ORDER = ["staff", "manager", "director"];
const CHAIN_OF_RESPONSIBILITY_LIMITS: Record<string, number> = {
  staff: 1000,
  manager: 5000,
  director: 20000,
};

/**
 * Chain of Responsibilityパターンのステップ列を生成する。content/algorithms/chain-of-responsibility-pattern.mdの
 * chain_demo()と同じ4件のリクエスト(500, 3000, 15000, 50000)を、鎖状のハンドラを順に検査・転送していく
 * 様子として可視化する。最後のリクエスト(50000)だけは鎖の末尾まで到達しても誰も処理できずRejectedになる
 * 「誰も処理しなかったケース」も含めている。
 */
export function chainOfResponsibilityPatternSteps(): GraphFrame[] {
  const nodes = CHAIN_OF_RESPONSIBILITY_NODES;
  const edges = CHAIN_OF_RESPONSIBILITY_EDGES;
  const order = CHAIN_OF_RESPONSIBILITY_ORDER;
  const limits = CHAIN_OF_RESPONSIBILITY_LIMITS;
  const labelOf = (id: string) => nodes.find((n) => n.id === id)!.label;
  const amounts = [500, 3000, 15000, 50000];

  const frames: GraphFrame[] = [
    {
      nodeStates: initNodeStates(nodes, "idle"),
      edgeStates: initEdgeStates(edges, "idle"),
      distances: {},
      description: "Staff(上限1000)→Manager(上限5000)→Director(上限20000)の順に鎖状につながったハンドラを構築",
    },
  ];

  for (const amount of amounts) {
    const nodeStates = initNodeStates(nodes, "idle");
    const edgeStates = initEdgeStates(edges, "idle");
    const push = (description: string) =>
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: {},
        description,
      });

    push(`新しいリクエスト: 金額${amount}を鎖の先頭Staffへ送る`);
    let handled = false;
    for (let i = 0; i < order.length; i++) {
      const handlerId = order[i];
      nodeStates[handlerId] = "visited";
      const limit = limits[handlerId];
      if (amount <= limit) {
        nodeStates[handlerId] = "settled";
        push(`${labelOf(handlerId)}が承認(${amount} <= 上限${limit})。鎖はここで止まる`);
        handled = true;
        break;
      }
      push(`${labelOf(handlerId)}の上限${limit}を超えているため処理できない`);
      if (i < order.length - 1) {
        const nextId = order[i + 1];
        edgeStates[`${handlerId}-${nextId}`] = "tree";
        push(`${labelOf(handlerId)} → ${labelOf(nextId)}: 次のハンドラへ転送`);
      }
    }
    if (!handled) {
      push(`鎖の末尾まで到達したが誰も処理できず、リクエスト(${amount})はRejectedになる`);
    }
  }

  frames.push({
    nodeStates: initNodeStates(nodes, "idle"),
    edgeStates: initEdgeStates(edges, "idle"),
    distances: {},
    description:
      "計算完了。4件のリクエストのうち3件は鎖のどこかで承認され、上限20000を超える最後の1件だけがRejectedになった",
  });

  return frames;
}

/** Mediatorパターンのデモ用データ。content/algorithms/mediator-pattern.mdのチャットルームと対応する。 */
export const MEDIATOR_PATTERN_NODES: GraphNode[] = [
  { id: "mediator", label: "ChatRoom", x: 0.5, y: 0.15 },
  { id: "alice", label: "Alice", x: 0.18, y: 0.85 },
  { id: "bob", label: "Bob", x: 0.5, y: 0.95 },
  { id: "carol", label: "Carol", x: 0.82, y: 0.85 },
];
export const MEDIATOR_PATTERN_PARTICIPANTS = ["alice", "bob", "carol"];
export const MEDIATOR_PATTERN_EDGES: GraphEdge[] = MEDIATOR_PATTERN_PARTICIPANTS.flatMap((p) => [
  { id: `${p}-mediator`, from: p, to: "mediator", weight: 1 },
  { id: `mediator-${p}`, from: "mediator", to: p, weight: 1 },
]);

/**
 * Mediatorパターンのステップ列を生成する。content/algorithms/mediator-pattern.mdのdemo()と同じ
 * (Alice.send("Hello everyone")→Bob.send("Hi Alice"))という流れを、送信者からメディエーターへの
 * 集約(コロリーグ→メディエーター)と、メディエーターから送信者以外全員への配送(メディエーター→コロリーグ)
 * という2段階のメッセージ経路として可視化する。コロリーグ同士の辺が一切存在しない(N対N結合が
 * メディエーターとのN対1結合に変わっている)点が図の構造そのものに表れる。
 */
export function mediatorPatternSteps(): GraphFrame[] {
  const nodes = MEDIATOR_PATTERN_NODES;
  const edges = MEDIATOR_PATTERN_EDGES;
  const participants = MEDIATOR_PATTERN_PARTICIPANTS;
  const labelOf = (id: string) => nodes.find((n) => n.id === id)!.label;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const edgeLabels: Record<string, string> = Object.fromEntries(edges.map((e) => [e.id, ""]));

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description: "Alice・Bob・Carolはそれぞれ互いを知らず、ChatRoomMediatorにだけ登録される",
    },
  ];

  for (const p of participants) nodeStates[p] = "visited";
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: { ...edgeLabels },
    description: "3人全員の登録が完了。依存関係は各コロリーグ⇔メディエーターの星型に集約されている",
  });

  const send = (from: string, label: string, description: string) => {
    edgeLabels[`${from}-mediator`] = label;
    edgeStates[`${from}-mediator`] = "tree";
    nodeStates[from] = "settled";
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description,
    });
  };
  const deliver = (to: string, label: string, description: string) => {
    edgeLabels[`mediator-${to}`] = label;
    edgeStates[`mediator-${to}`] = "tree";
    nodeStates[to] = "settled";
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description,
    });
  };

  send("alice", "Hello everyone", `${labelOf("alice")}.send(): Alice → ChatRoom へメッセージを送る(宛先を一切指定しない)`);
  deliver("bob", "Hello everyone", "ChatRoomが送信者以外の全員(Bob)へ配送");
  deliver("carol", "Hello everyone", "ChatRoomが送信者以外の全員(Carol)へ配送");

  send("bob", "Hi Alice", `${labelOf("bob")}.send(): Bob → ChatRoom へメッセージを送る`);
  deliver("alice", "Hi Alice", "ChatRoomが送信者以外の全員(Alice)へ配送");
  deliver("carol", "Hi Alice", "ChatRoomが送信者以外の全員(Carol)へ配送");

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: { ...edgeLabels },
    description: "計算完了。Alice/Bob/Carolは互いのクラスを一切知らないまま、ChatRoom経由でメッセージをやり取りできた",
  });

  return frames;
}

/** Commandパターンのデモ用データ。content/algorithms/command-pattern.mdのテキストエディタ+Undoと対応する。 */
export const COMMAND_PATTERN_NODES: GraphNode[] = [
  { id: "invoker", label: "Invoker", x: 0.5, y: 0.12 },
  { id: "cmd1", label: 'Cmd1: Insert"Hello, "', x: 0.22, y: 0.5 },
  { id: "cmd2", label: 'Cmd2: Insert"World!"', x: 0.78, y: 0.5 },
  { id: "document", label: "Document", x: 0.5, y: 0.88 },
];
export const COMMAND_PATTERN_EDGES: GraphEdge[] = [
  { id: "invoker-cmd1", from: "invoker", to: "cmd1", weight: 1 },
  { id: "invoker-cmd2", from: "invoker", to: "cmd2", weight: 1 },
  { id: "cmd1-document", from: "cmd1", to: "document", weight: 1 },
  { id: "cmd2-document", from: "cmd2", to: "document", weight: 1 },
];

/**
 * Commandパターンのステップ列を生成する。content/algorithms/command-pattern.mdのcommand_demo()と同じ
 * (execute(Cmd1)→execute(Cmd2)→undo())という流れを、コマンドがInvoker→レシーバーへの操作カプセル化
 * として実行され、履歴スタックからundo()で取り消される様子として可視化する。undo時は同じ有向辺
 * (cmd2→document)をラベルだけ差し替えて再利用し、「実行」と「取り消し」が同じ経路の往復であることを表す。
 */
export function commandPatternSteps(): GraphFrame[] {
  const nodes = COMMAND_PATTERN_NODES;
  const edges = COMMAND_PATTERN_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const edgeLabels: Record<string, string> = Object.fromEntries(edges.map((e) => [e.id, ""]));

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description: "Documentは空文字列。履歴スタックも空の状態から開始",
    },
  ];
  const push = (description: string) =>
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: { ...edgeLabels },
      description,
    });

  edgeStates["invoker-cmd1"] = "tree";
  nodeStates.cmd1 = "visited";
  push("invoker.execute(Cmd1): InvokerがCmd1を履歴スタックに積み、実行を指示する");

  edgeLabels["cmd1-document"] = "execute";
  edgeStates["cmd1-document"] = "tree";
  nodeStates.cmd1 = "settled";
  nodeStates.document = "visited";
  push('Cmd1.execute(): レシーバーDocumentに"Hello, "を追記 → text="Hello, "');

  edgeStates["invoker-cmd2"] = "tree";
  nodeStates.cmd2 = "visited";
  push("invoker.execute(Cmd2): InvokerがCmd2を履歴スタックに積み、実行を指示する");

  edgeLabels["cmd2-document"] = "execute";
  edgeStates["cmd2-document"] = "tree";
  nodeStates.cmd2 = "settled";
  nodeStates.document = "settled";
  push('Cmd2.execute(): レシーバーDocumentに"World!"を追記 → text="Hello, World!"(snapshot1)');

  edgeLabels["cmd2-document"] = "undo";
  nodeStates.cmd2 = "visited";
  push('invoker.undo(): 履歴スタックの先頭(Cmd2)を取り出しCmd2.undo()を呼ぶ → 末尾6文字を削除し text="Hello, "(snapshot2)');

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: { ...edgeLabels },
    description:
      "計算完了。呼び出し側はCmd1/Cmd2の具体的な処理内容を知らずexecute()/undo()だけで操作履歴を管理できた",
  });

  return frames;
}

/** Iteratorパターンのデモ用データ。content/algorithms/iterator-pattern.mdのNameCollection(Alice/Bob/Carol)と対応する。 */
export const ITERATOR_PATTERN_NODES: GraphNode[] = [
  { id: "alice", label: "Alice", x: 0.2, y: 0.5 },
  { id: "bob", label: "Bob", x: 0.5, y: 0.5 },
  { id: "carol", label: "Carol", x: 0.8, y: 0.5 },
];
export const ITERATOR_PATTERN_EDGES: GraphEdge[] = [
  { id: "alice-bob", from: "alice", to: "bob", weight: 1 },
  { id: "bob-carol", from: "bob", to: "carol", weight: 1 },
];

/**
 * Iteratorパターンのステップ列を生成する。content/algorithms/iterator-pattern.mdのdemo()と同じ
 * (["Alice","Bob","Carol"]をhasNext()/next()だけで走査する)という流れを、カーソルが要素間の辺を
 * 1つずつ前進していく様子として可視化する。呼び出し側が配列のインデックスに一度も直接触れていない
 * (settled/idleの状態遷移だけで走査が進む)点を各フレームの説明文で強調する。
 */
export function iteratorPatternSteps(): GraphFrame[] {
  const nodes = ITERATOR_PATTERN_NODES;
  const edges = ITERATOR_PATTERN_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: "collection.createIterator()でイテレーターを取得。カーソルは先頭(Alice)の手前にある",
    },
  ];
  const push = (description: string) =>
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description,
    });

  push("it.hasNext() → true(カーソルより後ろに要素が残っている)");
  nodeStates.alice = "settled";
  push('it.next() → "Alice"を返し、カーソルを1つ進める');

  push("it.hasNext() → true");
  edgeStates["alice-bob"] = "tree";
  nodeStates.alice = "visited";
  nodeStates.bob = "settled";
  push('it.next() → "Bob"を返し、カーソルを1つ進める');

  push("it.hasNext() → true");
  edgeStates["bob-carol"] = "tree";
  nodeStates.bob = "visited";
  nodeStates.carol = "settled";
  push('it.next() → "Carol"を返し、カーソルを1つ進める');

  push("it.hasNext() → false(カーソルが末尾に到達)。ループが終了する");

  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    description:
      "計算完了。結果は[Alice, Bob, Carol]。呼び出し側はNameCollectionの内部が配列であることを一度も意識しなかった",
  });

  return frames;
}

/** Visitorパターンのデモ用データ。content/algorithms/visitor-pattern.mdの式木(1+2)+3と対応する。 */
export const VISITOR_PATTERN_NODES: GraphNode[] = [
  { id: "root-add", label: "Add", x: 0.5, y: 0.15 },
  { id: "left-add", label: "Add", x: 0.28, y: 0.5 },
  { id: "num3", label: "3", x: 0.72, y: 0.5 },
  { id: "num1", label: "1", x: 0.15, y: 0.85 },
  { id: "num2", label: "2", x: 0.42, y: 0.85 },
];
export const VISITOR_PATTERN_EDGES: GraphEdge[] = [
  { id: "root-left", from: "root-add", to: "left-add", weight: 1 },
  { id: "root-num3", from: "root-add", to: "num3", weight: 1 },
  { id: "left-num1", from: "left-add", to: "num1", weight: 1 },
  { id: "left-num2", from: "left-add", to: "num2", weight: 1 },
];

/**
 * Visitorパターンのステップ列を生成する。content/algorithms/visitor-pattern.mdの式木(1+2)+3に対し、
 * EvaluateVisitor(評価)→PrintVisitor(文字列化)という2つの独立した操作を、要素クラス
 * (NumberNode/AddNode)を一切変更せず追加できることを、同じ木構造への2回の走査として可視化する。
 * 各accept()呼び出しはボトムアップ(葉から根へ)に処理される点を辺の点灯順序で表す。
 */
export function visitorPatternSteps(): GraphFrame[] {
  const nodes = VISITOR_PATTERN_NODES;
  const edges = VISITOR_PATTERN_EDGES;

  const frames: GraphFrame[] = [
    {
      nodeStates: initNodeStates(nodes, "idle"),
      edgeStates: initEdgeStates(edges, "idle"),
      distances: {},
      description: "式木 (1 + 2) + 3 を構築。NumberNode/AddNodeはaccept(visitor)を1つ持つだけ",
    },
  ];

  const runPass = (visitorName: string, combine: (a: number, b: number) => number, finalLabel: (v: number) => string) => {
    const nodeStates = initNodeStates(nodes, "idle");
    const edgeStates = initEdgeStates(edges, "idle");
    const push = (description: string) =>
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: {},
        description,
      });

    push(`${visitorName}を追加(既存の要素クラスは一切変更しない)。葉から根に向かってaccept()を呼んでいく`);

    nodeStates.num1 = "settled";
    push(`NumberNode(1).accept(${visitorName}) → visitNumberNode(1)`);
    nodeStates.num2 = "settled";
    push(`NumberNode(2).accept(${visitorName}) → visitNumberNode(2)`);

    edgeStates["left-num1"] = "tree";
    edgeStates["left-num2"] = "tree";
    nodeStates["left-add"] = "settled";
    const leftValue = combine(1, 2);
    push(`AddNode(左).accept(${visitorName}) → visitAddNode: left.accept()とright.accept()の結果を合成 → ${finalLabel(leftValue)}`);

    nodeStates.num3 = "settled";
    push(`NumberNode(3).accept(${visitorName}) → visitNumberNode(3)`);

    edgeStates["root-left"] = "tree";
    edgeStates["root-num3"] = "tree";
    nodeStates["root-add"] = "settled";
    const rootValue = combine(leftValue, 3);
    push(`AddNode(根).accept(${visitorName}) → visitAddNode: 左部分木と3を合成 → 結果は${finalLabel(rootValue)}`);
  };

  runPass("EvaluateVisitor", (a, b) => a + b, (v) => String(v));
  runPass("PrintVisitor", () => 0, () => '"((1 + 2) + 3)"');

  frames.push({
    nodeStates: initNodeStates(nodes, "idle"),
    edgeStates: initEdgeStates(edges, "idle"),
    distances: {},
    description:
      "計算完了。EvaluateVisitor(結果6)とPrintVisitor(結果\"((1 + 2) + 3)\")という2つの独立した操作を、NumberNode/AddNodeのコードを1行も変更せずに追加できた",
  });

  return frames;
}

// GRAPH_DATASETSは全ノード/辺定数の定義より前(ファイル冒頭寄り)で宣言されているため、
// ここで追記登録する(定義前の定数を直接オブジェクトリテラルに書くとTDZでReferenceErrorになる)。
Object.assign(GRAPH_DATASETS, {
  "state-pattern": { nodes: STATE_PATTERN_NODES, edges: STATE_PATTERN_EDGES, directed: true },
  "observer-pattern": { nodes: OBSERVER_PATTERN_NODES, edges: OBSERVER_PATTERN_EDGES, directed: true },
  "chain-of-responsibility-pattern": {
    nodes: CHAIN_OF_RESPONSIBILITY_NODES,
    edges: CHAIN_OF_RESPONSIBILITY_EDGES,
    directed: true,
  },
  "mediator-pattern": { nodes: MEDIATOR_PATTERN_NODES, edges: MEDIATOR_PATTERN_EDGES, directed: true },
  "command-pattern": { nodes: COMMAND_PATTERN_NODES, edges: COMMAND_PATTERN_EDGES, directed: true },
  "iterator-pattern": { nodes: ITERATOR_PATTERN_NODES, edges: ITERATOR_PATTERN_EDGES, directed: true },
  "visitor-pattern": { nodes: VISITOR_PATTERN_NODES, edges: VISITOR_PATTERN_EDGES, directed: true },
  "dining-philosophers": {
    nodes: DINING_PHILOSOPHERS_NODES,
    edges: DINING_PHILOSOPHERS_EDGES,
    directed: false,
  },
  "petersons-algorithm": { nodes: PETERSONS_NODES, edges: PETERSONS_EDGES, directed: false },
  "bakery-algorithm": { nodes: BAKERY_NODES, edges: BAKERY_EDGES, directed: false },
  "producer-consumer-semaphore": {
    nodes: PRODUCER_CONSUMER_NODES,
    edges: PRODUCER_CONSUMER_EDGES,
    directed: true,
  },
  "readers-writers-problem": {
    nodes: READERS_WRITERS_NODES,
    edges: READERS_WRITERS_EDGES,
    directed: true,
  },
  "sleeping-barber-problem": {
    nodes: SLEEPING_BARBER_NODES,
    edges: SLEEPING_BARBER_EDGES,
    directed: true,
  },
  "chang-roberts-leader-election": {
    nodes: CHANG_ROBERTS_NODES,
    edges: CHANG_ROBERTS_EDGES,
    directed: true,
  },
  mapreduce: { nodes: MAPREDUCE_NODES, edges: MAPREDUCE_EDGES, directed: true },
  "gossip-protocol": { nodes: GOSSIP_NODES, edges: GOSSIP_EDGES, directed: true },
  "chandy-lamport-snapshot": {
    nodes: CHANDY_LAMPORT_NODES,
    edges: CHANDY_LAMPORT_EDGES,
    directed: true,
  },
  "lock-free-stack-cas": {
    nodes: LOCK_FREE_STACK_NODES,
    edges: LOCK_FREE_STACK_EDGES,
    directed: true,
  },
  "michael-scott-queue": {
    nodes: MICHAEL_SCOTT_QUEUE_NODES,
    edges: MICHAEL_SCOTT_QUEUE_EDGES,
    directed: true,
  },
  "memento-pattern": { nodes: MEMENTO_PATTERN_NODES, edges: MEMENTO_PATTERN_EDGES, directed: true },
  "behavior-tree": { nodes: BEHAVIOR_TREE_NODES, edges: BEHAVIOR_TREE_EDGES, directed: true },
  "waypoint-graph-navigation": { nodes: WAYPOINT_GRAPH_NODES, edges: WAYPOINT_GRAPH_EDGES, directed: false },
  "blackboard-architecture": { nodes: BLACKBOARD_NODES, edges: BLACKBOARD_EDGES, directed: true },
  "subsumption-architecture": { nodes: SUBSUMPTION_NODES, edges: SUBSUMPTION_EDGES, directed: true },
  "utility-ai": { nodes: UTILITY_AI_NODES, edges: UTILITY_AI_EDGES, directed: true },
  "squad-tactical-positioning": { nodes: SQUAD_POSITIONING_NODES, edges: SQUAD_POSITIONING_EDGES, directed: true },
  rrt: { nodes: RRT_NODES, edges: RRT_EDGES, directed: true },
  "rrt-star": { nodes: RRT_STAR_NODES, edges: RRT_STAR_EDGES, directed: true },
  "probabilistic-roadmap": { nodes: PRM_NODES, edges: PRM_EDGES, directed: false },
  "dynamic-window-approach": { nodes: DWA_NODES, edges: DWA_EDGES, directed: true },
  "hierarchical-fsm": { nodes: HFSM_NODES, edges: HFSM_EDGES, directed: true },
  goap: { nodes: GOAP_NODES, edges: GOAP_EDGES, directed: true },
} satisfies Record<string, GraphDataset>);

/**
 * n分木を子リストから汎用的にレイアウトする(computeSegmentTreeLayout/computeDecisionTreeLayoutと
 * 同じ「葉の並び順→x座標、深さ→y座標」の手法をn分木向けに一般化したもの)。
 * BSPツリー・ダブリング・重心分解・小から大へのマージの4種類で共有する。
 */
function computeRootedTreeLayout(
  childrenOf: Record<string, string[]>,
  rootId: string,
): Record<string, { x: number; y: number }> {
  const positions: Record<string, { x: number; y: number }> = {};
  let counter = 0;
  let maxDepth = 0;

  const visit = (id: string, depth: number) => {
    maxDepth = Math.max(maxDepth, depth);
    const children = childrenOf[id] ?? [];
    if (children.length === 0) {
      positions[id] = { x: counter, y: depth };
      counter++;
      return;
    }
    children.forEach((c) => visit(c, depth + 1));
    const xs = children.map((c) => positions[c].x);
    positions[id] = { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: depth };
  };
  visit(rootId, 0);

  const totalLeaves = counter;
  Object.keys(positions).forEach((id) => {
    positions[id] = {
      x: totalLeaves > 1 ? positions[id].x / (totalLeaves - 1) : 0.5,
      y: maxDepth > 0 ? positions[id].y / maxDepth : 0,
    };
  });
  return positions;
}

// ============================================================
// BSPツリーによる描画順序決定 (bsp-tree-rendering)
// ============================================================

type BspSegment = { id: string; x1: number; y1: number; x2: number; y2: number };

/**
 * 2D平面上の5本の壁(線分)。手作業で「どのノードを分割平面に選んでも残りの線分が
 * 分割直線の片側だけに収まる(またがらない)」ように座標を選んである(実際のBSP構築では
 * 平面をまたぐポリゴンは分割してそれぞれの側に振り分けるが、このデモでは分割処理は省略する)。
 */
const BSP_SEGMENTS: BspSegment[] = [
  { id: "S1", x1: 5, y1: 0, x2: 5, y2: 10 },
  { id: "S2", x1: 2, y1: 2, x2: 2, y2: 8 },
  { id: "S3", x1: 8, y1: 2, x2: 8, y2: 8 },
  { id: "S4", x1: 3, y1: 1, x2: 4, y2: 1 },
  { id: "S5", x1: 6, y1: 4, x2: 7, y2: 4 },
];

/** 点(x,y)が線分lineが乗る直線のどちら側にあるかを符号付きで返す。 */
function bspSide(line: BspSegment, x: number, y: number): number {
  const dx = line.x2 - line.x1;
  const dy = line.y2 - line.y1;
  return dx * (y - line.y1) - dy * (x - line.x1);
}

/** 線分segの両端点が、分割平面lineに対してどちらの側にあるか(合計の符号で判定)。 */
function bspClassify(line: BspSegment, seg: BspSegment): "front" | "back" {
  const sum = bspSide(line, seg.x1, seg.y1) + bspSide(line, seg.x2, seg.y2);
  return sum >= 0 ? "front" : "back";
}

type BspNode = { seg: BspSegment; front: BspNode | null; back: BspNode | null };

function buildBspTree(segments: BspSegment[]): BspNode | null {
  if (segments.length === 0) return null;
  const [root, ...rest] = segments;
  const front: BspSegment[] = [];
  const back: BspSegment[] = [];
  for (const s of rest) {
    if (bspClassify(root, s) === "front") front.push(s);
    else back.push(s);
  }
  return { seg: root, front: buildBspTree(front), back: buildBspTree(back) };
}

const BSP_TREE_ROOT: BspNode = buildBspTree(BSP_SEGMENTS)!;

function bspChildrenMap(node: BspNode | null, map: Record<string, string[]>): void {
  if (!node) return;
  const children: string[] = [];
  if (node.front) {
    children.push(node.front.seg.id);
    bspChildrenMap(node.front, map);
  }
  if (node.back) {
    children.push(node.back.seg.id);
    bspChildrenMap(node.back, map);
  }
  map[node.seg.id] = children;
}
const BSP_CHILDREN_MAP: Record<string, string[]> = {};
bspChildrenMap(BSP_TREE_ROOT, BSP_CHILDREN_MAP);
const BSP_LAYOUT = computeRootedTreeLayout(BSP_CHILDREN_MAP, BSP_TREE_ROOT.seg.id);

export const BSP_TREE_NODES: GraphNode[] = BSP_SEGMENTS.map((s) => ({
  id: s.id,
  label: s.id,
  x: BSP_LAYOUT[s.id].x,
  y: BSP_LAYOUT[s.id].y,
}));

export const BSP_TREE_EDGES: GraphEdge[] = (() => {
  const result: GraphEdge[] = [];
  const visit = (node: BspNode | null) => {
    if (!node) return;
    if (node.front) {
      result.push({ id: `${node.seg.id}-${node.front.seg.id}-F`, from: node.seg.id, to: node.front.seg.id, weight: 1 });
      visit(node.front);
    }
    if (node.back) {
      result.push({ id: `${node.seg.id}-${node.back.seg.id}-B`, from: node.seg.id, to: node.back.seg.id, weight: 1 });
      visit(node.back);
    }
  };
  visit(BSP_TREE_ROOT);
  return result;
})();

/**
 * BSPツリーによる描画順序決定のステップ列を生成する。まず5本の2D線分(壁)から
 * BSPツリーを構築し(各ノードの分割直線に対する残りの線分の符号で表側/裏側に分類、再帰)、
 * 次にカメラ位置から木を辿って「カメラと反対側の子→自分自身→カメラと同じ側の子」の順に
 * 訪問することで、Zバッファなしでも常に奥から手前への正しい描画順序が得られる様子を示す。
 */
export function bspTreeRenderingSteps(): GraphFrame[] {
  const nodes = BSP_TREE_NODES;
  const edges = BSP_TREE_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: "5本の線分(壁)からBSPツリーをオフラインで構築する",
    },
  ];
  const push = (description: string) =>
    frames.push({ nodeStates: { ...nodeStates }, edgeStates: { ...edgeStates }, distances: {}, description });

  const buildVisit = (node: BspNode | null, parentId: string | null) => {
    if (!node) return;
    nodeStates[node.seg.id] = "settled";
    if (parentId !== null) {
      const edge = edges.find((e) => e.from === parentId && e.to === node.seg.id)!;
      edgeStates[edge.id] = "tree";
    }
    push(
      `${node.seg.id}(線分[(${node.seg.x1},${node.seg.y1})-(${node.seg.x2},${node.seg.y2})])を分割平面として登録。` +
        `残りの線分を表側${node.front ? "あり" : "なし"}/裏側${node.back ? "あり" : "なし"}に分類する`,
    );
    buildVisit(node.front, node.seg.id);
    buildVisit(node.back, node.seg.id);
  };
  buildVisit(BSP_TREE_ROOT, null);

  nodes.forEach((n) => {
    nodeStates[n.id] = "idle";
  });
  const camera = { x: 9, y: 9 };
  push(`BSPツリーの構築完了。カメラ位置(${camera.x},${camera.y})から木を辿り、描画順序を決定する`);

  const order: string[] = [];
  const traverse = (node: BspNode | null) => {
    if (!node) return;
    const cameraIsFront = bspSide(node.seg, camera.x, camera.y) >= 0;
    const near = cameraIsFront ? node.front : node.back;
    const far = cameraIsFront ? node.back : node.front;
    nodeStates[node.seg.id] = "visited";
    push(`${node.seg.id}: カメラは${cameraIsFront ? "表側" : "裏側"}にいる → 反対側の子から先に(奥から)描画する`);
    traverse(far);
    nodeStates[node.seg.id] = "settled";
    order.push(node.seg.id);
    push(`${node.seg.id}上のポリゴンを描画(${order.length}番目)`);
    traverse(near);
  };
  traverse(BSP_TREE_ROOT);

  push(`描画完了。奥から手前への正しい描画順序: ${order.join(" → ")}(木を辿り直すだけでカメラが動いても瞬時に求まる)`);
  return frames;
}

// ============================================================
// ポータルカリング (portal-culling)
// ============================================================

export const PORTAL_CULLING_NODES: GraphNode[] = [
  { id: "R0", label: "R0", x: 0.5, y: 0.08 },
  { id: "R1", label: "R1", x: 0.25, y: 0.4 },
  { id: "R2", label: "R2", x: 0.75, y: 0.4 },
  { id: "R3", label: "R3", x: 0.15, y: 0.78 },
  { id: "R4", label: "R4", x: 0.62, y: 0.78 },
  { id: "R5", label: "R5", x: 0.92, y: 0.78 },
];

export const PORTAL_CULLING_EDGES: GraphEdge[] = [
  { id: "P01", from: "R0", to: "R1", weight: 1 },
  { id: "P02", from: "R0", to: "R2", weight: 1 },
  { id: "P13", from: "R1", to: "R3", weight: 1 },
  { id: "P24", from: "R2", to: "R4", weight: 1 },
  { id: "P25", from: "R2", to: "R5", weight: 1 },
];

/** 視錐台・ポータルの投影範囲を単純化してxy平面上の矩形(x0,y0,x1,y1)で表す。 */
type FrustumRect = [number, number, number, number];

const PORTAL_CULLING_BOUNDS: Record<string, FrustumRect> = {
  P01: [-20, -20, 20, 20],
  P02: [-30, -10, 30, 10],
  P13: [-5, -5, 15, 15],
  P24: [0, -5, 10, 5],
  P25: [50, 50, 60, 60],
};
const PORTAL_CULLING_INITIAL_FRUSTUM: FrustumRect = [-100, -100, 100, 100];

/** 2つの矩形の共通部分を返す(空ならnull)。ポータルの投影形状による視錐台の絞り込みを表す。 */
function intersectFrustumRect(a: FrustumRect, b: FrustumRect): FrustumRect | null {
  const x0 = Math.max(a[0], b[0]);
  const y0 = Math.max(a[1], b[1]);
  const x1 = Math.min(a[2], b[2]);
  const y1 = Math.min(a[3], b[3]);
  if (x0 >= x1 || y0 >= y1) return null;
  return [x0, y0, x1, y1];
}

/**
 * ポータルカリングのステップ列を生成する。部屋(セル)をノード、ドア(ポータル)を辺とし、
 * カメラのいる部屋R0から出発して、各ポータルの投影範囲(矩形)を現在の視錐台と交差判定する。
 * 交差すればその先の部屋を可視と判定し、絞り込まれた視錐台を引き継いで再帰する。
 * 交差しなければ、その先の部屋(と、さらにその先の部屋群)は幾何学的に確実に見えないため
 * 計算コストほぼゼロで除外できる。
 */
export function portalCullingSteps(): GraphFrame[] {
  const nodes = PORTAL_CULLING_NODES;
  const edges = PORTAL_CULLING_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  nodeStates.R0 = "settled";

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: "カメラは部屋R0にいる。R0のジオメトリは常に描画対象に加える",
    },
  ];
  const push = (description: string) =>
    frames.push({ nodeStates: { ...nodeStates }, edgeStates: { ...edgeStates }, distances: {}, description });

  const visible: string[] = ["R0"];
  const visit = (roomId: string, frustum: FrustumRect) => {
    const outgoing = edges.filter((e) => e.from === roomId);
    for (const edge of outgoing) {
      edgeStates[edge.id] = "checking";
      const bounds = PORTAL_CULLING_BOUNDS[edge.id];
      push(
        `ポータル${edge.id}(${roomId}→${edge.to})の投影範囲[${bounds.join(",")}]を現在の視錐台` +
          `[${frustum.map((v) => v.toFixed(0)).join(",")}]と照合する`,
      );
      const next = intersectFrustumRect(frustum, bounds);
      if (next === null) {
        edgeStates[edge.id] = "rejected";
        push(`視錐台と交差しない → 部屋${edge.to}とその先の部屋は確実に見えないため除外する`);
        continue;
      }
      edgeStates[edge.id] = "tree";
      nodeStates[edge.to] = "visited";
      push(
        `交差あり(絞り込み後の視錐台[${next.map((v) => v.toFixed(0)).join(",")}]) → 部屋${edge.to}を可視と判定`,
      );
      nodeStates[edge.to] = "settled";
      visible.push(edge.to);
      visit(edge.to, next);
    }
  };
  visit("R0", PORTAL_CULLING_INITIAL_FRUSTUM);

  const culled = nodes.map((n) => n.id).filter((id) => !visible.includes(id));
  push(
    `探索完了。描画対象の部屋: ${visible.join(", ")}。` +
      `${culled.length > 0 ? `除外された部屋: ${culled.join(", ")}(ポータルが視錐台と交差しなかった)` : "全ての部屋が可視だった"}`,
  );
  return frames;
}

// ============================================================
// ダブリング(Binary Lifting) (binary-lifting-doubling)
// ============================================================

const BINARY_LIFTING_PARENT: Record<string, string> = {
  "1": "0",
  "2": "0",
  "3": "1",
  "4": "1",
  "5": "2",
  "6": "2",
  "7": "4",
};
const BINARY_LIFTING_CHILDREN: Record<string, string[]> = {
  "0": ["1", "2"],
  "1": ["3", "4"],
  "2": ["5", "6"],
  "3": [],
  "4": ["7"],
  "5": [],
  "6": [],
  "7": [],
};
const BINARY_LIFTING_ALL_IDS = ["0", "1", "2", "3", "4", "5", "6", "7"];
const BINARY_LIFTING_LAYOUT = computeRootedTreeLayout(BINARY_LIFTING_CHILDREN, "0");

export const BINARY_LIFTING_NODES: GraphNode[] = BINARY_LIFTING_ALL_IDS.map((id) => ({
  id,
  label: id,
  x: BINARY_LIFTING_LAYOUT[id].x,
  y: BINARY_LIFTING_LAYOUT[id].y,
}));

/**
 * up[0](親ポインタ、実線の木の辺)と、up[1](2個上への仮想ジャンプ辺、点線のイメージ)を
 * 両方まとめて辺集合として定義する。up[1][v]=up[0][up[0][v]]の結果がup[0][v]と一致してしまう
 * (=親が根で、それ以上意味のある情報が増えない)頂点1・2は仮想辺を省略している。
 */
export const BINARY_LIFTING_EDGES: GraphEdge[] = [
  { id: "p-0-1", from: "0", to: "1", weight: 1 },
  { id: "p-0-2", from: "0", to: "2", weight: 1 },
  { id: "p-1-3", from: "1", to: "3", weight: 1 },
  { id: "p-1-4", from: "1", to: "4", weight: 1 },
  { id: "p-2-5", from: "2", to: "5", weight: 1 },
  { id: "p-2-6", from: "2", to: "6", weight: 1 },
  { id: "p-4-7", from: "4", to: "7", weight: 1 },
  { id: "j-3-0", from: "3", to: "0", weight: 2 },
  { id: "j-4-0", from: "4", to: "0", weight: 2 },
  { id: "j-5-0", from: "5", to: "0", weight: 2 },
  { id: "j-6-0", from: "6", to: "0", weight: 2 },
  { id: "j-7-1", from: "7", to: "1", weight: 2 },
];

/**
 * ダブリング(Binary Lifting)のステップ列を生成する。木の親ポインタup[0]を構築した後、
 * up[1][v] = up[0][up[0][v]]という漸化式で「2個上の祖先」への仮想的なジャンプ辺を追加する
 * (前処理)。最後に、頂点7の3個上の祖先を求めるクエリを、k=3の二進展開(2+1)に沿って
 * up[1]の辺(2段ジャンプ)→up[0]の辺(1段ジャンプ)の順に合成することでO(log n)で解く。
 */
export function binaryLiftingDoublingSteps(): GraphFrame[] {
  const nodes = BINARY_LIFTING_NODES;
  const edges = BINARY_LIFTING_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const depth: Record<string, number> = { "0": 0 };
  nodeStates["0"] = "settled";

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: { ...depth },
      description: "根0を持つ木を初期化する。まずup[0][v]=親(v)を構築する",
    },
  ];
  const push = (description: string) =>
    frames.push({ nodeStates: { ...nodeStates }, edgeStates: { ...edgeStates }, distances: { ...depth }, description });

  const buildOrder = ["1", "2", "3", "4", "5", "6", "7"];
  for (const v of buildOrder) {
    const p = BINARY_LIFTING_PARENT[v];
    edgeStates[`p-${p}-${v}`] = "tree";
    nodeStates[v] = "settled";
    depth[v] = depth[p] + 1;
    push(`up[0][${v}] = ${p}(深さ${depth[v]})を確定`);
  }

  push("up[0]の構築完了。次にup[1][v] = up[0][up[0][v]]で「2個上」への仮想ジャンプ辺を追加する");

  const up0: Record<string, string> = { ...BINARY_LIFTING_PARENT, "0": "0" };
  for (const v of buildOrder) {
    const mid = up0[v];
    const dest = up0[mid];
    const jumpEdgeId = `j-${v}-${dest}`;
    if (!(jumpEdgeId in edgeStates)) continue;
    edgeStates[jumpEdgeId] = "relaxed";
    push(`up[1][${v}] = up[0][up[0][${v}]] = up[0][${mid}] = ${dest} → 仮想辺${v}→${dest}(2個上ジャンプ)を追加`);
  }

  push("前処理完了。クエリ: 頂点7の3個上の祖先を求める(k=3の二進展開 = 2 + 1)");

  let current = "7";
  nodeStates[current] = "visited";
  const afterJump1 = up0[up0[current]];
  edgeStates[`j-${current}-${afterJump1}`] = "checking";
  push(`現在頂点=${current}。k=3のビット1(値2)が立っているので、up[1]の仮想辺で2段ジャンプする`);
  current = afterJump1;
  nodeStates[current] = "visited";
  push(`2段ジャンプして頂点${current}に移動`);

  const afterJump2 = up0[current];
  edgeStates[`p-${afterJump2}-${current}`] = "checking";
  push("k=3のビット0(値1)が立っているので、up[0]の辺で1段ジャンプする");
  current = afterJump2;
  nodeStates[current] = "settled";
  push(`1段ジャンプして頂点${current}に移動。合計2+1=3段ジャンプした`);

  push(`計算完了。頂点7の3個上の祖先は${current}(愚直に1段ずつ辿るより少ないジャンプ回数で求まった)`);
  return frames;
}

// ============================================================
// 重心分解(Centroid Decomposition) (centroid-decomposition)
// ============================================================

const CENTROID_IDS = ["0", "1", "2", "3", "4", "5", "6"];
export const CENTROID_NODES: GraphNode[] = CENTROID_IDS.map((id, i) => ({
  id,
  label: id,
  x: 0.05 + (i / (CENTROID_IDS.length - 1)) * 0.9,
  y: 0.5,
}));

const CENTROID_PATH_EDGES: [string, string][] = [
  ["0", "1"],
  ["1", "2"],
  ["2", "3"],
  ["3", "4"],
  ["4", "5"],
  ["5", "6"],
];

/** パスの原本の辺に加え、重心木でのみ現れる非隣接な親子関係(3-1, 3-5)用の仮想辺を含む。 */
export const CENTROID_EDGES: GraphEdge[] = [
  ...CENTROID_PATH_EDGES.map(([from, to]) => ({ id: `e-${from}-${to}`, from, to, weight: 1 })),
  { id: "cd-3-1", from: "3", to: "1", weight: 1 },
  { id: "cd-3-5", from: "3", to: "5", weight: 1 },
];

function centroidAdjacency(edges: [string, string][]): Record<string, string[]> {
  const adj: Record<string, string[]> = {};
  const add = (a: string, b: string) => {
    if (!adj[a]) adj[a] = [];
    adj[a].push(b);
  };
  edges.forEach(([a, b]) => {
    add(a, b);
    add(b, a);
  });
  return adj;
}
const CENTROID_ADJ = centroidAdjacency(CENTROID_PATH_EDGES);

function centroidSubtreeInfo(
  adj: Record<string, string[]>,
  root: string,
  removed: Set<string>,
): { parent: Record<string, string | null>; size: Record<string, number>; order: string[] } {
  const parent: Record<string, string | null> = {};
  const size: Record<string, number> = {};
  const order: string[] = [];
  const visit = (id: string, par: string | null): number => {
    parent[id] = par;
    order.push(id);
    let s = 1;
    for (const nb of adj[id] ?? []) {
      if (nb === par || removed.has(nb)) continue;
      s += visit(nb, id);
    }
    size[id] = s;
    return s;
  };
  visit(root, null);
  return { parent, size, order };
}

/** 部分木サイズから重心(取り除くと各連結成分のサイズがtotal/2以下になる頂点)を探す。 */
function findCentroidVertex(
  adj: Record<string, string[]>,
  root: string,
  removed: Set<string>,
): { centroid: string; total: number } {
  const { parent, size, order } = centroidSubtreeInfo(adj, root, removed);
  const total = size[root];
  for (const node of order) {
    let maxComponent = total - size[node];
    for (const nb of adj[node] ?? []) {
      if (nb === parent[node] || removed.has(nb)) continue;
      maxComponent = Math.max(maxComponent, size[nb]);
    }
    if (maxComponent <= Math.floor(total / 2)) return { centroid: node, total };
  }
  return { centroid: root, total };
}

/**
 * 重心分解(Centroid Decomposition)のステップ列を生成する。7頂点のパス木(0-1-2-…-6)に対し、
 * 部分木サイズをDFSで計算して重心を求め、重心を取り除いて残った各連結成分に再帰する。
 * 元の木の辺は重心が取り除かれるたびに用済みになる(rejected)一方、重心同士を結ぶ
 * 新しい「重心木(centroid tree)」の辺が最終的にtree状態で浮かび上がる。
 */
export function centroidDecompositionSteps(): GraphFrame[] {
  const nodes = CENTROID_NODES;
  const edges = CENTROID_EDGES;
  const adj = CENTROID_ADJ;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      description: "7頂点のパス木(0-1-2-3-4-5-6)を重心分解する",
    },
  ];
  const push = (description: string) =>
    frames.push({ nodeStates: { ...nodeStates }, edgeStates: { ...edgeStates }, distances: {}, description });

  const removed = new Set<string>();
  const centroidParent: Record<string, string | null> = {};
  const findOriginalEdgeId = (a: string, b: string): string | undefined =>
    edges.find((e) => (e.from === a && e.to === b) || (e.from === b && e.to === a))?.id;

  const decompose = (start: string, parentCentroid: string | null) => {
    const { order } = centroidSubtreeInfo(adj, start, removed);
    order.forEach((id) => {
      nodeStates[id] = "visited";
    });
    push(`連結成分{${order.join(",")}}(サイズ${order.length})を処理する`);

    const { centroid, total } = findCentroidVertex(adj, start, removed);
    nodeStates[centroid] = "settled";
    centroidParent[centroid] = parentCentroid;
    push(
      `重心として${centroid}を選択(取り除くと各連結成分のサイズが${Math.floor(total / 2)}以下になる)。` +
        (parentCentroid ? `重心木では${parentCentroid}の子になる` : "重心木の根になる"),
    );

    removed.add(centroid);
    for (const nb of adj[centroid] ?? []) {
      const originalEdgeId = findOriginalEdgeId(centroid, nb);
      if (originalEdgeId) edgeStates[originalEdgeId] = "rejected";
    }
    push(`${centroid}を取り除く。隣接していた元の木の辺は用済みになる`);

    for (const nb of adj[centroid] ?? []) {
      if (removed.has(nb)) continue;
      decompose(nb, centroid);
    }
  };
  decompose(nodes[0].id, null);

  for (const child of Object.keys(centroidParent)) {
    const parent = centroidParent[child];
    if (parent === null) continue;
    const edgeId = findOriginalEdgeId(parent, child) ?? `cd-${parent}-${child}`;
    edgeStates[edgeId] = "tree";
  }
  const links = Object.keys(centroidParent)
    .filter((c) => centroidParent[c] !== null)
    .map((c) => `${centroidParent[c]}→${c}`)
    .join(", ");
  push(`分解完了。重心木(centroid tree)の親子関係: ${links}`);

  return frames;
}

// ============================================================
// 小から大へのマージ(Small-to-Large Merging) (small-to-large-merging)
// ============================================================

const STL_CHILDREN: Record<string, string[]> = {
  "0": ["1", "2"],
  "1": ["3", "4"],
  "2": ["5", "6"],
  "3": [],
  "4": [],
  "5": [],
  "6": [],
};
const STL_VALUES: Record<string, number> = { "0": 1, "1": 2, "2": 1, "3": 1, "4": 3, "5": 2, "6": 2 };
const STL_LAYOUT = computeRootedTreeLayout(STL_CHILDREN, "0");
const STL_IDS = ["0", "1", "2", "3", "4", "5", "6"];

export const STL_NODES: GraphNode[] = STL_IDS.map((id) => ({
  id,
  label: `${id}:${STL_VALUES[id]}`,
  x: STL_LAYOUT[id].x,
  y: STL_LAYOUT[id].y,
}));

export const STL_EDGES: GraphEdge[] = [
  { id: "e-0-1", from: "0", to: "1", weight: 1 },
  { id: "e-0-2", from: "0", to: "2", weight: 1 },
  { id: "e-1-3", from: "1", to: "3", weight: 1 },
  { id: "e-1-4", from: "1", to: "4", weight: 1 },
  { id: "e-2-5", from: "2", to: "5", weight: 1 },
  { id: "e-2-6", from: "2", to: "6", weight: 1 },
];

/**
 * 小から大へのマージ(Small-to-Large Merging, DSU on Tree)のステップ列を生成する。
 * 各頂点を根とする部分木に含まれる値(頂点ラベルの":"以降の数字)の種類数を、
 * 子から親へポストオーダーでマージしながら求める。マージの際は常に最大サイズの子の集合を
 * そのまま再利用し、それ以外の(小さい)集合の要素だけを1つずつ挿入することで、
 * 全頂点を通した総挿入回数がO(n log n)に収まる。
 */
export function smallToLargeMergingSteps(): GraphFrame[] {
  const nodes = STL_NODES;
  const edges = STL_EDGES;
  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(edges, "idle");
  const distinctCounts: Record<string, number | null> = {};
  nodes.forEach((n) => {
    distinctCounts[n.id] = null;
  });

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: { ...distinctCounts },
      description: "各頂点が値を持つ木(ラベルの':'以降が値)。部分木ごとの値の種類数を小から大へのマージで求める",
    },
  ];
  const push = (description: string) =>
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: { ...distinctCounts },
      description,
    });

  const findEdgeId = (parent: string, child: string): string => edges.find((e) => e.from === parent && e.to === child)!.id;

  const dfs = (id: string): Set<number> => {
    nodeStates[id] = "visited";
    push(`頂点${id}(値${STL_VALUES[id]})に到達`);

    const childSets: { child: string; set: Set<number> }[] = [];
    for (const c of STL_CHILDREN[id]) {
      const set = dfs(c);
      childSets.push({ child: c, set });
      edgeStates[findEdgeId(id, c)] = "tree";
    }

    let target: Set<number>;
    if (childSets.length === 0) {
      target = new Set<number>();
    } else {
      childSets.sort((a, b) => b.set.size - a.set.size);
      target = childSets[0].set;
      push(`頂点${id}: 子${childSets[0].child}の集合(サイズ${target.size})が最大なのでそのまま使い回す`);
      for (let i = 1; i < childSets.length; i++) {
        const { child, set } = childSets[i];
        push(`頂点${id}: 子${child}の集合(サイズ${set.size})を1要素ずつ挿入`);
        set.forEach((v) => target.add(v));
      }
    }
    target.add(STL_VALUES[id]);
    distinctCounts[id] = target.size;
    nodeStates[id] = "settled";
    push(`頂点${id}を根とする部分木の値の種類数 = ${target.size}`);
    return target;
  };

  dfs("0");
  push("全頂点の部分木ごとの値の種類数が求まった(小さい方を大きい方へ挿入する方針により総挿入回数はO(n log n)に収まる)");
  return frames;
}

// ============================================================
// 蟻コロニー最適化(ACO) (ant-colony-optimization)
// ============================================================

/** 固定シードの線形合同法による疑似乱数生成器(0〜1未満)。再現性のため乱数は決定的にする。 */
function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** S(開始)→G(目標)へ、2つの経由地A・Bを介する5頂点の小さな有向グラフ。最短経路はS→A→C→G(総距離6)。 */
export const ACO_NODES: GraphNode[] = [
  { id: "S", label: "S", x: 0.05, y: 0.5 },
  { id: "A", label: "A", x: 0.35, y: 0.15 },
  { id: "B", label: "B", x: 0.35, y: 0.85 },
  { id: "C", label: "C", x: 0.65, y: 0.5 },
  { id: "G", label: "G", x: 0.95, y: 0.5 },
];

type AcoEdgeDef = { id: string; from: string; to: string; weight: number };
const ACO_EDGE_DEFS: AcoEdgeDef[] = [
  { id: "SA", from: "S", to: "A", weight: 2 },
  { id: "SB", from: "S", to: "B", weight: 5 },
  { id: "AC", from: "A", to: "C", weight: 2 },
  { id: "AG", from: "A", to: "G", weight: 6 },
  { id: "BC", from: "B", to: "C", weight: 1 },
  { id: "BG", from: "B", to: "G", weight: 5 },
  { id: "CG", from: "C", to: "G", weight: 2 },
];
export const ACO_EDGES: GraphEdge[] = ACO_EDGE_DEFS.map((e) => ({ id: e.id, from: e.from, to: e.to, weight: e.weight }));

const ACO_ADJACENCY: Record<string, string[]> = {
  S: ["A", "B"],
  A: ["C", "G"],
  B: ["C", "G"],
  C: ["G"],
  G: [],
};

const ACO_ALPHA = 1;
const ACO_BETA = 2;
const ACO_EVAPORATION = 0.35;
const ACO_Q = 10;
const ACO_ANTS_PER_ITERATION = 4;
const ACO_ITERATIONS = 6;

function acoEdgeId(from: string, to: string): string {
  return ACO_EDGE_DEFS.find((e) => e.from === from && e.to === to)!.id;
}
function acoEdgeWeight(from: string, to: string): number {
  return ACO_EDGE_DEFS.find((e) => e.from === from && e.to === to)!.weight;
}

/** ルーレット選択: 重み(確率に比例する非負の値)の配列から1つをrng()で選び、そのインデックスを返す。 */
function acoRouletteSelect(weights: number[], rng: () => number): number {
  const total = weights.reduce((sum, w) => sum + w, 0);
  let r = rng() * total;
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i];
    if (r <= 0) return i;
  }
  return weights.length - 1;
}

/**
 * 蟻コロニー最適化(Ant Colony Optimization, ACO)のステップ列を生成する。
 * S(開始)からG(目標)へ向かう小さな有向グラフ(2つの中間経由地A・Bを持つ)上で、
 * content/algorithms/ant-colony-optimization.mdのアルゴリズムをそのまま実装する:
 * 各反復で複数の蟻がSから出発し、各分岐で「フェロモン量τ^α × ヒューリスティック(距離の逆数)^β」に
 * 比例する確率(ルーレット選択)で次のノードを選びながらGまで到達する。全ての蟻が経路を終えたら、
 * まず全辺のフェロモンを一定割合(ACO_EVAPORATION)だけ蒸発させ、その後に各蟻が辿った経路上の
 * 辺へ「Q/経路長」のフェロモンを追加する(短い経路を通った蟻ほど多く加算する)。これを繰り返すことで、
 * 最短経路(S→A→C→G、総距離6)に徐々にフェロモンが集中していく。乱数は固定シードの疑似乱数で
 * 決定的に生成するため、実行するたびに同じ結果になる。辺の色はフェロモン量の多寡(idle=弱い、
 * relaxed=中程度、tree=強く強化された最有力候補)を表し、辺のラベルには距離dと現在のフェロモン量τを
 * 常に表示する。
 */
export function antColonyOptimizationSteps(): GraphFrame[] {
  const nodes = ACO_NODES;
  const rng = seededRandom(31415);
  const pheromone = new Map<string, number>();
  ACO_EDGE_DEFS.forEach((e) => pheromone.set(e.id, 1));

  const nodeStates = initNodeStates(nodes, "idle");
  const edgeStates = initEdgeStates(ACO_EDGES, "idle");

  const pheromoneStateFor = (value: number): GraphEdgeState => {
    if (value >= 4) return "tree";
    if (value >= 2) return "relaxed";
    return "idle";
  };
  const edgeLabelsFor = (): Record<string, string> => {
    const labels: Record<string, string> = {};
    ACO_EDGE_DEFS.forEach((e) => {
      labels[e.id] = `d=${e.weight}, τ=${pheromone.get(e.id)!.toFixed(2)}`;
    });
    return labels;
  };
  const refreshEdgeStates = () => {
    ACO_EDGE_DEFS.forEach((e) => {
      edgeStates[e.id] = pheromoneStateFor(pheromone.get(e.id)!);
    });
  };

  const frames: GraphFrame[] = [
    {
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: edgeLabelsFor(),
      description: "S→GへのACOによる経路探索を開始。初期フェロモンは全辺τ=1で均等(最短経路はS→A→C→G、総距離6)",
    },
  ];

  for (let iter = 1; iter <= ACO_ITERATIONS; iter++) {
    const antPaths: { path: string[]; length: number }[] = [];

    for (let ant = 0; ant < ACO_ANTS_PER_ITERATION; ant++) {
      const path: string[] = ["S"];
      let current = "S";
      let length = 0;
      while (current !== "G") {
        const options = ACO_ADJACENCY[current];
        const weights = options.map((next) => {
          const tau = pheromone.get(acoEdgeId(current, next))!;
          const eta = 1 / acoEdgeWeight(current, next);
          return Math.pow(tau, ACO_ALPHA) * Math.pow(eta, ACO_BETA);
        });
        const choiceIdx = options.length === 1 ? 0 : acoRouletteSelect(weights, rng);
        const next = options[choiceIdx];
        length += acoEdgeWeight(current, next);
        path.push(next);

        nodeStates[next] = "visited";
        edgeStates[acoEdgeId(current, next)] = "checking";
        frames.push({
          nodeStates: { ...nodeStates },
          edgeStates: { ...edgeStates },
          distances: {},
          edgeLabels: edgeLabelsFor(),
          description: `反復${iter} 蟻${ant + 1}: ${current}→${next}へ移動(累計距離${length})`,
        });
        refreshEdgeStates();
        current = next;
      }
      antPaths.push({ path, length });
      frames.push({
        nodeStates: { ...nodeStates },
        edgeStates: { ...edgeStates },
        distances: {},
        edgeLabels: edgeLabelsFor(),
        description: `反復${iter} 蟻${ant + 1}: Gに到達。経路${path.join("→")}(総距離${length})`,
      });
    }

    ACO_EDGE_DEFS.forEach((e) => {
      pheromone.set(e.id, pheromone.get(e.id)! * (1 - ACO_EVAPORATION));
    });
    for (const { path, length } of antPaths) {
      const deposit = ACO_Q / length;
      for (let i = 0; i < path.length - 1; i++) {
        const id = acoEdgeId(path[i], path[i + 1]);
        pheromone.set(id, pheromone.get(id)! + deposit);
      }
    }
    refreshEdgeStates();
    frames.push({
      nodeStates: { ...nodeStates },
      edgeStates: { ...edgeStates },
      distances: {},
      edgeLabels: edgeLabelsFor(),
      description: `反復${iter}完了: 全辺のフェロモンを${(ACO_EVAPORATION * 100).toFixed(0)}%蒸発させた後、${ACO_ANTS_PER_ITERATION}匹の蟻それぞれの経路へQ/経路長のフェロモンを加算`,
    });
  }

  const pheromoneEntries: [string, number][] = [...pheromone.entries()].sort((a, b) => b[1] - a[1]);
  const bestEdge = pheromoneEntries[0];
  frames.push({
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    distances: {},
    edgeLabels: edgeLabelsFor(),
    description: `計算完了(${ACO_ITERATIONS}反復)。最短経路S→A→C→G上の辺にフェロモンが集中し、最もフェロモンが濃い辺は${bestEdge[0]}(τ=${bestEdge[1].toFixed(2)})になった`,
  });

  return frames;
}

Object.assign(GRAPH_DATASETS, {
  "bsp-tree-rendering": { nodes: BSP_TREE_NODES, edges: BSP_TREE_EDGES, directed: true },
  "portal-culling": { nodes: PORTAL_CULLING_NODES, edges: PORTAL_CULLING_EDGES, directed: true },
  "binary-lifting-doubling": { nodes: BINARY_LIFTING_NODES, edges: BINARY_LIFTING_EDGES, directed: true },
  "centroid-decomposition": { nodes: CENTROID_NODES, edges: CENTROID_EDGES, directed: false },
  "small-to-large-merging": { nodes: STL_NODES, edges: STL_EDGES, directed: true },
  "ant-colony-optimization": { nodes: ACO_NODES, edges: ACO_EDGES, directed: true },
} satisfies Record<string, GraphDataset>);

export const GRAPH_VISUALIZERS: Record<string, () => GraphFrame[]> = {
  "dining-philosophers": diningPhilosophersSteps,
  "petersons-algorithm": petersonsAlgorithmSteps,
  "bakery-algorithm": bakeryAlgorithmSteps,
  "producer-consumer-semaphore": producerConsumerSemaphoreSteps,
  "readers-writers-problem": readersWritersProblemSteps,
  "sleeping-barber-problem": sleepingBarberProblemSteps,
  "chang-roberts-leader-election": changRobertsLeaderElectionSteps,
  mapreduce: mapreduceSteps,
  "gossip-protocol": gossipProtocolSteps,
  "chandy-lamport-snapshot": chandyLamportSnapshotSteps,
  "lock-free-stack-cas": lockFreeStackCasSteps,
  "michael-scott-queue": michaelScottQueueSteps,
  "bellman-ford": bellmanFordSteps,
  prim: primSteps,
  kruskal: kruskalSteps,
  "topological-sort": topologicalSortSteps,
  boruvka: boruvkaSteps,
  "union-find": unionFindSteps,
  "tarjan-scc": tarjanSccSteps,
  dinic: dinicSteps,
  "edmonds-karp": edmondsKarpSteps,
  "ford-fulkerson": fordFulkersonSteps,
  "hopcroft-karp": hopcroftKarpSteps,
  kahn: kahnSteps,
  johnson: johnsonSteps,
  "huffman-coding": huffmanCodingSteps,
  "floyd-cycle-detection": floydCycleDetectionSteps,
  "segment-tree": segmentTreeSteps,
  "skip-list": skipListSteps,
  pagerank: pagerankSteps,
  hits: hitsSteps,
  "consistent-hashing": consistentHashingSteps,
  "bully-algorithm": bullyAlgorithmSteps,
  "two-phase-commit": twoPhaseCommitSteps,
  raft: raftSteps,
  paxos: paxosSteps,
  "vector-clocks": vectorClocksSteps,
  "decision-tree": decisionTreeSteps,
  fft: fftSteps,
  "branch-and-bound": branchAndBoundSteps,
  minimax: minimaxSteps,
  "alpha-beta-pruning": alphaBetaPruningSteps,
  "monte-carlo-tree-search": monteCarloTreeSearchSteps,
  "thompson-construction": thompsonConstructionSteps,
  "subset-construction": subsetConstructionSteps,
  "dfa-minimization": dfaMinimizationSteps,
  spfa: spfaSteps,
  "reverse-delete-algorithm": reverseDeleteSteps,
  "articulation-points": articulationPointsSteps,
  "bridges-finding": bridgesFindingSteps,
  negamax: negamaxSteps,
  expectimax: expectimaxSteps,
  "iterative-deepening-minimax": iterativeDeepeningMinimaxSteps,
  "stable-marriage-problem": stableMarriageProblemSteps,
  "push-relabel-max-flow": pushRelabelMaxFlowSteps,
  "hierholzer-algorithm": hierholzerAlgorithmSteps,
  "two-sat": twoSatSteps,
  textrank: textrankSteps,
  "register-allocation-graph-coloring": registerAllocationGraphColoringSteps,
  "de-bruijn-graph-assembly": deBruijnGraphAssemblySteps,
  "suffix-automaton": suffixAutomatonSteps,
  "state-pattern": statePatternSteps,
  "observer-pattern": observerPatternSteps,
  "chain-of-responsibility-pattern": chainOfResponsibilityPatternSteps,
  "mediator-pattern": mediatorPatternSteps,
  "command-pattern": commandPatternSteps,
  "iterator-pattern": iteratorPatternSteps,
  "visitor-pattern": visitorPatternSteps,
  "memento-pattern": mementoPatternSteps,
  "behavior-tree": behaviorTreeSteps,
  "waypoint-graph-navigation": waypointGraphNavigationSteps,
  "blackboard-architecture": blackboardArchitectureSteps,
  "subsumption-architecture": subsumptionArchitectureSteps,
  "utility-ai": utilityAiSteps,
  "squad-tactical-positioning": squadTacticalPositioningSteps,
  rrt: rrtSteps,
  "rrt-star": rrtStarSteps,
  "probabilistic-roadmap": probabilisticRoadmapSteps,
  "dynamic-window-approach": dynamicWindowApproachSteps,
  "hierarchical-fsm": hierarchicalFsmSteps,
  goap: goapSteps,
  "bsp-tree-rendering": bspTreeRenderingSteps,
  "portal-culling": portalCullingSteps,
  "binary-lifting-doubling": binaryLiftingDoublingSteps,
  "centroid-decomposition": centroidDecompositionSteps,
  "small-to-large-merging": smallToLargeMergingSteps,
  "ant-colony-optimization": antColonyOptimizationSteps,
};

// graph-extra-visualizers.ts に分けた可視化を登録する(巨大ファイルを肥大させないため)。
Object.assign(GRAPH_DATASETS, GRAPH_EXTRA_DATASETS);
Object.assign(GRAPH_VISUALIZERS, GRAPH_EXTRA_VISUALIZERS);

// more-graph-*-visualizers.ts(可視化未対応379件のうちグラフ型95件)を登録する。
Object.assign(GRAPH_DATASETS, MORE_GRAPH_1_DATASETS, MORE_GRAPH_2_DATASETS, MORE_GRAPH_3_DATASETS, MORE_GRAPH_4_DATASETS);
Object.assign(GRAPH_DATASETS, ZUKAN4_B05_DATASETS, ZUKAN4_B06_DATASETS);
Object.assign(GRAPH_VISUALIZERS, MORE_GRAPH_1_VISUALIZERS, MORE_GRAPH_2_VISUALIZERS, MORE_GRAPH_3_VISUALIZERS, MORE_GRAPH_4_VISUALIZERS);
Object.assign(GRAPH_VISUALIZERS, ZUKAN4_B05_VISUALIZERS, ZUKAN4_B06_VISUALIZERS);
