"use client";

import { useMotionValueEvent, useScroll } from "motion/react";
import { useRef, useState } from "react";
import { CropKey, FieldMap, STORY } from "./field-map";

/** The map stays in view while the steps scroll: beside them on large screens, below it on phones. */
export function ScrollStory() {
  const [step, setStep] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", () => {
    const line = innerHeight * (innerWidth >= 1024 ? 0.5 : 0.8);
    const passed = [...(list.current?.children ?? [])].filter((li) => li.getBoundingClientRect().top <= line).length;
    setStep(Math.max(0, passed - 1));
  });
  return (
    <div className="lg:grid lg:grid-cols-[1fr_1.35fr] lg:gap-16">
      <div className="sticky top-0 z-10 bg-forest-deep pt-24 pb-4 lg:top-28 lg:order-last lg:h-[calc(100vh-9rem)] lg:max-h-[46rem] lg:self-start lg:p-0">
        <div className="h-[40svh] overflow-hidden rounded-leaf lg:h-full"><FieldMap step={step} className="size-full" /></div>
        <div className="mt-3 flex items-center justify-between gap-4"><CropKey /><div aria-hidden className="flex gap-1.5 lg:hidden">{STORY.map((s, i) => <span key={s.name} className={`h-2 rounded-full transition-all duration-500 ${i === step ? "w-7 bg-sprout" : "w-2 bg-white/30"}`} />)}</div></div>
      </div>
      <ol ref={list}>
        {STORY.map((s, i) => (
          <li key={s.name} className="flex min-h-[62svh] flex-col justify-start pt-6 last:min-h-[42svh] lg:min-h-[72vh]! lg:justify-center lg:pt-0">
            <div className={`transition-opacity duration-500 ${step === i ? "" : "opacity-45"}`}>
              <div className="max-lg:flex max-lg:items-center max-lg:gap-4">
                <span className={`font-heading grid size-12 shrink-0 place-items-center rounded-leaf-sm text-2xl font-bold transition-colors duration-500 lg:size-14 ${step === i ? "bg-sprout text-forest-deep" : "bg-white/15 text-white"}`}>{i + 1}</span>
                <h3 className="font-heading text-2xl leading-tight font-bold sm:text-3xl lg:mt-6 lg:text-4xl">{s.title}</h3>
              </div>
              <p className="mt-3 max-w-[36ch] text-lg text-white/85 lg:text-xl">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
