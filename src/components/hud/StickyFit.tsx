"use client";

import { useRef, type HTMLAttributes, type ReactNode } from "react";
import { useFitSticky } from "@/lib/use-fit-sticky";

type StickyFitProps = HTMLAttributes<HTMLElement> & { as?: "section" | "aside" | "div"; children: ReactNode };

/** サーバーコンポーネントのページの中で、追従する枠に useFitSticky を当てるための入れ物 */
export function StickyFit({ as: Tag = "section", children, ...rest }: StickyFitProps) {
  const ref = useRef<HTMLElement>(null);
  useFitSticky(ref);
  return (
    <Tag ref={ref as never} {...rest}>
      {children}
    </Tag>
  );
}
