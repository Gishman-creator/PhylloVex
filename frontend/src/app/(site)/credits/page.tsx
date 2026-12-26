import type { Metadata } from "next";
import { Photo } from "@/components/photo";
import { Card, CardContent } from "@/components/ui/card";
import { PHOTOS, type PhotoName } from "@/lib/photos";

export const metadata: Metadata = { title: "Photo credits" };

const LICENCES: Record<string, string> = {
  "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
  "CC BY 3.0 PL": "https://creativecommons.org/licenses/by/3.0/pl/",
  CC0: "https://creativecommons.org/publicdomain/zero/1.0/",
};

export default function Page() {
  return (
    <section className="wrap pt-36 pb-16 sm:pt-44">
      <h1 className="text-[clamp(2.6rem,5.6vw,4.4rem)] leading-none font-bold text-forest-deep">Photo credits</h1>
      <p className="mt-5 max-w-[62ch] text-lg text-muted-foreground">Thank you to the people who share their photos. We resized them and sometimes crop or blur them on screen. The people and places pictured have no connection to PhylloVex.</p>
      <p className="mt-3 max-w-[62ch] text-lg text-muted-foreground">Maps come from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="font-semibold text-forest underline underline-offset-4">OpenStreetMap contributors</a>. The Huye and Gisagara borders come from Open Data Rwanda (2012), through <a href="https://www.geoboundaries.org" target="_blank" rel="noreferrer" className="font-semibold text-forest underline underline-offset-4">geoBoundaries</a>, CC BY 4.0. We simplified them. World outlines are from Natural Earth, and Kenya’s county names from the RCMRD GeoPortal through geoBoundaries. Both are public domain.</p>
      <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {(Object.keys(PHOTOS) as PhotoName[]).map((n) => {
          const p = PHOTOS[n];
          return <li key={n}><Card size="sm" className="h-full gap-4 pt-0"><Photo name={n} sizes="(min-width: 1024px) 33vw, 100vw" className="h-52" /><CardContent><p className="font-semibold">{p.by}</p><p className="text-muted-foreground">{p.licence}. <a href={p.href} target="_blank" rel="noreferrer" className="font-semibold text-forest underline underline-offset-4">View original</a></p>{LICENCES[p.licence] && <a href={LICENCES[p.licence]} target="_blank" rel="noreferrer" className="text-sm text-muted-foreground underline underline-offset-4">Read the licence</a>}</CardContent></Card></li>;
        })}
      </ul>
    </section>
  );
}
