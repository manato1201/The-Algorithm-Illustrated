import type { Metadata } from "next";
import Link from "next/link";
import styles from "./page.module.css";
import { UpdatesFeed } from "@/components/updates/UpdatesFeed";
import { SiteChangelog } from "@/components/updates/SiteChangelog";
import { SITE_UPDATES } from "@/lib/site-updates";

export const metadata: Metadata = {
  title: "更新情報 | The Algorithm Illustrated",
};

/**
 * 更新情報画面(ui-design.md 3節#4)。実務モード(装飾なし)で構成する。
 * データ取得自体はクライアント側からVercel Edge Functions BFF(/api/updates)を叩く。
 */
export default function UpdatesPage() {
  return (
    <div className={styles.page}>
      <Link href="/" className={styles.backLink}>
        ← カタログに戻る
      </Link>
      <header className={styles.header}>
        <p className={styles.eyebrow}>UPDATES 更新情報</p>
        <h1 className={styles.title}>この図鑑の更新履歴</h1>
        <p className={styles.lead}>
          記事の追加・実装言語の追加・図の見直しなど、この図鑑自体の更新を記録しています。
        </p>
      </header>
      <SiteChangelog items={SITE_UPDATES} />
      <header className={styles.header} style={{ marginTop: "var(--space-8)" }}>
        <p className={styles.eyebrow}>FEED 外部の技術記事</p>
        <h2 className={styles.feedTitle}>外部の技術記事フィード</h2>
        <p className={styles.lead}>
          Vercel Edge
          Functions(BFF)経由でQiitaの人気記事フィードを中継取得し、カード表示しています。
        </p>
      </header>
      <UpdatesFeed />
    </div>
  );
}
