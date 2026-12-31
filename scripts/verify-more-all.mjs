// 可視化未対応379件(more-*-visualizers.ts)の統合検証。verify-visualizations.mjs から呼ばれる。
// バッチごとの独立照合(verify-more-<batch>.mjs)に加えて、ここでは全体の不変条件を見る:
// 全808件が可視化を持つこと、レジストリ間でidが重複しないこと、描画に必須の
// meta/datasetが欠けていないこと、新規379件が決定的(2回生成して一致)で
// フレーム構造が型ごとの約束を守っていること。

import fs from "node:fs";
import path from "node:path";
import { hasVisualizer } from "../src/lib/has-visualizer.ts";
import { visualKindOf } from "../src/lib/visual-kind.ts";
import { SORT_VISUALIZERS } from "../src/lib/sort-visualizers.ts";
import { PATHFINDING_VISUALIZERS } from "../src/lib/pathfinding-visualizers.ts";
import { DP_VISUALIZERS, DP_TABLE_META } from "../src/lib/dp-visualizers.ts";
import { GRAPH_VISUALIZERS, GRAPH_DATASETS } from "../src/lib/graph-visualizers.ts";
import { SEARCH_VISUALIZERS } from "../src/lib/search-visualizers.ts";
import { BAR_VISUALIZERS } from "../src/lib/bar-visualizers.ts";
import { TREE_VISUALIZERS } from "../src/lib/tree-visualizers.ts";
import { STRING_VISUALIZERS } from "../src/lib/string-visualizers.ts";
import { TRIE_VISUALIZERS } from "../src/lib/trie-visualizer.ts";
import { GEOMETRY_VISUALIZERS, GEOMETRY_DATASETS, GEOMETRY_META } from "../src/lib/geometry-visualizers.ts";
import { LANE_VISUALIZERS } from "../src/lib/lane-visualizers.ts";
import { SIGNAL_VISUALIZERS, SIGNAL_META } from "../src/lib/signal-visualizers.ts";
import { SCENE3D_VISUALIZERS, SCENE3D_META } from "../src/lib/scene3d-visualizers.ts";
import { PLOT_VISUALIZERS, PLOT_META } from "../src/lib/plot-visualizers.ts";
import { HASH_VISUALIZERS, HASH_META } from "../src/lib/hash-visualizers.ts";
import { FIELD_VISUALIZERS, FIELD_META } from "../src/lib/field-visualizers.ts";
import { CARD_IDS } from "../src/lib/card-ids.ts";
import { ARRAYTREE_VISUALIZERS, ARRAYTREE_META } from "../src/lib/arraytree-visualizers.ts";
import { MORE_GRAPH_1_VISUALIZERS } from "../src/lib/more-graph-1-visualizers.ts";
import { MORE_GRAPH_2_VISUALIZERS } from "../src/lib/more-graph-2-visualizers.ts";
import { MORE_GRAPH_3_VISUALIZERS } from "../src/lib/more-graph-3-visualizers.ts";
import { MORE_GRAPH_4_VISUALIZERS } from "../src/lib/more-graph-4-visualizers.ts";
import { MORE_GEOMETRY_1_VISUALIZERS } from "../src/lib/more-geometry-1-visualizers.ts";
import { MORE_GEOMETRY_2_VISUALIZERS } from "../src/lib/more-geometry-2-visualizers.ts";
import { MORE_GEOMETRY_3_VISUALIZERS } from "../src/lib/more-geometry-3-visualizers.ts";
import { MORE_DP_1_VISUALIZERS } from "../src/lib/more-dp-1-visualizers.ts";
import { MORE_DP_2_VISUALIZERS } from "../src/lib/more-dp-2-visualizers.ts";
import { MORE_DP_3_VISUALIZERS } from "../src/lib/more-dp-3-visualizers.ts";
import { MORE_FIELD_1_VISUALIZERS } from "../src/lib/more-field-1-visualizers.ts";
import { MORE_FIELD_2_VISUALIZERS } from "../src/lib/more-field-2-visualizers.ts";
import { MORE_PLOT_1_VISUALIZERS } from "../src/lib/more-plot-1-visualizers.ts";
import { MORE_SIGNAL_1_VISUALIZERS } from "../src/lib/more-signal-1-visualizers.ts";
import { MORE_BAR_1_VISUALIZERS } from "../src/lib/more-bar-1-visualizers.ts";
import {
  MORE_MISC_1_STRING_VISUALIZERS,
  MORE_MISC_1_HASH_VISUALIZERS,
  MORE_MISC_1_TRIE_VISUALIZERS,
} from "../src/lib/more-misc-1-visualizers.ts";

const REGISTRIES = {
  sort: SORT_VISUALIZERS,
  pathfinding: PATHFINDING_VISUALIZERS,
  dp: DP_VISUALIZERS,
  graph: GRAPH_VISUALIZERS,
  search: SEARCH_VISUALIZERS,
  bar: BAR_VISUALIZERS,
  tree: TREE_VISUALIZERS,
  string: STRING_VISUALIZERS,
  trie: TRIE_VISUALIZERS,
  geometry: GEOMETRY_VISUALIZERS,
  lanes: LANE_VISUALIZERS,
  signal: SIGNAL_VISUALIZERS,
  scene3d: SCENE3D_VISUALIZERS,
  plot: PLOT_VISUALIZERS,
  hash: HASH_VISUALIZERS,
  field: FIELD_VISUALIZERS,
  arraytree: ARRAYTREE_VISUALIZERS,
  card: CARD_IDS,
};

const MORE_REGISTRIES = [
  MORE_GRAPH_1_VISUALIZERS, MORE_GRAPH_2_VISUALIZERS, MORE_GRAPH_3_VISUALIZERS, MORE_GRAPH_4_VISUALIZERS,
  MORE_GEOMETRY_1_VISUALIZERS, MORE_GEOMETRY_2_VISUALIZERS, MORE_GEOMETRY_3_VISUALIZERS,
  MORE_DP_1_VISUALIZERS, MORE_DP_2_VISUALIZERS, MORE_DP_3_VISUALIZERS,
  MORE_FIELD_1_VISUALIZERS, MORE_FIELD_2_VISUALIZERS,
  MORE_PLOT_1_VISUALIZERS, MORE_SIGNAL_1_VISUALIZERS, MORE_BAR_1_VISUALIZERS,
  MORE_MISC_1_STRING_VISUALIZERS, MORE_MISC_1_HASH_VISUALIZERS, MORE_MISC_1_TRIE_VISUALIZERS,
];

export function runMoreCoverageChecks({ check, section }) {
  section("未対応379件の統合: 全件対応・重複なし・必須meta/dataset・決定性");

  const contentDir = path.join(process.cwd(), "content", "algorithms");
  const articleIds = fs
    .readdirSync(contentDir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.slice(0, -".md".length))
    .sort();

  check(
    `全${articleIds.length}件の記事が可視化を持ち、種類が決まる`,
    articleIds.every((id) => hasVisualizer(id) && visualKindOf(id) !== null),
    articleIds.filter((id) => !hasVisualizer(id)).slice(0, 8).join(", "),
  );

  const seen = new Map();
  const duplicates = [];
  for (const [kind, registry] of Object.entries(REGISTRIES)) {
    for (const id of Object.keys(registry)) {
      if (seen.has(id)) duplicates.push(`${id}(${seen.get(id)}/${kind})`);
      seen.set(id, kind);
    }
  }
  check("レジストリ間でidが重複しない", duplicates.length === 0, duplicates.slice(0, 8).join(", "));
  check(
    "レジストリのキー集合が記事の集合とちょうど一致する",
    seen.size === articleIds.length && articleIds.every((id) => seen.has(id)),
    `registry=${seen.size} articles=${articleIds.length}`,
  );

  // 描画に必須のmeta/dataset(無いとコンポーネントがnullを返す種類)
  const required = [
    ["dp", DP_TABLE_META, "DP_TABLE_META"],
    ["graph", GRAPH_DATASETS, "GRAPH_DATASETS"],
    ["geometry", GEOMETRY_DATASETS, "GEOMETRY_DATASETS"],
    ["plot", PLOT_META, "PLOT_META"],
    ["field", FIELD_META, "FIELD_META"],
    ["hash", HASH_META, "HASH_META"],
    ["scene3d", SCENE3D_META, "SCENE3D_META"],
    ["arraytree", ARRAYTREE_META, "ARRAYTREE_META"],
    ["signal", SIGNAL_META, "SIGNAL_META"],
  ];
  for (const [kind, table, label] of required) {
    const ids = Object.keys(REGISTRIES[kind]);
    const missing = ids.filter((id) => !(id in table));
    check(`${kind}: 全${ids.length}件に${label}がある`, missing.length === 0, missing.slice(0, 8).join(", "));
  }
  // GEOMETRY_META は任意(無い図は従来の描き方)。新規79件は全件 chips を持つ約束で作ったので、そこだけ見る。
  const geometryMetaMissing = [
    ...Object.keys(MORE_GEOMETRY_1_VISUALIZERS),
    ...Object.keys(MORE_GEOMETRY_2_VISUALIZERS),
    ...Object.keys(MORE_GEOMETRY_3_VISUALIZERS),
  ].filter((id) => !(id in GEOMETRY_META));
  check(
    "geometry: 追加79件の全件にGEOMETRY_META(chips)がある",
    geometryMetaMissing.length === 0,
    geometryMetaMissing.slice(0, 8).join(", "),
  );

  // 新規379件: 決定性とフレーム構造
  const moreIds = MORE_REGISTRIES.flatMap((registry) => Object.keys(registry));
  check("新規レジストリの合計が379件", moreIds.length === 379, `got=${moreIds.length}`);
  check("新規379件に重複がない", new Set(moreIds).size === moreIds.length);

  const generate = (id) => {
    const kind = visualKindOf(id);
    const registry = kind === "search" && id in BAR_VISUALIZERS ? BAR_VISUALIZERS : REGISTRIES[kind];
    return registry[id]();
  };

  let deterministic = true;
  let wellFormed = true;
  let frameRange = true;
  const bad = [];
  for (const id of moreIds) {
    const first = generate(id);
    const second = generate(id);
    if (JSON.stringify(first) !== JSON.stringify(second)) {
      deterministic = false;
      bad.push(`${id}:非決定的`);
    }
    if (
      !Array.isArray(first) ||
      first.length === 0 ||
      !first.every((f) => typeof f.description === "string" && f.description.length > 0)
    ) {
      wellFormed = false;
      bad.push(`${id}:description`);
    }
    if (first.length < 5 || first.length > 200) {
      frameRange = false;
      bad.push(`${id}:frames=${first.length}`);
    }
  }
  check("新規379件: 2回生成して完全に一致する(固定シード・決定性)", deterministic, bad.slice(0, 8).join(", "));
  check("新規379件: 全フレームに空でないdescriptionがある", wellFormed, bad.slice(0, 8).join(", "));
  check("新規379件: フレーム数が5〜200に収まる", frameRange, bad.slice(0, 8).join(", "));

  // 型ごとの構造の約束(新規分)
  const dpIds = [...Object.keys(MORE_DP_1_VISUALIZERS), ...Object.keys(MORE_DP_2_VISUALIZERS), ...Object.keys(MORE_DP_3_VISUALIZERS)];
  check(
    "新規dp78件: 表の形がmetaの行・列ヘッダーと全フレームで一致する",
    dpIds.every((id) => {
      const meta = DP_TABLE_META[id];
      return DP_VISUALIZERS[id]().every(
        (f) =>
          f.table.length === meta.rowHeaders.length &&
          f.table.every((row) => row.length === meta.colHeaders.length),
      );
    }),
  );

  const graphIds = [
    ...Object.keys(MORE_GRAPH_1_VISUALIZERS), ...Object.keys(MORE_GRAPH_2_VISUALIZERS),
    ...Object.keys(MORE_GRAPH_3_VISUALIZERS), ...Object.keys(MORE_GRAPH_4_VISUALIZERS),
  ];
  check(
    "新規graph95件: 状態のキーがdatasetの頂点・辺の範囲内にある",
    graphIds.every((id) => {
      const dataset = GRAPH_DATASETS[id];
      const nodeIds = new Set(dataset.nodes.map((n) => n.id));
      const edgeIds = new Set(dataset.edges.map((e) => e.id));
      return GRAPH_VISUALIZERS[id]().every(
        (f) =>
          Object.keys(f.nodeStates).every((k) => nodeIds.has(k)) &&
          Object.keys(f.edgeStates).every((k) => edgeIds.has(k)),
      );
    }),
  );

  const geometryIds = [
    ...Object.keys(MORE_GEOMETRY_1_VISUALIZERS), ...Object.keys(MORE_GEOMETRY_2_VISUALIZERS),
    ...Object.keys(MORE_GEOMETRY_3_VISUALIZERS),
  ];
  check(
    "新規geometry79件: 線分の端点がdatasetの点として実在する",
    geometryIds.every((id) => {
      const pointIds = new Set(GEOMETRY_DATASETS[id].points.map((p) => p.id));
      return GEOMETRY_VISUALIZERS[id]().every((f) =>
        f.segments.every((s) => pointIds.has(s.from) && pointIds.has(s.to)),
      );
    }),
  );

  const fieldIds = [...Object.keys(MORE_FIELD_1_VISUALIZERS), ...Object.keys(MORE_FIELD_2_VISUALIZERS)];
  check(
    "新規field43件: 格子の形が全フレームで一定で、値がmetaの範囲内かnull",
    fieldIds.every((id) => {
      const meta = FIELD_META[id];
      const frames = FIELD_VISUALIZERS[id]();
      const rows = frames[0].values.length;
      const cols = frames[0].values[0].length;
      return frames.every(
        (f) =>
          f.values.length === rows &&
          f.values.every(
            (row) =>
              row.length === cols &&
              row.every((v) => v === null || (Number.isFinite(v) && v >= meta.range.min - 1e-9 && v <= meta.range.max + 1e-9)),
          ),
      );
    }),
  );
}
