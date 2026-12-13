import styles from "./SiteChangelog.module.css";
import type { SiteUpdate } from "@/lib/site-updates";

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

/** この図鑑自体の更新履歴(静的データ。ビルド時に確定するので fetch はしない) */
export function SiteChangelog({ items }: { items: SiteUpdate[] }) {
  return (
    <ul className={styles.list}>
      {items.map((item) => (
        <li key={item.id} className={styles.card}>
          <time className={styles.cardDate} dateTime={item.date}>
            {formatDate(item.date)}
          </time>
          <h3 className={styles.cardTitle}>{item.title}</h3>
          <p className={styles.cardDescription}>{item.description}</p>
        </li>
      ))}
    </ul>
  );
}
