import type { SearchDoc } from "./search-core";

/** 検索の窓で引く 1 件(/search-index.json)。list は NAV_SITE.lists の番号 */
export type IndexEntry = SearchDoc & { list: number; hex?: string };

export type NavSite = {
  /** 一覧の画面と、そこから開く項目のアドレスの頭 */
  lists: { path: string; label: string; itemPrefix: string }[];
  /** 項目のページ以外の画面の名前(戻るボタンに出す)。無ければページの見出しを使う */
  titles: Record<string, string>;
  searchPlaceholder: string;
  recent: {
    /** 新しい順の、項目のアドレス */
    read: () => string[];
    /** 項目のページを開いたとき。別の仕組みで控えているサイトでは持たない */
    record?: (href: string) => void;
  };
};
