"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { setLenis } from "@/lib/lenis";

export default function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    setLenis(lenis);

    // 1. Whenever Lenis scrolls, tell ScrollTrigger to recalculate.
    lenis.on("scroll", ScrollTrigger.update);

    // 2. Let GSAP's ticker drive Lenis, so both run on the same frame loop.
    //    GSAP time is in seconds, Lenis wants milliseconds.
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);

    // 3. Don't let GSAP "catch up" after a lag spike (avoids jumpy scroll).
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  return <>{children}</>;
}