"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import styles from "./Header.module.css";
import TransitionLink from "@/components/Transition/TransitionLink";
const links = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  // 1. Build the wardrobe timeline once (paused).
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set("[data-wardrobe]", { autoAlpha: 0 });

      tl.current = gsap
        .timeline({
          paused: true,
          defaults: { ease: "power3.inOut" },
          onReverseComplete: () => {
            gsap.set("[data-wardrobe]", { autoAlpha: 0 });
          },
        })
        .set("[data-wardrobe]", { autoAlpha: 1 })
        // doors swing open on their outer hinges
        .to("[data-door='left']", { rotateY: -110, duration: 1.1 }, 0)
        .to("[data-door='right']", { rotateY: 110, duration: 1.1 }, 0)
        // garments swing in from the rail like they were just touched
        .from(
          "[data-hanger]",
          {
            rotation: (i) => (i % 2 ? -14 : 14),
            opacity: 0,
            transformOrigin: "50% 0%",
            duration: 0.5,
            ease: "elastic.out(1, 0.35)",
            stagger: 0.09,
          },
          0.45
        );
    }, root);

    return () => ctx.revert();
  }, []);

  // 2. Play or reverse when `open` changes; freeze page scroll while open.
  useEffect(() => {
    if (open) {
      tl.current?.play();
      getLenis()?.stop();
    } else {
      tl.current?.reverse();
      getLenis()?.start();
    }
  }, [open]);

  // 3. Hide header when scrolling down, reveal when scrolling up.
  useEffect(() => {
    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        const hide = self.direction === 1 && self.scroll() > 120;
        gsap.to(headerRef.current, {
          yPercent: hide ? -100 : 0,
          duration: 0.45,
          ease: "power3.out",
          overwrite: true,
        });
      },
    });
    return () => st.kill();
  }, []);

  return (
    <div ref={root}>
      <header ref={headerRef} className={styles.header}>
        <a href="/" className={styles.logo}>Atelier</a>

        {/* Desktop navigation */}
        <nav className={styles.desktopNav} aria-label="Primary">
          {links.map((l) => (
            <TransitionLink key={l.label} href={l.href} className={styles.link}>
              {l.label}
            </TransitionLink>
          ))}
        </nav>

        {/* Mobile trigger */}
        <button
          className={styles.trigger}
          aria-expanded={open}
          aria-controls="wardrobe"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </header>

      {/* Mobile wardrobe */}
      <div id="wardrobe" data-wardrobe className={styles.wardrobe} aria-hidden={!open}>
        <div className={styles.interior}>
          <div className={styles.rail} />
          <ul className={styles.hangers}>
            {links.map((l) => (
              <li key={l.label} data-hanger className={styles.hanger}>
                <TransitionLink href={l.href} onClick={() => setOpen(false)}>
                  {l.label}
                </TransitionLink>
              </li>
            ))}
          </ul>
        </div>

        <div data-door="left" className={`${styles.door} ${styles.doorLeft}`}>
          <span className={styles.handle} />
        </div>
        <div data-door="right" className={`${styles.door} ${styles.doorRight}`}>
          <span className={styles.handle} />
        </div>
      </div>
    </div>
  );
}