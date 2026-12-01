import { SORT_VISUALIZERS } from "./sort-visualizers";
import { PATHFINDING_VISUALIZERS } from "./pathfinding-visualizers";
import { DP_VISUALIZERS } from "./dp-visualizers";
import { GRAPH_VISUALIZERS } from "./graph-visualizers";
import { SEARCH_VISUALIZERS } from "./search-visualizers";
import { TREE_VISUALIZERS } from "./tree-visualizers";
import { STRING_VISUALIZERS } from "./string-visualizers";
import { TRIE_VISUALIZERS } from "./trie-visualizer";
import { GEOMETRY_VISUALIZERS } from "./geometry-visualizers";
import { LANE_VISUALIZERS } from "./lane-visualizers";
import { SIGNAL_VISUALIZERS } from "./signal-visualizers";
import { BAR_VISUALIZERS } from "./bar-visualizers";
import { SCENE3D_VISUALIZERS } from "./scene3d-visualizers";
import { PLOT_VISUALIZERS } from "./plot-visualizers";
import { HASH_VISUALIZERS } from "./hash-visualizers";
import { FIELD_VISUALIZERS } from "./field-visualizers";
import { ARRAYTREE_VISUALIZERS } from "./arraytree-visualizers";

/**
 * このidに対応する可視化があるかどうか。React componentへの依存を一切持たないため、
 * ビルド時(getAllAlgorithmsMeta)・詳細ページ・比較画面のいずれからでも安全にimportできる。
 * AlgorithmVisualizer.tsxはこの関数を re-export するだけにし、実体はここに一本化する。
 */
export function hasVisualizer(algorithmId: string): boolean {
  return (
    algorithmId in SORT_VISUALIZERS ||
    algorithmId in PATHFINDING_VISUALIZERS ||
    algorithmId in DP_VISUALIZERS ||
    algorithmId in GRAPH_VISUALIZERS ||
    algorithmId in SEARCH_VISUALIZERS ||
    algorithmId in TREE_VISUALIZERS ||
    algorithmId in STRING_VISUALIZERS ||
    algorithmId in TRIE_VISUALIZERS ||
    algorithmId in GEOMETRY_VISUALIZERS ||
    algorithmId in LANE_VISUALIZERS ||
    algorithmId in SIGNAL_VISUALIZERS ||
    algorithmId in BAR_VISUALIZERS ||
    algorithmId in SCENE3D_VISUALIZERS ||
    algorithmId in PLOT_VISUALIZERS ||
    algorithmId in HASH_VISUALIZERS ||
    algorithmId in FIELD_VISUALIZERS ||
    algorithmId in ARRAYTREE_VISUALIZERS
  );
}
