import { Fragment, type ReactNode } from "react";
import { matchRanges } from "@/lib/nav/search-core";

/** 検索語に当たった部分を <mark> で囲む。ひらがな・カタカナなどの違いも、検索と同じ決まりで当てる */
export function highlight(text: string, query: string, className?: string): ReactNode {
  const ranges = matchRanges(text, query);
  if (ranges.length === 0) return text;
  let pos = 0;
  return (
    <>
      {ranges.map(([a, b]) => {
        const before = text.slice(pos, a);
        pos = b;
        return (
          <Fragment key={a}>
            {before}
            <mark className={className}>{text.slice(a, b)}</mark>
          </Fragment>
        );
      })}
      {text.slice(pos)}
    </>
  );
}
