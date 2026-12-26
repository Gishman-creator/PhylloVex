import Image from "next/image";
import { cn } from "@/lib/utils";
import { PHOTOS, type PhotoName } from "@/lib/photos";

/** Our own photos by name, or a photo a farmer sent, by its file name. */
export function Photo({ name, sizes = "(min-width: 1024px) 50vw, 100vw", className, imgClassName, priority, decorative }: { name: PhotoName | (string & {}); sizes?: string; className?: string; imgClassName?: string; priority?: boolean; decorative?: boolean }) {
  const ours = PHOTOS[name as PhotoName];
  return (
    <span className={cn("relative block overflow-hidden bg-sage", className)}>
      {ours
        ? <Image src={`/photos/${name}`} alt={decorative ? "" : ours.alt} fill sizes={sizes} preload={priority} className={cn("object-cover", imgClassName)} />
        // eslint-disable-next-line @next/next/no-img-element -- private photos need the reviewer's sign-in, which the image resizer doesn't have
        : <img src={`/api/files/${encodeURIComponent(name)}`} alt={decorative ? "" : "Photo sent by a farmer"} loading="lazy" className={cn("absolute inset-0 size-full object-cover", imgClassName)} />}
    </span>
  );
}
