import { readRecent } from "@/lib/recently-viewed";
import type { NavSite } from "./types";

/** このサイトだけの設定。lib/nav と components/nav のほかのファイルは、3 つの図鑑で同じ */
export const NAV_SITE: NavSite = {
  lists: [{ path: "/", label: "カタログ", itemPrefix: "/algorithms/" }],
  titles: {
    "/basics": "アルゴリズムとは?",
    "/atlas": "年表",
    "/compare": "比較",
    "/map": "依存の地図",
    "/updates": "更新情報",
    "/about": "About",
  },
  searchPlaceholder: "名前・分類・説明で検索(例: 二分探索、binary、暗号)",
  recent: { read: () => readRecent().map((id) => `/algorithms/${id}`) },
};
