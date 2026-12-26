"use client";

import { animate, motion, MotionConfig, useInView, useMotionValue, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";

export const EASE = [0.2, 0.8, 0.2, 1] as const;

export function MotionRoot({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user" transition={{ duration: 0.7, ease: EASE }}>{children}</MotionConfig>;
}

/** Slides content up once as it enters the screen. */
export function Reveal({ children, delay = 0, y = 36, className }: { children: ReactNode; delay?: number; y?: number; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.8, ease: EASE, delay }}>
      {children}
    </motion.div>
  );
}

export function CountUp({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const last = useRef(0);
  const seen = useInView(ref, { once: true });
  const still = useReducedMotion();
  useEffect(() => {
    if (!seen || !ref.current) return;
    const el = ref.current;
    if (still) { el.textContent = String(value); last.current = value; return; }
    const run = animate(last.current, value, { duration: 0.9, ease: EASE, onUpdate: (v) => { el.textContent = String(Math.round(v)); } });
    last.current = value;
    return () => run.stop();
  }, [seen, value, still]);
  return <><span ref={ref} aria-hidden className={className}>0</span><span className="sr-only">{value}</span></>;
}

/** Photo drifts slightly slower than the page. */
export function Parallax({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-7%", "7%"]);
  return <div ref={ref} className={`overflow-hidden ${className ?? ""}`}><motion.div style={{ y }} className="absolute -inset-y-[9%] inset-x-0">{children}</motion.div></div>;
}

/** Leans back, then straightens as it scrolls into view. */
export function Straighten({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [16, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.93, 1]);
  return <div ref={ref} style={{ perspective: 1400 }}><motion.div style={{ rotateX, scale, transformOrigin: "50% 0%" }}>{children}</motion.div></div>;
}

export { motion, useMotionValue };
