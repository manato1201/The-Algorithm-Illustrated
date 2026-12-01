import { notFound } from "next/navigation";
import Link from "next/link";
import { Leader } from "@/components/ascii/Ascii";
import { StickyFit } from "@/components/hud/StickyFit";
import styles from "./page.module.css";
import { MarkdownBody } from "./MarkdownBody";
import { MethodsTabs } from "./MethodsTabs";
import { FavoriteButton } from "./FavoriteButton";
import { ViewTracker } from "./ViewTracker";
import { ReadingProgress } from "./ReadingProgress";
import { ScrollScrubToggle } from "./ScrollScrubToggle";
import { ScrubBridgeProvider } from "@/components/visualizer/ScrubBridge";
import { VisualizerBoundary } from "@/components/visualizer/VisualizerBoundary";
import { AlgorithmPager } from "@/components/hud/AlgorithmPager";
import { StickyTitleBar } from "@/components/hud/StickyTitleBar";
import { getAdjacentAlgorithms, getAlgorithmPosition } from "@/lib/adjacent-algorithms";
import {
  AlgorithmVisualizer,
  hasVisualizer,
} from "@/components/visualizer/AlgorithmVisualizer";
import {
  getAllAlgorithmIds,
  getAlgorithmDetail,
  getRelatedAlgorithms,
  getAllAlgorithmsMeta,
  getDependencyMap,
} from "@/lib/content/algorithms";
import { PROVENANCE_LABELS, visualizationProvenance } from "@/lib/provenance";
import { visualKindOf } from "@/lib/visual-kind";
import { complexityChips } from "@/lib/complexity-chips";

type AlgorithmDetailPageProps = {
  params: Promise<{ id: string }>;
};

export function generateStaticParams() {
  return getAllAlgorithmIds().map((id) => ({ id }));
}

/**
 * 詳細画面(DETAIL_LAYOUT_UNIFY_DESIGN_2026-11-27 の段階 A)。
 * 左(狭い画面では上)= 可視化(左ペインは sticky)。右(下)= ITEM・SPEC・NOTES・ABOUT・METHODS・RELATED のパネル。
 * パネルには今あるデータだけを流し込み、データの無い欄(TIPS など)は出さない。
 * パネルの番号(`--i`)は、出てくるときの時間差に使う(動きは transform と opacity だけ。動きを減らす設定では即時)。
 */
export default async function AlgorithmDetailPage({
  params,
}: AlgorithmDetailPageProps) {
  const { id } = await params;
  const algorithm = getAlgorithmDetail(id);

  if (!algorithm) {
    notFound();
  }

  const { sections } = algorithm;
  const visual = hasVisualizer(id);
  const kind = visualKindOf(id);
  const provenance = kind ? visualizationProvenance(id, kind) : null;
  const chips = complexityChips(algorithm.complexity);

  const relatedAlgorithms = getRelatedAlgorithms(id);
  // 依存の地図: 記事本文のリンクから読み取ったつながり(この記事が参照している / この記事を参照している)
  const links = getDependencyMap().get(id) ?? { refs: [], refBy: [] };
  const allMeta = getAllAlgorithmsMeta();
  const nameById = new Map(allMeta.map((meta) => [meta.id, meta.name]));
  // 前へ/次へ: クライアントへ渡すのは id と名前だけ
  const adjacent = getAdjacentAlgorithms(id, allMeta);
  const position = getAlgorithmPosition(id, allMeta);
  const prevItem = adjacent.prev ? { id: adjacent.prev.id, name: adjacent.prev.name } : null;
  const nextItem = adjacent.next ? { id: adjacent.next.id, name: adjacent.next.name } : null;
  const linkGroups = [
    { title: "この記事が参照しているアルゴリズム", ids: links.refs },
    { title: "この記事を参照しているアルゴリズム", ids: links.refBy },
  ].filter((group) => group.ids.length > 0);
  const categoryHref = `/?category=${encodeURIComponent(algorithm.category)}`;

  const hasNotes = visual || sections.cautions.length > 0;
  const hasRelated = relatedAlgorithms.length > 0 || linkGroups.length > 0;
  // パネルの出てくる順番(無いパネルは数えない)
  let order = 0;
  const nextOrder = () => ({ "--i": order++ }) as React.CSSProperties;

  return (
    <div className={styles.page}>
      <ViewTracker id={id} />
      <ReadingProgress />
      <nav className={styles.breadcrumb} aria-label="パンくず">
        <ol className={styles.breadcrumbList}>
          <li>
            <Link href="/" className={styles.breadcrumbLink}>
              カタログ
            </Link>
          </li>
          <li aria-hidden="true" className={styles.breadcrumbSeparator}>
            /
          </li>
          <li>
            <Link href={categoryHref} className={styles.breadcrumbLink}>
              {algorithm.category}
            </Link>
          </li>
          <li aria-hidden="true" className={styles.breadcrumbSeparator}>
            /
          </li>
          <li aria-current="page" className={styles.breadcrumbCurrent}>
            {algorithm.name}
          </li>
        </ol>
      </nav>

      <StickyTitleBar
        id={id}
        name={algorithm.name}
        prev={prevItem}
        next={nextItem}
        targetId="algorithm-title"
      />

      <ScrubBridgeProvider>
        <div className={styles.layout}>
          {/* ---- ITEM: 分類・題名・ひと言の説明+前後の項目・お気に入り・一覧へ ---- */}
          <section
            className={`${styles.panel} ${styles.itemPanel}`}
            style={nextOrder()}
            aria-labelledby="algorithm-title"
          >
            <p className={styles.panelLabel} aria-hidden="true">
              ITEM 項目
            </p>
            <div className={styles.itemNav}>
              <AlgorithmPager prev={prevItem} next={nextItem} variant="compact" keyboard />
              {position.index > 0 ? (
                <span className={styles.itemPos} aria-label={`全${position.total}件中${position.index}件目`}>
                  {position.index} / {position.total}
                </span>
              ) : null}
              <span className={styles.itemNavGrow} />
              <FavoriteButton id={id} />
              <Link href={categoryHref} className={styles.itemBack}>
                <span aria-hidden="true">{"^ "}</span>一覧へ
              </Link>
            </div>
            <p className={styles.category}>
              {algorithm.category} ・ {algorithm.subcategory}
            </p>
            <h1 id="algorithm-title" className={styles.title}>
              {algorithm.name}
            </h1>
            {algorithm.summary ? <p className={styles.summary}>{algorithm.summary}</p> : null}
          </section>

          {/* ---- 主役: 可視化(左ペインは sticky。祖先に overflow: hidden/auto を付けない) ---- */}
          <StickyFit as="section" className={styles.visualPane} aria-labelledby="visual-heading">
            <h2 id="visual-heading" className={styles.sectionLabel}>
              VISUALIZE 実行の可視化
            </h2>
            {visual ? (
              <VisualizerBoundary>
                <AlgorithmVisualizer algorithmId={id} />
              </VisualizerBoundary>
            ) : (
              <div className={styles.placeholder}>
                <Leader className={styles.placeholderStatus} label="VISUALIZER">
                  <span className={styles.placeholderBadge}>準備中</span>
                </Leader>
                このアルゴリズムの可視化はまだ準備中です。
                <br />
                <Link href="/" className={styles.placeholderLink}>
                  カタログの「可視化対応のみ」フィルタ
                </Link>
                で対応済みのアルゴリズムを確認できます。
              </div>
            )}
          </StickyFit>

          <div className={styles.infoColumn}>
            {/* ---- SPEC: 仕様の表+数値チップ ---- */}
            <section className={styles.panel} style={nextOrder()} aria-labelledby="spec-heading">
              <h2 id="spec-heading" className={styles.panelLabel}>
                SPEC 仕様
              </h2>
              <dl className={styles.specList}>
                <div className={styles.specRow}>
                  <dt>分類</dt>
                  <dd>
                    {algorithm.category} / {algorithm.subcategory}
                  </dd>
                </div>
                <div className={styles.specRow}>
                  <dt>計算量</dt>
                  <dd>{algorithm.complexity}</dd>
                </div>
                <div className={styles.specRow}>
                  <dt>可視化</dt>
                  <dd>{visual ? "あり" : "なし(準備中)"}</dd>
                </div>
                <div className={styles.specRow}>
                  <dt>出所</dt>
                  <dd>
                    <span className={styles.specSource}>
                      解説 <span aria-hidden="true">{PROVENANCE_LABELS.read.glyph}</span>{" "}
                      {PROVENANCE_LABELS.read.ja}
                    </span>
                    {provenance ? (
                      <span className={styles.specSource}>
                        図{" "}
                        {provenance.kinds.map((k, index) => (
                          <span key={k} title={provenance.notes[index]}>
                            {index > 0 ? " · " : null}
                            <span aria-hidden="true">{PROVENANCE_LABELS[k].glyph}</span>{" "}
                            {PROVENANCE_LABELS[k].ja}
                          </span>
                        ))}
                      </span>
                    ) : null}
                  </dd>
                </div>
                {sections.methods ? (
                  <div className={styles.specRow}>
                    <dt>実装例</dt>
                    <dd>{sections.methods.blocks.map((block) => block.label).join(" · ")}</dd>
                  </div>
                ) : null}
              </dl>
              {chips.length > 0 ? (
                <ul className={styles.chips} aria-label="計算量の式">
                  {chips.map((chip) => (
                    <li key={chip}>{chip}</li>
                  ))}
                </ul>
              ) : null}
            </section>

            {/* ---- NOTES: 見るポイント(可視化がある記事の定型)/使うときの注意・よくある誤解(書いてある記事だけ) ---- */}
            {hasNotes ? (
              <section className={styles.panel} style={nextOrder()} aria-labelledby="notes-heading">
                <h2 id="notes-heading" className={styles.panelLabel}>
                  NOTES 見る所と注意
                </h2>
                <div className={styles.noteCards}>
                  {visual ? (
                    <section className={styles.noteCard}>
                      <h3 className={styles.standardNotesTitle}>見るポイント</h3>
                      <p>
                        可視化の下のタイムラインの色と目盛りの高さで、そのステップで何が起きたか(入れ替え・比較中・基準・確定)が読み取れます。累計の数は、巻き戻すと同じ時点の値に戻ります。
                      </p>
                    </section>
                  ) : null}
                  {sections.cautions.map((caution) => (
                    <section key={caution.title} className={`${styles.noteCard} ${styles.noteCaution}`}>
                      <h3 className={styles.standardNotesTitle}>{caution.title}</h3>
                      <MarkdownBody html={caution.html} className={styles.noteBody} marker={false} />
                    </section>
                  ))}
                </div>
              </section>
            ) : null}

            {/* ---- ABOUT: 記事の本文(概要・仕組み・特性・トレードオフ) ---- */}
            <section className={styles.panel} style={nextOrder()} aria-labelledby="explain-heading">
              <h2 id="explain-heading" className={styles.panelLabel}>
                ABOUT 解説
              </h2>
              {visual ? <ScrollScrubToggle /> : null}
              <MarkdownBody html={sections.aboutHtml} className={styles.markdownBody} />
              <aside className={styles.motionNote} aria-label="動きを減らす場合">
                <h3 className={styles.standardNotesTitle}>動きを減らす場合</h3>
                <p>
                  OSの「視差効果を減らす」設定では、数字のめくれ・ボタンの波紋・完了の掃引・残像は出ません。再生は押したときだけ進み、←→ または , . で1ステップずつ確認できます。
                </p>
              </aside>
            </section>

            {/* ---- METHODS: 記事の「実装例」のコード(言語のタブ+コピー) ---- */}
            {sections.methods ? (
              <section className={styles.panel} style={nextOrder()} aria-labelledby="methods-heading">
                <h2 id="methods-heading" className={styles.panelLabel}>
                  METHODS 実装例
                </h2>
                {sections.methods.note ? (
                  <p className={styles.methodsNote}>{sections.methods.note}</p>
                ) : null}
                {sections.methods.introHtml ? (
                  <MarkdownBody
                    html={sections.methods.introHtml}
                    className={styles.methodsIntro}
                    marker={false}
                  />
                ) : null}
                <MethodsTabs blocks={sections.methods.blocks} />
              </section>
            ) : null}

            {/* ---- RELATED: 同じサブカテゴリの項目+依存の地図 ---- */}
            {hasRelated ? (
              <section className={styles.panel} style={nextOrder()} aria-labelledby="related-heading">
                <h2 id="related-heading" className={styles.panelLabel}>
                  RELATED 関連
                </h2>
                {relatedAlgorithms.length > 0 ? (
                  <div className={styles.relatedGroup}>
                    <h3 className={styles.standardNotesTitle}>
                      同じサブカテゴリ({algorithm.subcategory})
                    </h3>
                    <ul className={styles.relatedList}>
                      {relatedAlgorithms.map((related) => (
                        <li key={related.id}>
                          <Link href={`/algorithms/${related.id}`} className={styles.relatedLink}>
                            {related.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {linkGroups.length > 0 ? (
                  <div className={styles.relatedGroup}>
                    <h3 className={styles.standardNotesTitle}>依存の地図</h3>
                    <p className={styles.mapNote}>
                      <span aria-hidden="true">{PROVENANCE_LABELS.read.glyph}</span>{" "}
                      {PROVENANCE_LABELS.read.ja}:
                      記事の本文にあるリンクを機械的に読み取ったつながりです。前提・比較・関連の区別はしていません。
                      <Link href="/map" className={styles.relatedLink}>
                        全体の地図を見る
                      </Link>
                    </p>
                    {linkGroups.map((group) => (
                      <div key={group.title}>
                        <h4 className={styles.mapGroupTitle}>
                          {group.title}({group.ids.length}件)
                        </h4>
                        <ul className={styles.relatedList}>
                          {group.ids.map((linkedId) => (
                            <li key={linkedId}>
                              <Link href={`/algorithms/${linkedId}`} className={styles.relatedLink}>
                                {nameById.get(linkedId) ?? linkedId}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                ) : null}
              </section>
            ) : null}
          </div>
        </div>
      </ScrubBridgeProvider>

      <AlgorithmPager prev={prevItem} next={nextItem} variant="full" />
    </div>
  );
}
