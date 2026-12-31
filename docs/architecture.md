# アーキテクチャ図解

このドキュメントは、[docs/progress.md](progress.md)(実装の来歴を追う台帳)や[docs/technical-guide.md](technical-guide.md)(項目別の技術解説書)を補完する、**図解による全体像の把握**を目的としたドキュメントです。GitHub上で開くとMermaid記法の図がそのままレンダリングされます。

## 1. システム全体像

コンテンツ(Markdown)からブラウザ表示までの流れです。DB/CMSを持たず、リポジトリ内のMarkdownファイルを`next build`時にファイルシステム経由で読み込む構成が特徴です。

```mermaid
%%{init: {"theme":"base","fontFamily":"Noto Sans JP, Hiragino Sans, Meiryo, sans-serif","themeVariables":{"fontFamily":"Noto Sans JP, Hiragino Sans, Meiryo, sans-serif","primaryColor":"#ffffff","primaryBorderColor":"#d0d5dd","primaryTextColor":"#101828","lineColor":"#667085","clusterBkg":"#f2f4f7","clusterBorder":"#d0d5dd","edgeLabelBackground":"#ffffff"},"flowchart":{"wrappingWidth":480,"nodeSpacing":40,"rankSpacing":56,"padding":14},"sequence":{"mirrorActors":false,"wrap":false,"width":150,"actorMargin":30,"messageMargin":34}}}%%
flowchart LR
    subgraph Repo["リポジトリ (GitHub)"]
        MD["content/algorithms/*.md<br/>367件・frontmatter+本文"]
        SRC["src/**<br/>App Router・可視化コンポーネント"]
    end

    subgraph Build["ビルド (next build, Vercel)"]
        LOADER["src/lib/content/algorithms.ts<br/>gray-matter + marked"]
        SSG["generateStaticParams<br/>367詳細ページを静的生成"]
    end

    subgraph Runtime["ランタイム (ブラウザ)"]
        PAGE["/algorithms/[id]<br/>説明文 + 可視化キャンバス"]
        WORKER["Web Worker<br/>ステップ列を非同期生成"]
    end

    MD --> LOADER --> SSG --> PAGE
    SRC --> SSG
    PAGE <--> WORKER

    Repo -->|git push| VERCEL["Vercel<br/>GitHub連携・自動デプロイ"]
    VERCEL --> CDN["本番URL<br/>the-algorithm-illustrated.vercel.app"]
```

## 2. コンテンツパイプライン(1記事が表示されるまで)

各記事は `## 概要` `## 仕組み` `## 特性・トレードオフ` `## 実装例` の4見出し構成のMarkdown本文と、検索・分類に使うfrontmatterで構成されます。

```mermaid
%%{init: {"theme":"base","fontFamily":"Noto Sans JP, Hiragino Sans, Meiryo, sans-serif","themeVariables":{"fontFamily":"Noto Sans JP, Hiragino Sans, Meiryo, sans-serif","primaryColor":"#ffffff","primaryBorderColor":"#d0d5dd","primaryTextColor":"#101828","lineColor":"#667085","clusterBkg":"#f2f4f7","clusterBorder":"#d0d5dd","edgeLabelBackground":"#ffffff"},"flowchart":{"wrappingWidth":480,"nodeSpacing":40,"rankSpacing":56,"padding":14},"sequence":{"mirrorActors":false,"wrap":false,"width":150,"actorMargin":30,"messageMargin":34}}}%%
sequenceDiagram
    participant FS as content/algorithms/bubble-sort.md
    participant GM as gray-matter
    participant MK as marked(カスタムrenderer)
    participant PAGE as /algorithms/[id]/page.tsx
    participant USER as ブラウザ

    FS->>GM: frontmatter + Markdown本文を読み込み
    GM-->>PAGE: { name, category, complexity, summary }
    PAGE->>MK: Markdown本文をHTML化
    Note over MK: コードフェンスを<br/>&lt;div class="codeBlock"&gt;に変換<br/>(言語ラベル付き)
    MK-->>PAGE: HTML文字列
    PAGE->>USER: SSGされた静的HTMLを配信
    USER->>USER: 可視化対応アルゴリズムなら<br/>Canvas/DOM描画エリアを表示
```

## 3. 可視化(ビジュアライザ)アーキテクチャ

可視化対応済み190件は、アルゴリズムの種類に応じて8種類のビジュアライザコンポーネントのいずれかにディスパッチされます。ステップ列の生成はUIをブロックしないようWeb Workerで行います。

```mermaid
%%{init: {"theme":"base","fontFamily":"Noto Sans JP, Hiragino Sans, Meiryo, sans-serif","themeVariables":{"fontFamily":"Noto Sans JP, Hiragino Sans, Meiryo, sans-serif","primaryColor":"#ffffff","primaryBorderColor":"#d0d5dd","primaryTextColor":"#101828","lineColor":"#667085","clusterBkg":"#f2f4f7","clusterBorder":"#d0d5dd","edgeLabelBackground":"#ffffff"},"flowchart":{"wrappingWidth":480,"nodeSpacing":40,"rankSpacing":56,"padding":14},"sequence":{"mirrorActors":false,"wrap":false,"width":150,"actorMargin":30,"messageMargin":34}}}%%
flowchart TD
    ID["algorithmId"] --> HAS{"hasVisualizer(id)?<br/>src/lib/has-visualizer.ts"}
    HAS -->|false| PLACEHOLDER["「準備中」プレースホルダ表示"]
    HAS -->|true| DISPATCH["AlgorithmVisualizer<br/>(共通ディスパッチャ)"]

    DISPATCH --> SORT["SortVisualizer<br/>Canvas・棒グラフ"]
    DISPATCH --> PATH["PathfindingVisualizer<br/>Canvas・グリッド"]
    DISPATCH --> SEARCH["SearchVisualizer<br/>Canvas・配列/地形"]
    DISPATCH --> GRAPH["GraphVisualizer<br/>Canvas・頂点/辺"]
    DISPATCH --> DP["DPTableVisualizer<br/>HTML+CSS・表"]
    DISPATCH --> TREE["TreeVisualizer<br/>Canvas・木構造"]
    DISPATCH --> TRIE["TrieVisualizer<br/>Canvas・トライ木"]
    DISPATCH --> STRING["StringMatchVisualizer<br/>Canvas・文字列照合"]

    SORT & PATH & SEARCH & GRAPH & DP & TREE & TRIE & STRING --> STEPGEN["各*-visualizers.tsの<br/>ステップ列生成関数"]
    STEPGEN --> WORKER["algorithm-worker.ts<br/>(Web Worker)"]
    WORKER --> HOOK["useWorkerFrames<br/>(再生制御フック)"]
    HOOK --> RENDER["Canvas/DOM描画<br/>再生・一時停止・巻き戻し"]
```

## 4. カテゴリ分類(CATEGORY_TAXONOMY)

`category → subcategory[]` の2階層構造で、カタログ画面の絞り込みチップの元データになっています。367件は24カテゴリに分類され、件数の多い上位6カテゴリは以下の通りです(全カテゴリの一覧は[技術解説書](technical-guide.md#4-カテゴリ分類)を参照)。

```mermaid
%%{init: {"theme":"base","fontFamily":"Noto Sans JP, Hiragino Sans, Meiryo, sans-serif","themeVariables":{"fontFamily":"Noto Sans JP, Hiragino Sans, Meiryo, sans-serif","primaryColor":"#ffffff","primaryBorderColor":"#d0d5dd","primaryTextColor":"#101828","lineColor":"#667085","clusterBkg":"#f2f4f7","clusterBorder":"#d0d5dd","edgeLabelBackground":"#ffffff"},"flowchart":{"wrappingWidth":480,"nodeSpacing":40,"rankSpacing":56,"padding":14},"sequence":{"mirrorActors":false,"wrap":false,"width":150,"actorMargin":30,"messageMargin":34}}}%%
graph LR
    ROOT["367件<br/>24カテゴリ"]
    ROOT --> C1["グラフ (25)"]
    ROOT --> C2["データ構造 (25)"]
    ROOT --> C3["ソート (24)"]
    ROOT --> C4["デザインパターン (23)"]
    ROOT --> C5["数論・暗号 (22)"]
    ROOT --> C6["動的計画法 (18)"]
    ROOT --> C7["他18カテゴリ<br/>(230件)"]
```

## 5. 実装例(課題d)の検証フロー

各記事の`## 実装例`セクション(Python/TypeScript/C++/Rust/C#)は、2027-01-01 に、5言語すべてを実際にコンパイルし、Python の結果と比べました。

- 図解カードの1000記事は、同じ入力に対する出力が5言語で一致しています。
- 手書きの1048記事は、すべてコンパイルが通ります。関数を自動で呼べるものは入力を作って比べ、クラスや関数を引数に取るもの37記事は手で書いた場面で比べました。
- 乱数・排他制御の記事は出力を固定できないため、コードを読み比べ、排他制御は Rust 版を複数スレッドで動かして確かめました。
- `__int128` を使う C++ の19記事は GCC / Clang 用です(MSVC では通りません。記事に注記があります)。
- 乱数を使う Rust の記事は `rand` 0.8(一部は `rand_distr`)が必要です。

```mermaid
%%{init: {"theme":"base","fontFamily":"Noto Sans JP, Hiragino Sans, Meiryo, sans-serif","themeVariables":{"fontFamily":"Noto Sans JP, Hiragino Sans, Meiryo, sans-serif","primaryColor":"#ffffff","primaryBorderColor":"#d0d5dd","primaryTextColor":"#101828","lineColor":"#667085","clusterBkg":"#f2f4f7","clusterBorder":"#d0d5dd","edgeLabelBackground":"#ffffff"},"flowchart":{"wrappingWidth":480,"nodeSpacing":40,"rankSpacing":56,"padding":14},"sequence":{"mirrorActors":false,"wrap":false,"width":150,"actorMargin":30,"messageMargin":34}}}%%
flowchart LR
    MD["記事の実装例"] --> PY["Python<br/>python で実行"]
    MD --> TS["TypeScript<br/>型検査して node で実行"]
    MD --> CPP["C++<br/>MSVC /std:c++20"]
    MD --> RUST["Rust<br/>rustc 2021"]
    MD --> CS["C#<br/>dotnet build"]
    PY --> COMPARE{"同じ入力で<br/>Python と一致?"}
    TS & CPP & RUST & CS --> COMPARE
    COMPARE -->|一致| OK["公開"]
    COMPARE -->|不一致| FIX["記事のコードを直して<br/>もう一度"]
    FIX --> MD
```

## 6. デプロイフロー

```mermaid
%%{init: {"theme":"base","fontFamily":"Noto Sans JP, Hiragino Sans, Meiryo, sans-serif","themeVariables":{"fontFamily":"Noto Sans JP, Hiragino Sans, Meiryo, sans-serif","primaryColor":"#ffffff","primaryBorderColor":"#d0d5dd","primaryTextColor":"#101828","lineColor":"#667085","clusterBkg":"#f2f4f7","clusterBorder":"#d0d5dd","edgeLabelBackground":"#ffffff"},"flowchart":{"wrappingWidth":480,"nodeSpacing":40,"rankSpacing":56,"padding":14},"sequence":{"mirrorActors":false,"wrap":false,"width":150,"actorMargin":30,"messageMargin":34}}}%%
flowchart LR
    DEV["ローカル / エージェント<br/>git commit"] -->|git push| GH["GitHub<br/>manato1201/The-Algorithm-Illustrated"]
    GH -->|Webhook| VERCEL["Vercel<br/>GitHub連携ビルド"]
    VERCEL --> BUILD["next build<br/>375ルートを静的生成"]
    BUILD --> DEPLOY["本番デプロイ"]
    DEPLOY --> DOMAIN["the-algorithm-illustrated.vercel.app<br/>(認証なしで誰でもアクセス可)"]
```

---

図の元データ・詳細な数値は[docs/technical-guide.md](technical-guide.md)、実装の来歴(いつ・何を・なぜ)は[docs/progress.md](progress.md)を参照してください。
