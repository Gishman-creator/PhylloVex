import type { ReactNode } from "react";
import { Parallax, Reveal } from "@/components/motion";
import { Photo } from "@/components/photo";
import type { PhotoName } from "@/lib/photos";

export function PageIntro({ title, children, photo, position = "object-center" }: { title: string; children: ReactNode; photo: PhotoName; position?: string }) {
  return (
    <section className="px-3 pt-24 pb-3 sm:pt-28">
      <div className="grid gap-3 lg:grid-cols-[1.35fr_1fr]">
        <div className="flex min-h-[21rem] flex-col justify-end rounded-leaf bg-mist px-5 pt-12 pb-10 sm:min-h-[30rem] sm:px-10 sm:pb-12 xl:pl-[max(2.5rem,calc((100vw-80rem)/2+1rem))]">
          <Reveal><h1 className="max-w-[13ch] text-[clamp(2.7rem,6vw,5.2rem)] leading-[0.98] font-bold text-forest-deep">{title}</h1><div className="mt-5 max-w-[48ch] text-lg text-muted-foreground sm:text-xl">{children}</div></Reveal>
        </div>
        <Parallax className="relative min-h-72 rounded-leaf"><Photo name={photo} priority sizes="(min-width: 1024px) 45vw, 100vw" className="size-full" imgClassName={position} /></Parallax>
      </div>
    </section>
  );
}
