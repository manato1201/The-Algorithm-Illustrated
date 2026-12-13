import type { SearchFrame } from "./search-visualizers.ts";
import { CONTEST_VISUALIZERS } from "./contest-visualizers.ts";
import { STRUCTURE_VISUALIZERS } from "./structure-visualizers.ts";
import { ESTIMATE_VISUALIZERS } from "./estimate-visualizers.ts";
import { MORE_BAR_1_VISUALIZERS } from "./more-bar-1-visualizers.ts";
import { ZUKAN4_B01_VISUALIZERS } from "./zukan4-b01-visualizers.ts";
import { ZUKAN4_B02_VISUALIZERS } from "./zukan4-b02-visualizers.ts";

/**
 * 「配列の棒グラフ+状態色」で描く可視化のうち、探索系(SEARCH_VISUALIZERS)・DPテーブル型(DP_VISUALIZERS)以外のグループ。
 * 描画は SearchVisualizer を共用し、フレーム生成は search kind と同じWorker経路を通る。
 * 棒グラフで足りるジャンルの可視化を足すときは、ここに登録するだけで
 * hasVisualizer・Worker・ディスパッチャ・集計スクリプトが自動で対応する。
 * ※ 相対importに拡張子(.ts)を付けているのは、Node の型除去実行(scripts/*.mjs)からも直接読めるようにするため。
 */
export const BAR_GROUPS = {
  contest: CONTEST_VISUALIZERS,
  structure: STRUCTURE_VISUALIZERS,
  estimate: ESTIMATE_VISUALIZERS,
  // more-bar-1-visualizers.ts(可視化未対応379件のうち棒グラフ型21件)
  more: MORE_BAR_1_VISUALIZERS,
  // zukan4-b01/b02-visualizers.ts(新規240件のうち棒グラフ型40件)。凡例はmoreと共通の語彙
  zukan4: { ...ZUKAN4_B01_VISUALIZERS, ...ZUKAN4_B02_VISUALIZERS },
} as const;

export type BarGroup = keyof typeof BAR_GROUPS;

export const BAR_VISUALIZERS: Record<string, () => SearchFrame[]> = {
  ...CONTEST_VISUALIZERS,
  ...STRUCTURE_VISUALIZERS,
  ...ESTIMATE_VISUALIZERS,
  ...MORE_BAR_1_VISUALIZERS,
  ...ZUKAN4_B01_VISUALIZERS,
  ...ZUKAN4_B02_VISUALIZERS,
};

/** このidが属する棒グラフ可視化のグループ(凡例の出し分けに使う)。無ければ null。 */
export function barGroupOf(algorithmId: string): BarGroup | null {
  for (const [group, registry] of Object.entries(BAR_GROUPS)) {
    if (algorithmId in registry) return group as BarGroup;
  }
  return null;
}
