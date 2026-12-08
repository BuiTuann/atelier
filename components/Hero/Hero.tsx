"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import SplitType from "split-type";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { services } from "@/components/Stuff/services";
import styles from "./Hero.module.css";

const pad = (n: number) => String(n + 1).padStart(2, "0");
const OPEN = "inset(0% 0% 0% 0%)"; // fully visible

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  // Buttons call this. The real function is created inside the effect below.
  const goRef = useRef<(dir: 1 | -1) => void>(() => {});
  const [active, setActive] = useState(0); // only used for the counter + aria

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    const total = services.length;
    let current = 0;
    let busy = true; // locked until the intro finishes, so clicks can't stack
    let cancelled = false;
    let ctx: gsap.Context | undefined;
    const splits: SplitType[] = [];

    // ---------- autoplay state ----------
    const DELAY = 1; // seconds each slide stays before moving on
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let autoplay: gsap.core.Tween | undefined; // the pending countdown
    let hovering = false; // mouse is over the hero
    let inView = true;    // hero is on screen
    let queueNext = () => {}; // real version is assigned once fonts are ready

    setActive(0);

    // Wait for fonts: splitting before they load measures wrong line breaks.
    document.fonts.ready.then(() => {
      if (cancelled) return;

      // ---------- 1. Collect elements ----------
      const slides = Array.from(el.querySelectorAll<HTMLElement>("[data-slide]"));
      const medias = Array.from(el.querySelectorAll<HTMLElement>("[data-media]"));
      const infos = Array.from(el.querySelectorAll<HTMLElement>("[data-info]"));
      const headline = el.querySelector<HTMLElement>("[data-headline]")!;
      const stage = el.querySelector<HTMLElement>("[data-stage]")!;
      const bar = el.querySelector<HTMLElement>("[data-bar]")!;
      const ui = el.querySelectorAll<HTMLElement>("[data-ui]");
      const allFades = el.querySelectorAll<HTMLElement>("[data-fade]");
      const allWords = el.querySelectorAll<HTMLElement>(
        "[data-headline] .word, [data-info] .word"
      );

      const wordsOf = (n: HTMLElement) => n.querySelectorAll<HTMLElement>(".word");
      const fadesOf = (n: HTMLElement) => n.querySelectorAll<HTMLElement>("[data-fade]");

      // ---------- 2. Split text into lines and words ----------
      el.querySelectorAll<HTMLElement>("[data-split]").forEach((node) => {
        splits.push(new SplitType(node, { types: "lines,words" }));
      });

      // ---------- 3. Slide change ----------
      const go = (dir: 1 | -1) => {
        if (busy) return;
        busy = true;
        autoplay?.kill();
        const from = current;
        const to = (from + dir + total) % total; // wraps 5 → 1 and 1 → 5
        current = to;
        setActive(to);

        // Incoming slide waits fully clipped, on the side it will enter from.
        // inset(top right bottom left): left 100% = hidden, entering from the right.
        gsap.set(slides[to], {
          autoAlpha: 1,
          zIndex: 2,
          clipPath: dir === 1 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)",
        });
        gsap.set(slides[from], { zIndex: 1 });
        gsap.set(infos[to], { autoAlpha: 1 });

        gsap
          .timeline({
            defaults: { duration: 1.3, ease: "power4.inOut" },
            onComplete: () => {
              // tidy the slide we left so it's ready for next time
              gsap.set(slides[from], { autoAlpha: 0 });
              gsap.set(medias[from], { clearProps: "transform" });
              gsap.set(infos[from], { autoAlpha: 0 });
              gsap.set(wordsOf(infos[from]), { yPercent: 110 });
              gsap.set(fadesOf(infos[from]), { autoAlpha: 0, y: 16 });
              busy = false;
              queueNext()
            },
          })
          // the wipe
          .to(slides[to], { clipPath: OPEN }, 0)
          // image inside drifts and settles (parallax feeling)
          .fromTo(medias[to], { scale: 1.3, xPercent: dir * 10 }, { scale: 1, xPercent: 0 }, 0)
          .to(medias[from], { scale: 1.15, xPercent: dir * -6 }, 0)
          // old service text leaves upward
          .to(wordsOf(infos[from]), { yPercent: -110, duration: 0.7, ease: "power3.in", stagger: 0.03 }, 0)
          .to(fadesOf(infos[from]), { autoAlpha: 0, y: -10, duration: 0.5, ease: "power2.in" }, 0)
          // new service text rises in
          .fromTo(wordsOf(infos[to]), { yPercent: 110 }, { yPercent: 0, duration: 1.1, ease: "power4.out", stagger: 0.06 }, 0.6)
          .fromTo(fadesOf(infos[to]), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.1 }, 0.8)
          // progress line grows to the new position
          .to(bar, { scaleX: (to + 1) / total }, 0);
      };
      // ---------- Autoplay ----------
      queueNext = () => {
        autoplay?.kill(); // never have two countdowns at once
        if (reduceMotion || hovering || !inView || document.hidden || busy) return;
        // goRef.current wraps go() in the GSAP context, so cleanup still works
        autoplay = gsap.delayedCall(DELAY, () => goRef.current(1));
      };
      // ---------- 4. Starting states + intro ----------
      ctx = gsap.context(() => {
        gsap.set(slides, { autoAlpha: 0, zIndex: 0 });
        gsap.set(slides[0], { autoAlpha: 1, zIndex: 2, clipPath: "inset(100% 0% 0% 0%)" });
        gsap.set(infos, { autoAlpha: 0 });
        gsap.set(infos[0], { autoAlpha: 1 });
        gsap.set(allWords, { yPercent: 110 }); // pushed below their line masks
        gsap.set(allFades, { autoAlpha: 0, y: 16 });
        gsap.set(ui, { autoAlpha: 0, y: 20 });
        gsap.set(bar, { scaleX: 1 / total, transformOrigin: "left center" });
        gsap.set(el, { visibility: "visible" }); // everything is ready, show it

        gsap
          .timeline({
            defaults: { ease: "power4.inOut" },
            onComplete: () => { busy = false; queueNext(); },
          })
          // first photo wipes up from the bottom while zooming out
          .to(slides[0], { clipPath: OPEN, duration: 1.6 })
          .fromTo(medias[0], { scale: 1.5 }, { scale: 1, duration: 2.4, ease: "power3.out" }, 0)
          // headline, then service text, then controls
          .to(wordsOf(headline), { yPercent: 0, duration: 1.4, ease: "power4.out", stagger: 0.12 }, 0.9)
          .to(wordsOf(infos[0]), { yPercent: 0, duration: 1.2, ease: "power4.out", stagger: 0.06 }, 1.4)
          .to(fadesOf(infos[0]), { autoAlpha: 1, y: 0, duration: 1, ease: "power3.out", stagger: 0.12 }, 1.6)
          .to(ui, { autoAlpha: 1, y: 0, duration: 1, ease: "power3.out", stagger: 0.08 }, 1.9);

        // scroll parallax: the image layer moves slower than the page
        gsap.to(stage, {
          yPercent: 13,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
        });
                // pause autoplay when the hero is scrolled out of view
        ScrollTrigger.create({
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => {
            inView = self.isActive;
            if (inView) queueNext();
            else autoplay?.kill();
          },
        });
      }, el);

      // Run go() inside the GSAP context so its tweens are cleaned up too.
      goRef.current = (dir) => ctx?.add(() => go(dir));
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goRef.current(1);
      if (e.key === "ArrowLeft") goRef.current(-1);
    };
        // Pause while a mouse is over the hero. Only for mouse pointers: on touch
    // screens "leave" events may never fire and autoplay would stay stuck.
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      hovering = true;
      autoplay?.kill();
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      hovering = false;
      queueNext();
    };
    // Pause when the visitor switches to another browser tab
    const onVisibility = () => (document.hidden ? autoplay?.kill() : queueNext());

    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("keydown", onKey);

    return () => {
      cancelled = true;
      autoplay?.kill(); // ← NEW
      window.removeEventListener("keydown", onKey);
      el.removeEventListener("pointerenter", onEnter);      // ← NEW
      el.removeEventListener("pointerleave", onLeave);      // ← NEW
      document.removeEventListener("visibilitychange", onVisibility); // ← NEW
      ctx?.revert();
      splits.forEach((s) => s.revert());
    };
  }, []);

  return (
    <section
      ref={root}
      className={styles.hero}
      aria-roledescription="carousel"
      aria-label="Our services"
    >
      {/* Image layer */}
      <div className={styles.stage} data-stage>
        {services.map((s, i) => (
          <div key={s.id} className={styles.slide} data-slide aria-hidden={i !== active}>
            <div className={styles.media} data-media>
              <Image
                src={s.image}
                alt={s.alt}
                fill
                sizes="100vw"
                className={styles.img}
                priority={i === 0}
                loading={i === 0 ? undefined : "eager"}
              />
            </div>
            <div className={styles.shade} />
          </div>
        ))}
      </div>

      {/* Text + controls layer */}
      <div className={styles.content}>
        <div className={styles.row}>
          <h1 className={styles.headline} data-headline data-split>
            Rooms that hold you.
          </h1>

          <div className={styles.infos}>
            {services.map((s, i) => (
              <article key={s.id} className={styles.info} data-info aria-hidden={i !== active}>
                <p className={styles.kicker} data-fade>Service {pad(i)}</p>
                <h2 className={styles.title} data-split>{s.title}</h2>
                <p className={styles.text} data-fade>{s.text}</p>
                <a className={styles.cta} href={s.href} data-fade>Explore service</a>
              </article>
            ))}
          </div>
        </div>

        <div className={styles.controls}>
          <button className={`${styles.btn} ${styles.prev}`} data-ui onClick={() => goRef.current(-1)} aria-label="Previous service">
            <span>←</span> Prev
          </button>

          <div className={styles.track} data-ui>
            <div className={styles.bar} data-bar />
          </div>

          <p className={styles.count} data-ui>
            {pad(active)} / {pad(services.length - 1)}
          </p>

          <button className={`${styles.btn} ${styles.next}`} data-ui onClick={() => goRef.current(1)} aria-label="Next service">
            Next <span>→</span>
          </button>
        </div>
      </div>
    </section>
  );
}