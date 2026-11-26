import styles from "./ascii.module.css";

/**
 * 文字のバー `[#####-----]`。値の割合を、等幅の # と - の数で見せる(幅は文字数で固定なので、フォントでずれない)。
 * 読み上げでは、記号でなく `label` と割合を読む。
 */
export function AsciiBar({
  value,
  max,
  width = 10,
  label,
  className = "",
}: {
  value: number;
  max: number;
  width?: number;
  label: string;
  className?: string;
}) {
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const filled = Math.round(ratio * width);
  return (
    <span
      className={`${styles.bar} ${className}`}
      role="img"
      aria-label={`${label} ${Math.round(ratio * 100)}%`}
    >
      <span className={styles.barEdge}>[</span>
      <span className={styles.barFill}>{"#".repeat(filled)}</span>
      <span className={styles.barRest}>{"-".repeat(width - filled)}</span>
      <span className={styles.barEdge}>]</span>
    </span>
  );
}

/** 点線のリーダー `ラベル ....... 値`。点は CSS の擬似要素で、行の幅に合わせて伸び縮みする(読み上げない)。 */
export function Leader({
  label,
  children,
  className = "",
  labelClassName = "",
  valueClassName = "",
}: {
  label: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  labelClassName?: string;
  valueClassName?: string;
}) {
  return (
    <span className={`${styles.leader} ${className}`}>
      <span className={`${styles.leaderLabel} ${labelClassName}`}>{label}</span>
      <span className={styles.leaderDots} aria-hidden="true" />
      <span className={`${styles.leaderValue} ${valueClassName}`}>
        {children}
      </span>
    </span>
  );
}
