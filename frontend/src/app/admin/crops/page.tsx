import type { Metadata } from "next";
import { CropPacks } from "@/components/dash/crop-packs";
import { PhotoSorter } from "@/components/dash/photo-sorter";
import { DashTitle } from "@/components/dash/shell";

export const metadata: Metadata = { title: "Crops and pests" };

export default function Page() {
  return (
    <>
      <DashTitle title="Crops and pests">Each crop has a small pack that a farmer’s phone can download and use offline.</DashTitle>
      <CropPacks />
      <h2 className="mt-12 text-2xl font-bold sm:text-3xl">Photos that could improve recognition</h2>
      <p className="mt-1.5 mb-3 max-w-[65ch] text-muted-foreground">Reviewers have reviewed these. Keep clear, correctly named photos and leave out the rest.</p>
      <PhotoSorter />
    </>
  );
}
