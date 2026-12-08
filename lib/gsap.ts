import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Plugins must be registered once, and only in the browser.
// Next.js also renders on the server, where `window` doesn't exist.
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export { gsap, ScrollTrigger };