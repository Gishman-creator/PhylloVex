"use client";

import Image from "next/image";
import { Check, CircleDashed, Hammer } from "lucide-react";
import { motion, Reveal } from "@/components/motion";
import { cn } from "@/lib/utils";

const SCREENS = [
  { id: "warnings", alt: "Warnings screen: fall armyworm confirmed 2 km away", place: "max-sm:hidden sm:mt-24" },
  { id: "home", alt: "Home screen of the phone app, with a large button to check a plant", place: "relative z-10" },
  { id: "result", alt: "Answer screen: this may be fall armyworm, and the app is 88% sure", place: "mt-16 sm:mt-24" },
];
const DONE = ["Interface design for all main screens", "Onboarding: language, crops and location", "Screens for photo diagnosis and treatment", "Screens for outbreak alerts and offline mode"];
const NEXT = ["Camera integration", "AI model to detect pests and diseases", "Connection to the backend and reviewers", "Push notifications and SMS alerts", "Kinyarwanda and French translations"];

/** The farmers' app is not ready yet, so this says what works and what doesn't. */
export function PhoneApp() {
  return (
    <div className="overflow-hidden rounded-leaf bg-sprout text-forest-deep">
      <div className="wrap grid gap-12 pt-14 sm:pt-20 lg:grid-cols-[1fr_1.25fr] lg:gap-10">
        <Reveal className="lg:pb-20">
          <p className="inline-flex items-center gap-2 rounded-leaf-xs bg-forest-deep px-3.5 py-2 font-semibold text-white"><Hammer className="size-5 text-sprout" aria-hidden />Under development</p>
          <h2 className="h-section mt-5 max-w-[12ch]">The farmers’ phone app is on its way</h2>
          <p className="mt-5 max-w-[42ch] text-lg">You can’t download it yet, but we have made good progress. Here is how it looks today.</p>
          <div className="mt-8 grid gap-7 sm:grid-cols-2">
            <List title="Done" items={DONE} icon={Check} />
            <List title="Still to do" items={NEXT} icon={CircleDashed} />
          </div>
        </Reveal>
        <div>
          <p className="mb-5 text-center font-medium lg:text-right">Real screens from the app, with sample data</p>
          <div className="flex items-start justify-center gap-3 pb-14 sm:gap-5 sm:pb-20">
            {SCREENS.map((s, i) => (
              <motion.div key={s.id} initial={{ opacity: 0, y: 90 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.9, delay: i * 0.12 }} className={cn("w-1/2 max-w-64 rounded-[1.9rem] bg-forest-deep p-1.5 shadow-[0_40px_60px_-30px_rgb(20_41_28/0.65)] sm:w-1/3 sm:p-2", s.place)}>
                <Image loader={({ src, width }) => `${src}-${width <= 640 ? 640 : 1600}.webp`} src={`/screens/app-${s.id}`} alt={s.alt} width={1170} height={2532} sizes="(min-width: 640px) 256px, 50vw" className="block h-auto w-full rounded-[1.55rem]" />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function List({ title, items, icon: Icon }: { title: string; items: string[]; icon: typeof Check }) {
  return <div><h3 className="text-xl font-bold">{title}</h3><ul className="mt-3 grid gap-2.5">{items.map((t) => <li key={t} className="flex items-start gap-2.5"><Icon className="mt-0.5 size-5 shrink-0" strokeWidth={2.5} aria-hidden />{t}</li>)}</ul></div>;
}
