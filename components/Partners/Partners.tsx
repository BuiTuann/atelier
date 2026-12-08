"use client";

import { useEffect, useRef } from "react";
import SplitType from "split-type";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { partners } from "@/components/Stuff/partners";
import styles from "./Partners.module.css";

const pad = (n: number) => String(n + 1).padStart(2, "0");

export default function Partners() {
  const root = useRef<HTMLElement>(null);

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
        // Heading words rise out of their line mask
        gsap.from(split!.words, {
          yPercent: 110,
          duration: 1.3,
          ease: "power4.out",
          stagger: 0.08,
          scrollTrigger: { trigger: heading, start: "top 85%" },
        });

        gsap.from("[data-intro]", {
          autoAlpha: 0,
          y: 24,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: { trigger: heading, start: "top 80%" },
        });

        // Each row: its line draws, then its text fades up
        gsap.utils.toArray<HTMLElement>("[data-row]").forEach((row) => {
          const line = row.querySelector("[data-line]");
          const content = row.querySelector("[data-content]");

          gsap
            .timeline({
              scrollTrigger: { trigger: row, start: "top 90%" },
            })
            .fromTo(
              line,
              { scaleX: 0 },
              {
                scaleX: 1,
                transformOrigin: "left center",
                duration: 1.3,
                ease: "power4.inOut",
              }
            )
            .from(
              content,
              { autoAlpha: 0, y: 24, duration: 0.9, ease: "power3.out" },
              0.3
            );
        });
      }, el);

      ScrollTrigger.refresh();
    });

    return () => {
      cancelled = true;
      ctx?.revert();
      split?.revert();
    };
  }, []);

  return (
    <section ref={root} className={styles.section} aria-labelledby="partners-title">
      <div className={styles.head}>
        <h2 id="partners-title" className={styles.heading} data-heading>
          Makers we trust
        </h2>
        <p className={styles.intro} data-intro>
          Good rooms depend on good hands. These are the workshops and
          suppliers we return to, project after project.
        </p>
      </div>

      <ul className={styles.list}>
        {partners.map((p, i) => (
          <li key={p.name} className={styles.row} data-row>
            <div className={styles.rule} data-line />
            <div className={styles.content} data-content>
              <span className={styles.num}>{pad(i)}</span>
              <span className={styles.name}>{p.name}</span>
              <span className={styles.craft}>{p.craft}</span>
              <span className={styles.place}>{p.place}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}