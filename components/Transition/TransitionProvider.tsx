"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import styles from "./Transition.module.css";

// The word shown on the doors, unless the link passes its own label
const names: Record<string, string> = {
  "/": "Atelier",
  "/projects": "Projects",
  "/about": "About",
  "/contact": "Contact",
};

type TransitionValue = { navigate: (href: string, label?: string) => void };

const TransitionContext = createContext<TransitionValue>({ navigate: () => {} });
export const usePageTransition = () => useContext(TransitionContext);

export default function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname(); // changes when the new page has arrived

  // The real DOM nodes GSAP will move
  const overlay = useRef<HTMLDivElement>(null);
  const left = useRef<HTMLDivElement>(null);
  const right = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLSpanElement>(null);

  // Plain refs, not state: changing them must not re-render React mid-animation
  const busy = useRef(false);        // a transition is running
  const waiting = useRef(false);     // doors are closed, waiting for the new page
  const currentPath = useRef(pathname);
  const fallback = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ---------- OPEN: runs once the new page has mounted ----------
  const reveal = useCallback(() => {
    if (!waiting.current) return;
    waiting.current = false;
    if (fallback.current) clearTimeout(fallback.current);

    // New page always starts at the top. Lenis is stopped, so we force it.
    window.scrollTo(0, 0);
    getLenis()?.scrollTo(0, { immediate: true, force: true });
    ScrollTrigger.refresh(); // new page = new height, so re-measure every trigger

    gsap
      .timeline({
        onComplete: () => {
          gsap.set(overlay.current, { autoAlpha: 0 }); // hide it completely
          busy.current = false;
          getLenis()?.start(); // scrolling works again
        },
      })
      // the word lifts away first...
      .to(title.current, { yPercent: -110, duration: 0.6, ease: "power3.in" })
      // ...then the doors part
      .to(left.current, { xPercent: -100, duration: 1.1, ease: "power4.inOut" }, 0.3)
      .to(right.current, { xPercent: 100, duration: 1.1, ease: "power4.inOut" }, 0.3);
  }, []);

  // ---------- CLOSE: runs when a link is clicked ----------
  const navigate = useCallback(
    (href: string, label?: string) => {
      if (busy.current) return; // ignore clicks mid-transition

      // Already on that page: just scroll to the top
      if (href === currentPath.current) {
        getLenis()?.scrollTo(0, { duration: 1.4 });
        return;
      }

      // Visitors who asked their OS for less motion get a plain page change
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        router.push(href);
        return;
      }

      busy.current = true;
      getLenis()?.stop(); // freeze page scroll while the doors move

      if (title.current) {
        title.current.textContent = label ?? names[href] ?? "Atelier";
      }

      gsap
        .timeline({
          onComplete: () => {
            // Screen is fully covered: now it's safe to change page
            waiting.current = true;
            router.push(href);
            // Safety net: if the page never arrives (error, offline), open anyway
            fallback.current = setTimeout(reveal, 4000);
          },
        })
        // starting positions: doors off-screen, word hidden below its mask
        .set(overlay.current, { autoAlpha: 1 })
        .set(left.current, { xPercent: -100 })
        .set(right.current, { xPercent: 100 })
        .set(title.current, { yPercent: 110 })
        // doors close, and the word rises as they meet
        .to([left.current, right.current], {
          xPercent: 0,
          duration: 0.9,
          ease: "power4.inOut",
        })
        .to(title.current, { yPercent: 0, duration: 0.8, ease: "power4.out" }, 0.45);
    },
    [router, reveal]
  );

  // The pathname changes when the new page has arrived, so that's our cue to open.
  useEffect(() => {
    currentPath.current = pathname;
    if (!waiting.current) return;
    // two frames: lets the new page mount and settle before the doors part
    requestAnimationFrame(() => requestAnimationFrame(reveal));
  }, [pathname, reveal]);

  const value = useMemo(() => ({ navigate }), [navigate]);

  return (
    <TransitionContext.Provider value={value}>
      {children}

      <div ref={overlay} className={styles.overlay} aria-hidden="true">
        <div ref={left} className={`${styles.door} ${styles.left}`} />
        <div ref={right} className={`${styles.door} ${styles.right}`} />
        <div className={styles.center}>
          <div className={styles.mask}>
            <span ref={title} className={styles.title} />
          </div>
        </div>
      </div>
    </TransitionContext.Provider>
  );
}