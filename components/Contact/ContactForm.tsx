"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import styles from "./Contact.module.css";

// Set in .env.local and in Vercel (see section 5). NEXT_PUBLIC_ makes it readable in the browser.
const ENDPOINT = process.env.NEXT_PUBLIC_FORM_ENDPOINT;

const projectTypes = ["Residential", "Hospitality", "Workplace", "Joinery only"];
const budgets = ["Under $25k", "$25k – $75k", "$75k – $200k", "$200k +"];

type Status = "idle" | "sending" | "sent" | "error";

export default function ContactForm() {
  const box = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [firstName, setFirstName] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); // stop the browser's own page-reloading submit
    if (status === "sending") return;

    // FormData reads every named field, so there is no per-field state to maintain
    const data = new FormData(e.currentTarget);

    // Spam trap: people never see this hidden field, bots fill it in
    if (data.get("_gotcha")) {
      setStatus("sent"); // pretend it worked so the bot learns nothing
      return;
    }

    setFirstName(String(data.get("name") ?? "").trim().split(" ")[0]);
    setStatus("sending");

    try {
      if (!ENDPOINT) {
        // No form service connected yet. Only fake success while developing.
        if (process.env.NODE_ENV !== "development") throw new Error("No form endpoint set");
        console.warn("NEXT_PUBLIC_FORM_ENDPOINT is not set: simulating a successful send.");
        await new Promise((r) => setTimeout(r, 900));
      } else {
        const res = await fetch(ENDPOINT, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: data,
        });
        if (!res.ok) throw new Error(`Form service replied ${res.status}`);
      }
      setStatus("sent");
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  }

  // When the thank-you panel replaces the form, animate it in and scroll to it
  useEffect(() => {
    if (status !== "sent" || !box.current) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-sent]", {
        autoAlpha: 0, y: 24, duration: 1, ease: "power3.out", stagger: 0.12,
      });
    }, box);

    ScrollTrigger.refresh(); // the page just got shorter, so re-measure
    getLenis()?.scrollTo(box.current, { offset: -140, duration: 1.2 });

    return () => ctx.revert();
  }, [status]);

  return (
    <div ref={box} className={styles.formWrap}>
      {status === "sent" ? (
        <div className={styles.sent} role="status">
          <p className={styles.label} data-sent>Message received</p>
          <h2 className={styles.sentTitle} data-sent>
            Thank you{firstName ? `, ${firstName}` : ""}.
          </h2>
          <p className={styles.sentText} data-sent>
            We read every enquiry ourselves and will reply within two working days.
          </p>
          <button
            type="button"
            className={styles.again}
            data-sent
            onClick={() => setStatus("idle")}
          >
            Send another enquiry
          </button>
        </div>
      ) : (
        <form className={styles.form} onSubmit={onSubmit} aria-busy={status === "sending"}>
          <div className={styles.pair}>
            <div className={styles.field} data-rise>
              <label htmlFor="name">Full name</label>
              <input id="name" name="name" type="text" autoComplete="name" required />
            </div>
            <div className={styles.field} data-rise>
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" autoComplete="email" required />
            </div>
          </div>

          <div className={styles.pair}>
            <div className={styles.field} data-rise>
              <label htmlFor="phone">Phone (optional)</label>
              <input id="phone" name="phone" type="tel" autoComplete="tel" />
            </div>
            <div className={styles.field} data-rise>
              <label htmlFor="location">Project location</label>
              <input id="location" name="location" type="text" placeholder="City or district" />
            </div>
          </div>

          <fieldset className={styles.group} data-rise>
            <legend>Project type</legend>
            <div className={styles.chips}>
              {projectTypes.map((t) => (
                <label key={t} className={styles.chip}>
                  <input type="radio" name="project_type" value={t} required />
                  <span>{t}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className={styles.group} data-rise>
            <legend>Budget (optional)</legend>
            <div className={styles.chips}>
              {budgets.map((b) => (
                <label key={b} className={styles.chip}>
                  <input type="radio" name="budget" value={b} />
                  <span>{b}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className={styles.field} data-rise>
            <label htmlFor="message">About the project</label>
            <textarea
              id="message"
              name="message"
              rows={4}
              placeholder="The space, the timeline, anything you already love."
            />
          </div>

          <label className={styles.consent} data-rise>
            <input type="checkbox" name="consent" required />
            <span>I agree to Atelier contacting me about this enquiry.</span>
          </label>

          {/* honeypot: hidden from people, visible to bots */}
          <input
            type="text"
            name="_gotcha"
            tabIndex={-1}
            autoComplete="off"
            className={styles.trap}
            aria-hidden="true"
          />

          {status === "error" && (
            <p className={styles.error} role="alert">
              Something went wrong, and your message was not sent. Please try
              again, or email us at hello@atelier.studio.
            </p>
          )}

          <button type="submit" className={styles.submit} disabled={status === "sending"} data-rise>
            {status === "sending" ? "Sending…" : "Send enquiry"} <span>→</span>
          </button>
        </form>
      )}
    </div>
  );
}