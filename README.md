# The-Algorithm-Illustrated

状態分離型のインタラクティブ・**アルゴリズム図鑑**。アルゴリズムが**なぜ生まれ**、**どう動き**、**どこで報われるか**を、可視化と時間の巻き戻しで学べる学習ダッシュボードです(速さを競うランキングではありません)。

**公開 URL**: [the-algorithm-illustrated.vercel.app](https://the-algorithm-illustrated.vercel.app)(`git push` のたびに自動で再デプロイ)

**関連サイト**: 自作の 4 サイトは各画面のフッターから相互に行き来できます([アルゴリズム図鑑](https://the-algorithm-illustrated.vercel.app)・[基礎学習図鑑](https://foundations-encyclopedia.vercel.app)・[色彩図鑑](https://color-encyclopedia.vercel.app)・[Houdini リファレンス](https://houdini-reference.vercel.app))。サイトごとにオリジンが違うため、お気に入り・テーマ・設定は共有されません。

![全体の構成図](docs/diagrams/architecture.svg)

- **記事**: `content/algorithms/*.md`(2048 件・29 カテゴリ)。frontmatter + Markdown 本文 + 5 言語の実装例。
- **可視化**: アルゴリズムごとの「**ステップ列を作る純粋関数**」を Web Worker で実行し、1 コマずつ再生(巻き戻し・速度・状態色のタイムライン)。
- **検索と移動**: どのページでも「/」キーで検索。条件は URL に残り、詳細からは元の一覧の同じ場所へ戻る。
- **比較**: 最大 4 件を並べる。可視化があれば、実行も並べて見られる。
- **年表 Atlas・依存の地図**: 生まれた目的つきの年表と、記事本文のリンクから読み取ったつながり。

## クイックスタート

```bash
npm install            # Node.js 20 以降(動作確認は 22)
npm run dev            # http://localhost:3000
npm run build
npm run lint
npm run verify               # 可視化の正しさを、独立実装・既知の正解値と突き合わせて検証
npm run verify:categories    # 全記事の frontmatter が分類表と一致するか
npm run stats:categories     # カテゴリ別の収録数・可視化対応数(実データから集計)
```

コードを変えたら、次をまとめて通すと安全です(CI も同じ検証をします)。

```bash
npx tsc --noEmit && npm run lint && npm run verify && npm run verify:categories && npm run build
```

> この Next.js は従来と異なる点があるため、コードを書く前に `node_modules/next/dist/docs/` を確認してください([AGENTS.md](AGENTS.md))。

## 状態と注意

- **可視化は全2048記事に対応(100%)**(収録数・対応数は `npm run stats:categories` の出力が正本)。
- **可視化の入力は、固定のデモ配列**で、すべての入力(空・負の数など)を想定していません(→ [学習資料 6](docs/learn/06-troubleshooting-maintenance.md))。
- 状態のキャッシュ(IndexedDB)・状態の差分記録は未実装。

## ドキュメント

| 読むもの | 内容 |
|---|---|
| [**講義資料**](docs/lecture/index.md) | **基礎から**(ステップ列・独立した検証・登録表と分類・擬似コードと状態色・入力の前提)。全 6 回・実行できる例つき |
| [**学習資料**](docs/learn/index.md) | **保守・拡張の実務編**(コードの読み方・可視化の足し方・検証・トラブルと既知の問題・用語集) |
| [README の詳細](docs/reference/readme-detail.md) | 旧 README(技術スタック・カテゴリ別の収録状況・プロジェクト構成) |
| [技術解説書](docs/technical-guide.md)・[アーキテクチャ図解](docs/architecture.md) | データモデル・可視化アーキテクチャ・カテゴリ・検証体制 |
| [UI デザイン仕様](docs/design/ui-design.md)・[決定ログ](docs/design/design-log.md) | デザイントークン・決めごと表 |
| [実装状況ノート](docs/progress.md) | 来歴・次にやること |
| [改善計画](IMPROVEMENT_PLAN.md)・[2026-10 の改善書](IMPROVEMENT_PLAN_2026-10.md)・[設計書](IMPROVEMENT_DESIGN_2026-10.md) | 改善の計画と設計 |

## ライセンス

[PolyForm Noncommercial License 1.0.0](LICENSE) です。**個人・研究・教育・非営利の利用は無料**で、自由に使えます。**営利目的の利用(会社の業務での利用、有償の製品・サービスへの組み込みなど)は許可されていません**。

- 商用利用をご希望の場合は、[Issue](https://github.com/manato1201/The-Algorithm-Illustrated/issues)(ラベル `commercial`)でご相談ください。別途の許諾をお出しします。
- 著作権者: 松浦真聖 (Matsuura Manato)。表示事項は [NOTICE](NOTICE) にあります。再配布するときは、`LICENSE` と `NOTICE` を一緒に渡してください。
- 第三者の著作物(依存パッケージ・同梱の素材・外部サービスのデータなど)は、それぞれのライセンスに従います。
- この節は条文の要約です。**条文(LICENSE)が優先します**。

English: licensed under the PolyForm Noncommercial License 1.0.0. Noncommercial use is free; commercial use requires a separate license (open an issue labeled `commercial`).
