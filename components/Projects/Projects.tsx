"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import SplitType from "split-type";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { projects } from "@/components/Stuff/projects";
import styles from "./Projects.module.css";
import TransitionLink from "../Transition/TransitionLink";

const pad = (n: number) => String(n + 1).padStart(2, "0");

export default function Projects() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    let cancelled = false;
    let ctx: gsap.Context | undefined;
    let split: SplitType | undefined;

    // Wait for fonts so SplitType measures the real line breaks.
    document.fonts.ready.then(() => {
      if (cancelled) return;

      // ---------- 1. Heading: words rise out of their line mask ----------
      const heading = el.querySelector<HTMLElement>("[data-heading]")!;
      split = new SplitType(heading, { types: "lines,words" });

      ctx = gsap.context(() => {
        gsap.from(split!.words, {
          yPercent: 110,
          duration: 1.3,
          ease: "power4.out",
          stagger: 0.08,
          scrollTrigger: { trigger: heading, start: "top 85%" },
        });

        // ---------- 2. Each project animates on its own ----------
        gsap.utils.toArray<HTMLElement>("[data-project]").forEach((card) => {
          const frame = card.querySelector("[data-frame]");
          const img = card.querySelector("[data-img]");
          const meta = card.querySelectorAll("[data-meta]");

          // (a) the frame is revealed by a wipe from the bottom, once
          gsap.fromTo(
            frame,
            { clipPath: "inset(100% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.5,
              ease: "power4.inOut",
              scrollTrigger: { trigger: card, start: "top 85%" },
            }
          );

          // (b) parallax: the photo slides slowly inside its frame, tied to scroll
          gsap.fromTo(
            img,
            { yPercent: -8 },
            {
              yPercent: 8,
              ease: "none",
              scrollTrigger: {
                trigger: card,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          );

          // (c) number, title and arrow fade up after the wipe starts
          gsap.from(meta, {
            autoAlpha: 0,
            y: 20,
            duration: 1,
            ease: "power3.out",
            stagger: 0.1,
            scrollTrigger: { trigger: card, start: "top 75%" },
          });
        });
      }, el);

      // Splitting the heading changes the page height, so re-measure triggers.
      ScrollTrigger.refresh();
    });

    return () => {
      cancelled = true;
      ctx?.revert();
      split?.revert();
    };
  }, []);

  return (
    <section ref={root} id="projects" className={styles.section}>
      <header className={styles.head}>
        <h2 className={styles.heading} data-heading>
          Selected projects
        </h2>
        <p className={styles.intro}>
          Homes, hotels and workplaces, designed slowly and finished by hand.
        </p>
      </header>

      <div className={styles.grid}>
        {projects.map((p, i) => (
          <article key={p.id} className={styles.card} data-project>
            <TransitionLink href={p.href} className={styles.link}>
              <div className={styles.frame} data-frame>
                {/* taller than the frame, so the parallax never shows an edge */}
                <div className={styles.parallax} data-img>
                  <Image
                    src={p.image}
                    alt={p.alt}
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className={styles.img}
                  />
                </div>
              </div>

              <div className={styles.meta}>
                <span className={styles.num} data-meta>{pad(i)}</span>
                <div className={styles.titles}>
                  <h3 className={styles.title} data-meta>
                    <span className={styles.titleText}>{p.title}</span>
                  </h3>
                  <p className={styles.info} data-meta>
                    {p.type} · {p.location} · {p.year}
                  </p>
                </div>
                <span className={styles.arrow} data-meta aria-hidden="true">↗</span>
              </div>
            </TransitionLink>
          </article>
        ))}
      </div>
    </section>
  );
}