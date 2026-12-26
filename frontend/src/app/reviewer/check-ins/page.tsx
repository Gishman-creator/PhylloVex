import type { Metadata } from "next";
import { Answers } from "@/components/dash/answers";
import { FollowUps } from "@/components/dash/follow-ups";
import { DashTitle } from "@/components/dash/shell";

export const metadata: Metadata = { title: "Check-ins" };

export default function Page() {
  return (
    <>
      <DashTitle title="Check-ins">Seven days after a warning, farmers answer one question: has the spread stopped?</DashTitle>
      <h2 className="mb-4 text-2xl font-bold">Farmers who need help</h2>
      <FollowUps />
      <h2 className="mt-10 mb-4 text-2xl font-bold">Answers so far</h2>
      <Answers />
    </>
  );
}
