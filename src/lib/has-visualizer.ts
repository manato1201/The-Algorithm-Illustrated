import { SORT_VISUALIZERS } from "./sort-visualizers.ts";
import { PATHFINDING_VISUALIZERS } from "./pathfinding-visualizers.ts";
import { DP_VISUALIZERS } from "./dp-visualizers.ts";
import { GRAPH_VISUALIZERS } from "./graph-visualizers.ts";
import { SEARCH_VISUALIZERS } from "./search-visualizers.ts";
import { TREE_VISUALIZERS } from "./tree-visualizers.ts";
import { STRING_VISUALIZERS } from "./string-visualizers.ts";
import { TRIE_VISUALIZERS } from "./trie-visualizer.ts";
import { GEOMETRY_VISUALIZERS } from "./geometry-visualizers.ts";
import { LANE_VISUALIZERS } from "./lane-visualizers.ts";
import { SIGNAL_VISUALIZERS } from "./signal-visualizers.ts";
import { BAR_VISUALIZERS } from "./bar-visualizers.ts";
import { SCENE3D_VISUALIZERS } from "./scene3d-visualizers.ts";
import { PLOT_VISUALIZERS } from "./plot-visualizers.ts";
import { HASH_VISUALIZERS } from "./hash-visualizers.ts";
import { FIELD_VISUALIZERS } from "./field-visualizers.ts";
import { ARRAYTREE_VISUALIZERS } from "./arraytree-visualizers.ts";
import { CARD_IDS } from "./card-ids.ts";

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
    algorithmId in ARRAYTREE_VISUALIZERS ||
    algorithmId in CARD_IDS
  );
}
