"use client";

import { useEffect, useRef } from "react";
import SplitType from "split-type";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import ContactForm from "./ContactForm";
import styles from "./Contact.module.css";

export default function Contact() {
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
        gsap.from(split!.words, {
          yPercent: 110, duration: 1.4, ease: "power4.out", stagger: 0.1, delay: 0.5,
        });
        gsap.set(heading, { visibility: "visible" });
        gsap.from("[data-intro]", {
          autoAlpha: 0, y: 20, duration: 1, ease: "power3.out", delay: 0.9,
        });

        // the contact details and every form field fade up as they enter
        gsap.utils.toArray<HTMLElement>("[data-rise]").forEach((node) => {
          gsap.from(node, {
            autoAlpha: 0, y: 28, duration: 1, ease: "power3.out",
            scrollTrigger: { trigger: node, start: "top 92%" },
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
    <section ref={root} className={styles.page}>
      <header className={styles.head}>
        <p className={styles.label} data-intro>Contact</p>
        <h1 className={styles.heading} data-heading>Tell us about your space.</h1>
      </header>

      <div className={styles.grid}>
        <aside className={styles.details}>
          <div data-rise>
            <h2 className={styles.dTitle}>Studio</h2>
            <p>12 Example Street<br />Hoan Kiem, Hanoi<br />Vietnam</p>
          </div>
          <div data-rise>
            <h2 className={styles.dTitle}>Email</h2>
            <a href="mailto:hello@atelier.studio">hello@atelier.studio</a>
          </div>
          <div data-rise>
            <h2 className={styles.dTitle}>Phone</h2>
            <a href="tel:+84000000000">+84 000 000 000</a>
          </div>
          <div data-rise>
            <h2 className={styles.dTitle}>Hours</h2>
            <p>Monday to Friday<br />9:00 to 18:00</p>
          </div>
        </aside>

        <ContactForm />
      </div>
    </section>
  );
}