"use client";

import { useEffect, type RefObject } from "react";

/**
 * 追従(position: sticky)する枠が画面より背が高くなったら、要素に data-tall を付ける。
 * CSS は `[data-tall] { position: static }` で追従をやめ、ページと一緒に流す。
 * 枠の中にスクロールを作ると下の項目が見切れるため(2026-12-02 の見切れの点検)、中ではスクロールさせない。
 * margin は上下の余白(sticky の top と、下に残したいすき間の合計)。
 */
export function useFitSticky(ref: RefObject<HTMLElement | null>, margin = 48) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const update = () => {
      const tall = element.scrollHeight > window.innerHeight - margin;
      if (tall) element.dataset.tall = "";
      else delete element.dataset.tall;
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [ref, margin]);
}
