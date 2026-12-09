"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import SplitType from "split-type";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { stats, steps, team } from "@/components/Stuff/about";
import styles from "./AboutPage.module.css";

const pad = (n: number) => String(n + 1).padStart(2, "0");

export default function AboutPage() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    let cancelled = false;
    let ctx: gsap.Context | undefined;
    const splits: SplitType[] = [];

    document.fonts.ready.then(() => {
      if (cancelled) return;

      const heading = el.querySelector<HTMLElement>("[data-heading]")!;
      const statement = el.querySelector<HTMLElement>("[data-statement]")!;
      const headingSplit = new SplitType(heading, { types: "lines,words" });
      const statementSplit = new SplitType(statement, { types: "words" });
      splits.push(headingSplit, statementSplit);

      ctx = gsap.context(() => {
        // ---------- 1. Hero: words rise, small text fades ----------
        gsap.from(headingSplit.words, {
          yPercent: 110,
          duration: 1.4,
          ease: "power4.out",
          stagger: 0.1,
          delay: 0.5, // lets the page-transition doors start opening first
        });
        gsap.set(heading, { visibility: "visible" }); // CSS hides it until now: no flash
        gsap.from("[data-intro]", {
          autoAlpha: 0, y: 20, duration: 1, ease: "power3.out", stagger: 0.12, delay: 0.9,
        });

        // ---------- 2. Story statement fills in as you scroll ----------
        gsap.fromTo(
          statementSplit.words,
          { opacity: 0.15 },
          {
            opacity: 1, ease: "none", stagger: 0.1,
            scrollTrigger: { trigger: statement, start: "top 80%", end: "bottom 45%", scrub: true },
          }
        );

        // ---------- 3. Every photo: wipe in once, then drift inside its frame ----------
        gsap.utils.toArray<HTMLElement>("[data-shot]").forEach((shot) => {
          const frame = shot.querySelector("[data-frame]");
          const img = shot.querySelector("[data-img]");

          gsap.fromTo(
            frame,
            { clipPath: "inset(100% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "power4.inOut",
              scrollTrigger: { trigger: shot, start: "top 88%" },
            }
          );
          gsap.fromTo(
            img,
            { yPercent: -8 },
            {
              yPercent: 8, ease: "none",
              scrollTrigger: { trigger: shot, start: "top bottom", end: "bottom top", scrub: true },
            }
          );
        });

        // ---------- 4. Anything tagged data-rise fades up when it enters ----------
        gsap.utils.toArray<HTMLElement>("[data-rise]").forEach((node) => {
          gsap.from(node, {
            autoAlpha: 0, y: 28, duration: 1, ease: "power3.out",
            scrollTrigger: { trigger: node, start: "top 90%" },
          });
        });

        // ---------- 5. Process rows: line draws, then text fades up ----------
        gsap.utils.toArray<HTMLElement>("[data-row]").forEach((row) => {
          gsap
            .timeline({ scrollTrigger: { trigger: row, start: "top 90%" } })
            .fromTo(
              row.querySelector("[data-line]"),
              { scaleX: 0 },
              { scaleX: 1, transformOrigin: "left center", duration: 1.3, ease: "power4.inOut" }
            )
            .from(row.querySelector("[data-content]"), {
              autoAlpha: 0, y: 24, duration: 0.9, ease: "power3.out",
            }, 0.3);
        });

        // ---------- 6. Counters: numbers climb from 0 when they enter ----------
        gsap.utils.toArray<HTMLElement>("[data-count]").forEach((node) => {
          const to = Number(node.dataset.to);
          const suffix = node.dataset.suffix ?? "";
          const counter = { v: 0 };

          node.textContent = `0${suffix}`;
          gsap.to(counter, {
            v: to, duration: 2, ease: "power2.out",
            onUpdate: () => { node.textContent = `${Math.round(counter.v)}${suffix}`; },
            scrollTrigger: { trigger: node, start: "top 90%" },
          });
        });
      }, el);

      ScrollTrigger.refresh(); // splitting changed the layout, so re-measure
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
      <header className={styles.hero}>
        <p className={styles.label} data-intro>About the studio</p>
        <h1 className={styles.heading} data-heading>Rooms, made slowly.</h1>
        <p className={styles.intro} data-intro>
          Atelier is an independent interior design studio in Hanoi. We design
          homes, hotels and workplaces that feel calm, warm and quietly
          specific to the people inside them.
        </p>
      </header>

      <figure className={styles.wide} data-shot>
        <div className={styles.frame} data-frame>
          <div className={styles.parallax} data-img>
            <Image
              src="/About/person2.jpg"
              alt="Daylight falling across an oak table in the Atelier studio"
              fill
              sizes="100vw"
              className={styles.img}
              priority
            />
          </div>
        </div>
      </figure>

      {/* ---------- Story ---------- */}
      <section className={styles.story}>
        <p className={styles.label} data-rise>Our story</p>
        <p className={styles.statement} data-statement>
          We began in 2014 with a single apartment and one rule: design the
          light first, then everything else. A decade on, the rule has not changed.
        </p>

        <div className={styles.storyBody}>
          <figure className={styles.portrait} data-shot>
            <div className={styles.frame} data-frame>
              <div className={styles.parallax} data-img>
                <Image
                  src="/About/person3.jpg"
                  alt="Material samples and drawings pinned on the studio wall"
                  fill
                  sizes="(min-width: 768px) 40vw, 100vw"
                  className={styles.img}
                />
              </div>
            </div>
          </figure>

          <div className={styles.copy}>
            <p data-rise>
              Our work sits somewhere between architecture and craft. We plan
              the space, design the joinery, source the materials and style
              the finished rooms, so one team carries a project from the first
              sketch to the final cushion.
            </p>
            <p data-rise>
              We take on a small number of projects each year, and we work
              closely with the same workshops in Vietnam. That is how a room
              ends up feeling made rather than assembled.
            </p>
          </div>
        </div>
      </section>

      {/* ---------- Numbers ---------- */}
      <section className={styles.stats}>
        <ul className={styles.statList}>
          {stats.map((s) => (
            <li key={s.label} data-rise>
              <span className={styles.statNum} data-count data-to={s.value} data-suffix={s.suffix}>
                {s.value}{s.suffix}
              </span>
              <span className={styles.statLabel}>{s.label}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- Process ---------- */}
      <section className={styles.process}>
        <p className={styles.label} data-rise>Process</p>
        <h2 className={styles.sectionHeading} data-rise>How we work</h2>

        <ol className={styles.steps}>
          {steps.map((s, i) => (
            <li key={s.title} className={styles.row} data-row>
              <div className={styles.rule} data-line />
              <div className={styles.rowContent} data-content>
                <span className={styles.num}>{pad(i)}</span>
                <span className={styles.stepTitle}>{s.title}</span>
                <span className={styles.stepText}>{s.text}</span>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- Team ---------- */}
      <section className={styles.team}>
        <p className={styles.label} data-rise>The studio</p>
        <h2 className={styles.sectionHeading} data-rise>The people behind the rooms</h2>

        <div className={styles.teamGrid}>
          {team.map((m) => (
            <figure key={m.name} className={styles.member} data-shot>
              <div className={styles.frame} data-frame>
                <div className={styles.parallax} data-img>
                  <Image
                    src={m.image}
                    alt={m.alt}
                    fill
                    sizes="(min-width: 768px) 30vw, 100vw"
                    className={styles.img}
                  />
                </div>
              </div>
              <figcaption className={styles.memberCap} data-rise>
                <span className={styles.memberName}>{m.name}</span>
                <span className={styles.memberRole}>{m.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </article>
  );
}