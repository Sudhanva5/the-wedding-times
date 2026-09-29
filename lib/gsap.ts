"use client";

// Register GSAP plugins once for the whole client bundle.
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Physics2DPlugin } from "gsap/Physics2DPlugin";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, Physics2DPlugin);

// Don't re-measure the page each time a phone's address bar slides in or out (that makes it jump mid-scroll).
if (typeof window !== "undefined") ScrollTrigger.config({ ignoreMobileResize: true });

/** Phones and tablets: momentum scrolling, no hover. */
export const isTouch = () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export { gsap, useGSAP, ScrollTrigger, SplitText };
