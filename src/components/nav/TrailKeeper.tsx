"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { NAV_SITE } from "@/lib/nav/site";
import { getNavigation, saveStops, savedY, setStopTitle, setStopY } from "@/lib/nav/trail";

/** 戻った画面の高さがそろうのを待つ上限 */
const RESTORE_MS = 1600;

/**
 * 全画面で 1 つだけ置く。画面を離れるときに読んでいた位置を控え、戻ったときに同じ位置へ戻す。
 * ブラウザの自動の復元は、条件つきの一覧が組み上がる前に働いて位置がずれるため、こちらで受け持つ。
 */
export function TrailKeeper() {
  const pathname = usePathname();
  const shown = useRef<string | null>(null);
  const lastY = useRef(0);
  const returning = useRef(false);
  const stop = useRef<(() => void) | null>(null);

  useEffect(() => {
    const nav = getNavigation();
    if (!nav) return;
    history.scrollRestoration = "manual";

    const onScroll = () => {
      if (!returning.current) lastY.current = window.scrollY;
    };
    const onEntryChange = (event: Event) => {
      const from = (event as Event & { from?: { key: string } }).from;
      // Next は戻った直後に同じ履歴を書き換える。そのときの位置(0)で控えを上書きしない
      if (from && from.key !== nav.currentEntry?.key) setStopY(from.key, lastY.current);
    };
    const onPop = () => {
      returning.current = true;
      // 同じページの中で条件だけが戻ったとき。別のページのときは、描き終わってから(下の effect)
      if (location.pathname === shown.current) stop.current = restore();
    };
    const onLeave = () => {
      const key = nav.currentEntry?.key;
      if (key) setStopY(key, lastY.current);
      saveStops();
    };
    /** 位置が落ち着くまで合わせ続ける。人が触ったら、すぐやめる */
    const restore = (): (() => void) => {
      stop.current?.();
      const y = savedY() ?? 0;
      const until = performance.now() + RESTORE_MS;
      let calm = 0;
      let frame = 0;
      const touches = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
      const end = () => {
        cancelAnimationFrame(frame);
        touches.forEach((t) => window.removeEventListener(t, end));
        returning.current = false;
        lastY.current = window.scrollY;
      };
      const step = () => {
        if (Math.abs(window.scrollY - y) > 1) {
          window.scrollTo({ top: y, behavior: "instant" });
          calm = 0;
        } else calm++;
        if (calm > 12 || performance.now() > until) end();
        else frame = requestAnimationFrame(step);
      };
      touches.forEach((t) => window.addEventListener(t, end, { passive: true }));
      step();
      return end;
    };
    restoreRef.current = restore;

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("popstate", onPop);
    window.addEventListener("pagehide", onLeave);
    nav.addEventListener("currententrychange", onEntryChange);
    return () => {
      stop.current?.();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("pagehide", onLeave);
      nav.removeEventListener("currententrychange", onEntryChange);
    };
  }, []);

  const restoreRef = useRef<(() => () => void) | null>(null);

  useEffect(() => {
    const firstLoad = shown.current === null;
    shown.current = pathname;
    // 一覧の名前は、条件に合わせて一覧の側が付ける(useListMemory)
    if (!NAV_SITE.lists.some((list) => list.path === pathname)) {
      const heading = document.querySelector("main h1")?.textContent?.trim();
      setStopTitle(NAV_SITE.titles[pathname] ?? heading ?? document.title);
    }
    if (NAV_SITE.lists.some((list) => pathname.startsWith(list.itemPrefix))) NAV_SITE.recent.record?.(pathname);
    // 戻る・進むで来たときと、再読み込みのとき
    if (returning.current || (firstLoad && savedY())) {
      returning.current = true;
      stop.current = restoreRef.current?.() ?? null;
    } else lastY.current = window.scrollY;
    saveStops();
  }, [pathname]);

  return null;
}
