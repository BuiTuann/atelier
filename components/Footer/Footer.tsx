"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import SplitType from "split-type";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import styles from "./Footer.module.css";
import TransitionLink from "../Transition/TransitionLink";


const nav = [
  { label: "Projects", href: "/projects" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/#contact" },
];

const social = [
  { label: "Instagram", href: "#" },
  { label: "Pinterest", href: "#" },
  { label: "LinkedIn", href: "#" },
];

export default function Footer() {
  const root = useRef<HTMLElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    let cancelled = false;
    let ctx: gsap.Context | undefined;
    let split: SplitType | undefined;

    document.fonts.ready.then(() => {
      if (cancelled) return;

      const heading = el.querySelector<HTMLElement>("[data-heading]")!;
      split = new SplitType(heading, { types: "lines,words" });

      ctx = gsap.context(() => {
        // Closing line: words rise out of their masks
        gsap.from(split!.words, {
          yPercent: 110,
          duration: 1.3,
          ease: "power4.out",
          stagger: 0.07,
          scrollTrigger: { trigger: heading, start: "top 88%" },
        });

        // Email, columns and bottom bar fade up
        gsap.utils.toArray<HTMLElement>("[data-rise]").forEach((node) => {
          gsap.from(node, {
            autoAlpha: 0,
            y: 24,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: { trigger: node, start: "top 92%" },
          });
        });

        // Giant wordmark climbs into view as you reach the bottom (scrubbed)
        gsap.fromTo(
          "[data-mark]",
          { yPercent: 40 },
          {
            yPercent: 0,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top bottom",
              end: "bottom bottom",
              scrub: true,
            },
          }
        );
      }, el);

      ScrollTrigger.refresh();
    });

    return () => {
      cancelled = true;
      ctx?.revert();
      split?.revert();
    };
  }, []);

  // The footer lives in layout.tsx, so it stays mounted when you change pages.
  // Each page has a different height, so re-measure every trigger after a route change.
  useEffect(() => {
    const t = setTimeout(() => ScrollTrigger.refresh(), 150);
    return () => clearTimeout(t);
  }, [pathname]);

  return (
    <footer ref={root} id="contact" className={styles.footer}>
      <h2 className={styles.cta} data-heading>
        Let&rsquo;s make a room worth coming home to.
      </h2>

      <a className={styles.email} href="mailto:hello@atelier.studio" data-rise>
        hello@atelier.studio
      </a>

      <div className={styles.columns}>
        <div className={styles.col} data-rise>
          <h3>Studio</h3>
          <p>
            12 Example Street
            <br />
            Hoan Kiem, Hanoi
            <br />
            Vietnam
          </p>
        </div>

        <div className={styles.col} data-rise>
          <h3>Follow</h3>
          {social.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">
              {s.label}
            </a>
          ))}
        </div>

        <div className={styles.col} data-rise>
          <h3>Navigate</h3>
          {nav.map((n) => (
            <TransitionLink key={n.label} href={n.href}>
              {n.label}
            </TransitionLink>
          ))}
        </div>
      </div>

      <div className={styles.bar} data-rise>
        <span>&copy; {new Date().getFullYear()} Atelier Studio</span>
        <button
          className={styles.top}
          onClick={() => getLenis()?.scrollTo(0, { duration: 1.6 })}
        >
          Back to top ↑
        </button>
      </div>

      <div className={styles.markWrap} aria-hidden="true">
        <div className={styles.mark} data-mark>Atelier</div>
      </div>
    </footer>
  );
}