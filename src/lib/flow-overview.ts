import type { VisualKind } from "./visual-kind.ts";

/**
 * 全体図(IMPROVEMENT_DESIGN_2026-10 第6弾): 「入力 → 工程 → 出力」を操作の横に出しっぱなしにする。
 * 工程は再生中の状態種別(比較・入れ替え・基準・確定)から決まり、今の工程が光る。
 * ここでは入力と出力の文言を持つ。種類ごとの共通の説明を基本とし、代表的なアルゴリズムだけは個別に書く
 * (個別の入出力を全件には書いていない。書いていないものは種類の説明になる)。
 */
export type FlowIO = { input: string; output: string };

export const FLOW_BY_KIND: Record<VisualKind, FlowIO> = {
  sort: { input: "整列前の配列", output: "昇順に整列した配列" },
  search: { input: "対象の配列(固定の入力)", output: "見つかった位置・最終状態の配列" },
  pathfinding: { input: "格子・始点・終点・壁", output: "始点から終点への経路" },
  graph: { input: "ノードと辺のグラフ", output: "確定した辺・ノード(経路・木・流れなど、問題ごとの結果)" },
  dp: { input: "問題の入力(文字列・品物など)", output: "表が埋まった結果と、最後に求まる答え" },
  tree: { input: "挿入・削除などの操作の列", output: "操作後の木" },
  string: { input: "文章とパターン", output: "一致した位置" },
  trie: { input: "登録する語と検索する語", output: "見つかった語" },
  geometry: { input: "点・線分の集合", output: "凸包・交点など、問題ごとの図形" },
  lanes: { input: "同じ行列 A と B", output: "3方式の結果(どれも同じ A×B)と、かかったステップ数" },
  signal: { input: "入力の波形(固定の信号)", output: "処理後の波形・係数・スペクトル" },
  scene3d: { input: "3次元の入力(曲面・点群・回転・視錐台など。固定)", output: "3次元で確定した結果(到達点・軸・分割面など)" },
  plot: { input: "関数(曲線)と、開始点・区間などの条件(固定)", output: "根・最適点・積分の近似など、グラフの上で確定した値" },
  hash: { input: "入れるキーと問い合わせるキー(固定)", output: "キーが収まった表・ビット列と、問い合わせの判定" },
  field: { input: "格子の大きさと条件(勾配・線の端点など。固定)", output: "値が埋まったマス・選ばれたマス" },
  card: { input: "チップに書いた値(固定)", output: "最後のコマの結果(記事の実装例と同じ答え)" },
  arraytree: { input: "配列と、追加・更新・問い合わせの操作の列(固定)", output: "操作後の配列(暗黙の木)と、問い合わせの答え" },
};

/** 代表的なアルゴリズムの個別の入出力。 */
export const FLOW_OVERRIDES: Record<string, FlowIO> = {
  "binary-search": { input: "整列済みの配列と、探す値", output: "値の位置(見つからなければ「なし」)" },
  dijkstra: { input: "重み付きの格子と、始点・終点", output: "始点から終点までの最短経路" },
  "a-star": { input: "格子・始点・終点と、ゴールまでの見積もり", output: "始点から終点までの最短経路" },
  bfs: { input: "格子・始点・終点", output: "辺の数が最少の経路" },
  kruskal: { input: "重み付きの無向グラフ", output: "全ノードをつなぐ最小の木(最小全域木)" },
  "knapsack-dp": { input: "品物(重さ・価値)と容量", output: "容量内で価値が最大になる合計" },
  "edit-distance": { input: "2つの文字列", output: "一方を他方に変える最小の編集回数" },
  kmp: { input: "文章と、探すパターン", output: "パターンが現れる開始位置(すべて)" },
  "gradient-descent": { input: "損失の曲面と、開始点・学習率", output: "最小点の近くに到達したパラメータ(ジグザグの経路つき)" },
  "momentum-sgd": {"input":"損失の曲面と、開始点","output":"最小点の近くに到達したパラメータ"},
  "rmsprop": {"input":"損失の曲面と、開始点","output":"最小点の近くに到達したパラメータ"},
  "adagrad-optimizer": {"input":"損失の曲面と、開始点","output":"最小点の近くに到達したパラメータ"},
  "adam-optimizer": {"input":"損失の曲面と、開始点","output":"最小点の近くに到達したパラメータ"},
  "skeletal-animation-slerp-blending": { input: "2つの向き(クォータニオン)と、補間の割合 t", output: "途中の向き(球面上の点)" },
  "curl-noise": { input: "粒子の初期位置と、発散のない流れ", output: "流れに沿った粒子の軌跡" },
  "cascaded-shadow-maps": { input: "カメラの視錐台(near・far・カスケード数)", output: "奥行きの分割面" },
  pca: { input: "3次元の点群", output: "主成分の軸と、2次元に射影した点" },
  "count-min-sketch": { input: "流れてくる要素の列と、問い合わせる要素", output: "要素ごとの推定の回数(真の回数以上)" },
  hyperloglog: { input: "流れてくる要素の列(重複を含む)", output: "相異なる要素の数の推定値" },
  simhash: { input: "重み付きの語に分けた文書 3 つ", output: "文書ごとの 16 ビットの指紋と、指紋どうしのハミング距離" },
  "worley-noise": { input: "セルごとの特徴点(固定シードで置く)", output: "各マスの最近点までの距離(細胞のような模様)" },
  "z-buffer": { input: "画面のマスと、深度の違う図形 3 つ(描く順)", output: "マスごとの最終の深度と、手前に残った面" },
  knn: { input: "クラス付きの点(学習データ)と、クラス不明の問い合わせ点・k", output: "近い k 点の多数決で決めた、問い合わせ点のクラス" },
  "monte-carlo-integration": { input: "単位正方形・四分円と、固定シードの乱数の点", output: "円の内側の割合から求めた π の推定値と、真の値との差" },
  "isolation-forest": { input: "2次元の点(外れ値を1つ含む)と、ランダムな軸平行の分割", output: "点ごとの孤立するまでの分割の数(経路長)と異常スコア" },
  "sieve-of-eratosthenes": { input: "整数 2〜50 の表", output: "消されずに残った素数の一覧" },
  "segmented-sieve": { input: "区間 [51, 100] と、√100 以下の素数", output: "区間の中の素数の一覧" },
  "sos-dp": { input: "3ビットのマスクごとの値 a[S]", output: "各マスク S の部分集合の合計 f[S]" },
  manacher: { input: "区切り # を入れた文字列", output: "各位置を中心とする回文の半径 P[i]と、最長の回文" },
  "alias-method": { input: "離散分布の確率 p", output: "確率の表と別名の表(2回の乱数で O(1) に抽選できる)" },
  "reservoir-sampling": { input: "長さの分からない要素の流れと、残す個数 k", output: "k 個の枠に残った、等確率の標本" },
  "gauss-seidel-method": { input: "連立方程式 A·x = b と、初期値", output: "反復で収束した解と、周ごとの残差" },
  "stride-scheduling": { input: "プロセスごとのチケット数", output: "時間枠ごとの割り当ての順と、実行回数(チケット比)" },
  "inversion-count-bit": { input: "整数の並び(値の大きさは任意)", output: "転倒数(前にある自分より大きい要素の組の数)" },
};

export function flowOverviewFor(algorithmId: string, kind: VisualKind): FlowIO {
  return FLOW_OVERRIDES[algorithmId] ?? FLOW_BY_KIND[kind];
}
