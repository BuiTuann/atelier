"use client";

import { useLayoutEffect, useRef } from "react";
import SplitType from "split-type";
import { gsap } from "@/lib/gsap";

export function useSplitReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    let split: SplitType | undefined;
    let ctx: gsap.Context | undefined;

    // Wait for fonts: splitting before they load measures the wrong line breaks.
    document.fonts.ready.then(() => {
      split = new SplitType(el, { types: "lines,words" });

      ctx = gsap.context(() => {
        gsap.from(split!.words, {
          yPercent: 110,       // start pushed below the line...
          duration: 1.3,
          ease: "power4.out",
          stagger: 0.08,
        });                    // ...and the line's overflow:hidden clips it
      }, el);
    });

    return () => {
      ctx?.revert();   // undo all GSAP changes
      split?.revert(); // restore the original text
    };
  }, []);

  return ref;
}