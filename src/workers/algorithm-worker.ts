import { SORT_VISUALIZERS } from "../lib/sort-visualizers";
import { PATHFINDING_VISUALIZERS } from "../lib/pathfinding-visualizers";
import { DP_VISUALIZERS } from "../lib/dp-visualizers";
import { GRAPH_VISUALIZERS } from "../lib/graph-visualizers";
import { SEARCH_VISUALIZERS } from "../lib/search-visualizers";
import { TREE_VISUALIZERS } from "../lib/tree-visualizers";
import { STRING_VISUALIZERS } from "../lib/string-visualizers";
import { TRIE_VISUALIZERS } from "../lib/trie-visualizer";
import { GEOMETRY_VISUALIZERS } from "../lib/geometry-visualizers";
import { LANE_VISUALIZERS } from "../lib/lane-visualizers";
import { SIGNAL_VISUALIZERS } from "../lib/signal-visualizers";
import { BAR_VISUALIZERS } from "../lib/bar-visualizers";
import { SCENE3D_VISUALIZERS } from "../lib/scene3d-visualizers";
import { PLOT_VISUALIZERS } from "../lib/plot-visualizers";
import { HASH_VISUALIZERS } from "../lib/hash-visualizers";
import { FIELD_VISUALIZERS } from "../lib/field-visualizers";
import { ARRAYTREE_VISUALIZERS } from "../lib/arraytree-visualizers";

export type WorkerRequest =
  | { kind: "sort"; algorithmId: string; input: number[] }
  | { kind: "pathfinding"; algorithmId: string }
  | { kind: "dp"; algorithmId: string }
  | { kind: "graph"; algorithmId: string }
  | { kind: "search"; algorithmId: string }
  | { kind: "tree"; algorithmId: string }
  | { kind: "string"; algorithmId: string }
  | { kind: "trie"; algorithmId: string }
  | { kind: "geometry"; algorithmId: string }
  | { kind: "lanes"; algorithmId: string; size?: number }
  | { kind: "signal"; algorithmId: string }
  | { kind: "scene3d"; algorithmId: string }
  | { kind: "plot"; algorithmId: string }
  | { kind: "hash"; algorithmId: string }
  | { kind: "field"; algorithmId: string }
  | { kind: "arraytree"; algorithmId: string };

export type WorkerResponse = {
  /** どのrequestに対する結果かをpostMessageの往復越しに相関させるためエコーバックする。 */
  request: WorkerRequest;
  frames: unknown[];
};

/**
 * アルゴリズムのステップ列(フレーム)生成をメインスレッド外で行うWeb Worker。
 * 状態分離型アーキテクチャの「Web Workers上でアルゴリズムを実行する」という設計方針を、
 * 可視化フレームの事前一括生成という現状の簡易実装の範囲内で反映したもの。
 * 本来のdiffベースの状態記録・IndexedDBキャッシュはまだ実装していない(docs/progress.md参照)。
 */
const ctx = self as unknown as {
  onmessage: ((event: MessageEvent<WorkerRequest>) => void) | null;
  postMessage: (data: WorkerResponse) => void;
};

ctx.onmessage = (event) => {
  const request = event.data;
  let frames: unknown[] = [];

  if (request.kind === "sort") {
    const generate = SORT_VISUALIZERS[request.algorithmId];
    frames = generate ? generate(request.input) : [];
  } else if (request.kind === "pathfinding") {
    const generate = PATHFINDING_VISUALIZERS[request.algorithmId];
    frames = generate ? generate() : [];
  } else if (request.kind === "dp") {
    const generate = DP_VISUALIZERS[request.algorithmId];
    frames = generate ? generate() : [];
  } else if (request.kind === "graph") {
    const generate = GRAPH_VISUALIZERS[request.algorithmId];
    frames = generate ? generate() : [];
  } else if (request.kind === "search") {
    // 情報検索(SimHash)・手続き型生成の棒グラフ可視化も、配列+状態色のフレーム(SearchFrame)なので search kind で描画する
    const generate = SEARCH_VISUALIZERS[request.algorithmId] ?? BAR_VISUALIZERS[request.algorithmId];
    frames = generate ? generate() : [];
  } else if (request.kind === "tree") {
    const generate = TREE_VISUALIZERS[request.algorithmId];
    frames = generate ? generate() : [];
  } else if (request.kind === "string") {
    const generate = STRING_VISUALIZERS[request.algorithmId];
    frames = generate ? generate() : [];
  } else if (request.kind === "trie") {
    const generate = TRIE_VISUALIZERS[request.algorithmId];
    frames = generate ? generate() : [];
  } else if (request.kind === "geometry") {
    const generate = GEOMETRY_VISUALIZERS[request.algorithmId];
    frames = generate ? generate() : [];
  } else if (request.kind === "lanes") {
    const generate = LANE_VISUALIZERS[request.algorithmId];
    frames = generate ? generate(request.size) : [];
  } else if (request.kind === "signal") {
    const generate = SIGNAL_VISUALIZERS[request.algorithmId];
    frames = generate ? generate() : [];
  } else if (request.kind === "scene3d") {
    const generate = SCENE3D_VISUALIZERS[request.algorithmId];
    frames = generate ? generate() : [];
  } else if (request.kind === "plot") {
    const generate = PLOT_VISUALIZERS[request.algorithmId];
    frames = generate ? generate() : [];
  } else if (request.kind === "hash") {
    const generate = HASH_VISUALIZERS[request.algorithmId];
    frames = generate ? generate() : [];
  } else if (request.kind === "field") {
    const generate = FIELD_VISUALIZERS[request.algorithmId];
    frames = generate ? generate() : [];
  } else if (request.kind === "arraytree") {
    const generate = ARRAYTREE_VISUALIZERS[request.algorithmId];
    frames = generate ? generate() : [];
  }

  ctx.postMessage({ request, frames });
};
