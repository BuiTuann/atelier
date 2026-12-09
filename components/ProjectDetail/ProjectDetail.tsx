"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import SplitType from "split-type";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import TransitionLink from "@/components/Transition/TransitionLink";
import { detail } from "@/components/Stuff/projectDetail";
import styles from "./ProjectDetail.module.css";

const pad = (n: number) => String(n + 1).padStart(2, "0");

export default function ProjectDetail() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    let cancelled = false;
    let ctx: gsap.Context | undefined;
    const splits: SplitType[] = [];

    document.fonts.ready.then(() => {
      if (cancelled) return;

      const hero = el.querySelector<HTMLElement>("[data-hero]")!;
      const title = el.querySelector<HTMLElement>("[data-title]")!;
      const lead = el.querySelector<HTMLElement>("[data-lead]")!;

      // Title: lines + words (masked). Lead: words only (they fade, not rise).
      const titleSplit = new SplitType(title, { types: "lines,words" });
      const leadSplit = new SplitType(lead, { types: "words" });
      splits.push(titleSplit, leadSplit);

      ctx = gsap.context(() => {
        // ---------- 1. Hero intro ----------
        gsap.set("[data-hero-text]", { visibility: "visible" });

        gsap
          .timeline({ defaults: { ease: "power4.inOut" }, delay: 0.3 })
          // photo wipes up from the bottom while zooming out
          .fromTo(
            "[data-hero-frame]",
            { clipPath: "inset(100% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6 }
          )
          .fromTo("[data-hero-img]", { scale: 1.4 }, { scale: 1, duration: 2.4, ease: "power3.out" }, 0)
          // title words rise, then the small details
          .from(titleSplit.words, { yPercent: 110, duration: 1.4, ease: "power4.out", stagger: 0.1 }, 0.9)
          .from("[data-hero-fade]", { autoAlpha: 0, y: 20, duration: 1, ease: "power3.out", stagger: 0.1 }, 1.5);

        // hero photo drifts slower than the page as you scroll
        gsap.to("[data-hero-parallax]", {
          yPercent: 13,
          ease: "none",
          scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
        });

        // ---------- 2. Lead sentence fills in word by word as you scroll ----------
        gsap.fromTo(
          leadSplit.words,
          { opacity: 0.15 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.1,
            scrollTrigger: { trigger: lead, start: "top 80%", end: "bottom 45%", scrub: true },
          }
        );

        // ---------- 3. Anything tagged data-rise fades up when it enters ----------
        gsap.utils.toArray<HTMLElement>("[data-rise]").forEach((node) => {
          gsap.from(node, {
            autoAlpha: 0,
            y: 28,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: { trigger: node, start: "top 90%" },
          });
        });

        // ---------- 4. Gallery: each shot wipes in, drifts, and fades its caption ----------
        gsap.utils.toArray<HTMLElement>("[data-shot]").forEach((shot) => {
          const frame = shot.querySelector("[data-frame]");
          const img = shot.querySelector("[data-img]");
          const cap = shot.querySelector("[data-cap]");

          gsap.fromTo(
            frame,
            { clipPath: "inset(100% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.5,
              ease: "power4.inOut",
              scrollTrigger: { trigger: shot, start: "top 88%" },
            }
          );

          gsap.fromTo(
            img,
            { yPercent: -8 },
            {
              yPercent: 8,
              ease: "none",
              scrollTrigger: { trigger: shot, start: "top bottom", end: "bottom top", scrub: true },
            }
          );

          gsap.from(cap, {
            autoAlpha: 0,
            y: 16,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: { trigger: shot, start: "top 75%" },
          });
        });

        // ---------- 5. Material rows: line draws, text fades up ----------
        gsap.utils.toArray<HTMLElement>("[data-row]").forEach((row) => {
          const line = row.querySelector("[data-line]");
          const content = row.querySelector("[data-content]");

          gsap
            .timeline({ scrollTrigger: { trigger: row, start: "top 90%" } })
            .fromTo(
              line,
              { scaleX: 0 },
              { scaleX: 1, transformOrigin: "left center", duration: 1.3, ease: "power4.inOut" }
            )
            .from(content, { autoAlpha: 0, y: 24, duration: 0.9, ease: "power3.out" }, 0.3);
        });
      }, el);

      ScrollTrigger.refresh();
    });

    return () => {
      cancelled = true;
      ctx?.revert();
      splits.forEach((s) => s.revert());
    };
  }, []);

  return (
    <article ref={root} className={styles.page}>
      {/* ---------- Hero ---------- */}
      <section className={styles.hero} data-hero>
        <div className={styles.heroFrame} data-hero-frame>
          <div className={styles.heroParallax} data-hero-parallax>
            <div className={styles.heroImgWrap} data-hero-img>
              <Image
                src={detail.image}
                alt={detail.alt}
                fill
                sizes="100vw"
                className={styles.heroImg}
                priority
              />
            </div>
          </div>
          <div className={styles.shade} />
        </div>

        <div className={styles.heroText} data-hero-text>
          <p className={styles.kicker} data-hero-fade>{detail.kicker}</p>
          <h1 className={styles.title} data-title>{detail.title}</h1>
          <p className={styles.scroll} data-hero-fade>Scroll ↓</p>
        </div>
      </section>

      {/* ---------- Facts ---------- */}
      <dl className={styles.facts}>
        {detail.facts.map((f) => (
          <div key={f.label} className={styles.fact} data-rise>
            <dt>{f.label}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
      </dl>

      {/* ---------- Overview ---------- */}
      <section className={styles.overview}>
        <p className={styles.lead} data-lead>{detail.lead}</p>
        <div className={styles.body}>
          {detail.body.map((para) => (
            <p key={para} data-rise>{para}</p>
          ))}
        </div>
      </section>

      {/* ---------- Gallery ---------- */}
      <section className={styles.gallery}>
        {detail.gallery.map((g, i) => (
          <figure key={g.src} className={`${styles.shot} ${styles[g.layout]}`} data-shot>
            <div className={styles.frame} data-frame>
              <div className={styles.parallax} data-img>
                <Image
                  src={g.src}
                  alt={g.alt}
                  fill
                  sizes={g.layout === "full" ? "100vw" : "(min-width: 768px) 60vw, 100vw"}
                  className={styles.img}
                />
              </div>
            </div>
            <figcaption className={styles.cap} data-cap>
              <span>{pad(i)}</span>
              {g.caption}
            </figcaption>
          </figure>
        ))}
      </section>

      {/* ---------- Materials ---------- */}
      <section className={styles.materials}>
        <p className={styles.label} data-rise>Materials</p>
        <ul className={styles.list}>
          {detail.materials.map((m) => (
            <li key={m.name} className={styles.row} data-row>
              <div className={styles.rule} data-line />
              <div className={styles.rowContent} data-content>
                <span className={styles.matName}>{m.name}</span>
                <span className={styles.matNote}>{m.note}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- Back to the index ---------- */}
      <section className={styles.back}>
        <TransitionLink href="/projects" label="Projects" className={styles.backLink}>
          <span data-rise>← All projects</span>
        </TransitionLink>
      </section>
    </article>
  );
}