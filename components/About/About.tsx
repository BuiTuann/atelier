"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import SplitType from "split-type";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import styles from "./About.module.css";

const pad = (n: number) => String(n + 1).padStart(2, "0");

const principles = [
  {
    title: "Light first",
    text: "We plan every room around how daylight moves through it, then choose everything else.",
  },
  {
    title: "Fewer, better things",
    text: "A calm room is an edited one. We specify less, and specify it well.",
  },
  {
    title: "Made to last",
    text: "Solid timber, honest stone and joinery built to be repaired, not replaced.",
  },
];

export default function About() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    let cancelled = false;
    let ctx: gsap.Context | undefined;
    let split: SplitType | undefined;

    document.fonts.ready.then(() => {
      if (cancelled) return;

      // Cut the big statement into words (no line masks needed here)
      const statement = el.querySelector<HTMLElement>("[data-statement]")!;
      split = new SplitType(statement, { types: "words" });

      ctx = gsap.context(() => {
        // 1. Statement: words go from faint to solid as you scroll (scrubbed)
        gsap.fromTo(
          split!.words,
          { opacity: 0.15 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.1,
            scrollTrigger: {
              trigger: statement,
              start: "top 80%",
              end: "bottom 45%",
              scrub: true,
            },
          }
        );

        // 2. Photo: wipe in once, then drift slowly inside its frame
        const frame = el.querySelector("[data-frame]");
        const img = el.querySelector("[data-img]");

        gsap.fromTo(
          frame,
          { clipPath: "inset(100% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.5,
            ease: "power4.inOut",
            scrollTrigger: { trigger: frame, start: "top 85%" },
          }
        );

        gsap.fromTo(
          img,
          { yPercent: -8 },
          {
            yPercent: 8,
            ease: "none",
            scrollTrigger: {
              trigger: frame,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );

        // 3. Anything marked data-rise fades up when it enters the screen
        gsap.utils.toArray<HTMLElement>("[data-rise]").forEach((node) => {
          gsap.from(node, {
            autoAlpha: 0,
            y: 28,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: { trigger: node, start: "top 88%" },
          });
        });

        // 4. Anything marked data-line draws itself from the left
        gsap.utils.toArray<HTMLElement>("[data-line]").forEach((line) => {
          gsap.fromTo(
            line,
            { scaleX: 0 },
            {
              scaleX: 1,
              transformOrigin: "left center",
              duration: 1.4,
              ease: "power4.inOut",
              scrollTrigger: { trigger: line, start: "top 90%" },
            }
          );
        });
      }, el);

      ScrollTrigger.refresh(); // splitting changed the layout, so re-measure
    });

    return () => {
      cancelled = true;
      ctx?.revert();
      split?.revert();
    };
  }, []);

  return (
    <section ref={root} id="studio" className={styles.section}>
      <p className={styles.label} data-rise>Studio</p>

      <p className={styles.statement} data-statement>
        We design interiors that feel inevitable: calm, warm and quietly
        specific to the people who live in them.
      </p>

      <div className={styles.body}>
        <div className={styles.frame} data-frame>
          <div className={styles.parallax} data-img>
            <Image
              src="/About/person1.jpg"
              alt="Studio materials laid out on an oak table"
              fill
              sizes="(min-width: 768px) 40vw, 100vw"
              className={styles.img}
            />
          </div>
        </div>

        <div className={styles.copy}>
          <p className={styles.lead} data-rise>
            Atelier is a small interior design studio. We take a project from
            the first sketch to the final cushion: planning the space,
            designing the joinery, sourcing the materials and styling the
            finished rooms, for homes, hotels and workplaces.
          </p>

          <ol className={styles.principles}>
            {principles.map((p, i) => (
              <li key={p.title} className={styles.principle} data-rise>
                <div className={styles.rule} data-line />
                <span className={styles.num}>{pad(i)}</span>
                <div>
                  <h3 className={styles.pTitle}>{p.title}</h3>
                  <p className={styles.pText}>{p.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}