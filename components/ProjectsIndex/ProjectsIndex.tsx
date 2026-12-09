"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import SplitType from "split-type";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import TransitionLink from "@/components/Transition/TransitionLink";
import { projects } from "@/components/Stuff/projects";
import styles from "./ProjectsIndex.module.css";

const pad = (n: number) => String(n + 1).padStart(2, "0");

export default function ProjectsIndex() {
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
        // Page heading: words rise out of their line mask on load
        gsap.from(split!.words, {
          yPercent: 110,
          duration: 1.4,
          ease: "power4.out",
          stagger: 0.1,
          delay: 0.5, // lets the page transition doors start to open first
        });

        // Small header items fade up
        gsap.from("[data-intro]", {
          autoAlpha: 0,
          y: 20,
          duration: 1,
          ease: "power3.out",
          stagger: 0.12,
          delay: 0.9,
        });

        // Each project: wipe in, drift inside its frame, fade its text
        gsap.utils.toArray<HTMLElement>("[data-project]").forEach((card) => {
          const frame = card.querySelector("[data-frame]");
          const img = card.querySelector("[data-img]");
          const meta = card.querySelectorAll("[data-meta]");

          gsap.fromTo(
            frame,
            { clipPath: "inset(100% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.5,
              ease: "power4.inOut",
              scrollTrigger: { trigger: card, start: "top 88%" },
            }
          );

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

          gsap.from(meta, {
            autoAlpha: 0,
            y: 20,
            duration: 1,
            ease: "power3.out",
            stagger: 0.1,
            scrollTrigger: { trigger: card, start: "top 78%" },
          });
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
    <section ref={root} className={styles.section}>
      <header className={styles.head}>
        <p className={styles.label} data-intro>
          Portfolio · {String(projects.length).padStart(2, "0")} projects
        </p>
        <h1 className={styles.heading} data-heading>
          Selected work
        </h1>
        <p className={styles.intro} data-intro>
          Homes, hotels and workplaces we have designed, from first sketch to
          final detail. Open any project to see the full story.
        </p>
      </header>

      <div className={styles.grid}>
        {projects.map((p, i) => (
          <article key={p.id} className={styles.card} data-project>
            <TransitionLink href={p.href} label={p.title} className={styles.link}>
              <div className={styles.frame} data-frame>
                {/* taller than the frame so the parallax never shows an edge */}
                <div className={styles.parallax} data-img>
                  <Image
                    src={p.image}
                    alt={p.alt}
                    fill
                    sizes={i === 0 ? "100vw" : "(min-width: 768px) 50vw, 100vw"}
                    className={styles.img}
                    priority={i === 0}
                  />
                </div>
              </div>

              <div className={styles.meta}>
                <span className={styles.num} data-meta>{pad(i)}</span>
                <div className={styles.titles}>
                  <h2 className={styles.title} data-meta>
                    <span className={styles.titleText}>{p.title}</span>
                  </h2>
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