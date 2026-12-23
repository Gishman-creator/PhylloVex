import Image from "next/image";
import { cn } from "@/lib/utils";
import { PHOTOS, type PhotoName } from "@/lib/photos";

export function Photo({ name, sizes = "(min-width: 1024px) 50vw, 100vw", className, imgClassName, priority, decorative }: { name: PhotoName; sizes?: string; className?: string; imgClassName?: string; priority?: boolean; decorative?: boolean }) {
  return (
    <span className={cn("relative block overflow-hidden bg-sage", className)}>
      <Image src={`/photos/${name}`} alt={decorative ? "" : PHOTOS[name].alt} fill sizes={sizes} preload={priority} className={cn("object-cover", imgClassName)} />
    </span>
  );
}
