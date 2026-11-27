"use client";

import { useId, useRef, useState } from "react";
import styles from "./page.module.css";
import type { MethodBlock } from "@/lib/content/algorithms";

const RESET_DELAY_MS = 1600;

/**
 * METHODS パネル: 記事の「## 実装例」のコードを、言語ごとのタブで 1 つずつ見せる(コピーつき)。
 * タブは ← → / Home / End で移動する(WAI-ARIA のタブの決めごと)。キーはタブの中で止め、
 * 可視化のステップ送り(再生コントロールの ← →)には届けない。
 * JS が無くても読めるよう、全部の言語のコードを出力し、選んでいない言語は hidden にする。
 */
export function MethodsTabs({ blocks }: { blocks: MethodBlock[] }) {
  const baseId = useId();
  const [selected, setSelected] = useState(0);
  const [status, setStatus] = useState("");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const timer = useRef<number | null>(null);

  const select = (index: number, focus = false) => {
    const next = (index + blocks.length) % blocks.length;
    setSelected(next);
    setStatus("");
    if (focus) tabRefs.current[next]?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, number> = {
      ArrowRight: selected + 1,
      ArrowLeft: selected - 1,
      Home: 0,
      End: blocks.length - 1,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    event.stopPropagation();
    select(moves[event.key], true);
  };

  const copy = () => {
    const code = blocks[selected]?.code ?? "";
    if (!code) return;
    navigator.clipboard
      .writeText(code)
      .then(() => setStatus("コピーしました"))
      .catch(() => setStatus("コピーに失敗"))
      .finally(() => {
        if (timer.current !== null) window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setStatus(""), RESET_DELAY_MS);
      });
  };

  return (
    <div className={styles.methods}>
      <div className={styles.methodsBar}>
        <div className={styles.methodTabs} role="tablist" aria-label="実装例の言語" onKeyDown={onKeyDown}>
          {blocks.map((block, index) => (
            <button
              key={`${block.lang}-${index}`}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${index}`}
              aria-selected={index === selected}
              aria-controls={`${baseId}-panel-${index}`}
              tabIndex={index === selected ? 0 : -1}
              className={styles.methodTab}
              onClick={() => select(index)}
            >
              {block.label}
            </button>
          ))}
        </div>
        <span className={styles.copyStatus} role="status">
          {status}
        </span>
        <button
          type="button"
          className={styles.methodCopy}
          data-copied={status === "コピーしました"}
          onClick={copy}
        >
          コピー
        </button>
      </div>
      {blocks.map((block, index) => (
        <div
          key={`${block.lang}-${index}`}
          id={`${baseId}-panel-${index}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${index}`}
          hidden={index !== selected}
          tabIndex={0}
          className={styles.methodPanel}
        >
          <pre>
            <code className={block.lang ? `language-${block.lang}` : undefined}>{block.code}</code>
          </pre>
        </div>
      ))}
    </div>
  );
}
