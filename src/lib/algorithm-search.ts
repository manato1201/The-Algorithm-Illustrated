import type { AlgorithmMeta } from "@/lib/content/algorithms";
import { matches } from "@/lib/nav/search-core";

/**
 * カタログ・比較画面で共有する自由テキスト検索の判定ロジック。
 * 空白区切りの複数語をAND条件で扱う(例: 「グラフ 最短」で両語を含むものだけに絞る)。
 * 499件超の規模で単語検索の精度を上げるための共通化(カタログ・比較で判定基準がずれないようにする)。
 */
export function matchesSearchQuery(algorithm: AlgorithmMeta, query: string): boolean {
  return matches(algorithm, query);
}
