import type { Metadata } from "next";
import { Commissioner } from "next/font/google";
import { MotionRoot } from "@/components/motion";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

const commissioner = Commissioner({
  variable: "--font-commissioner",
  subsets: ["latin", "latin-ext"],
  axes: ["FLAR", "VOLM"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "PhylloVex: crop pest warnings, neighbour to neighbour", template: "%s | PhylloVex" },
  description:
    "PhylloVex is a planned phone app and web dashboard. Farmers photograph sick crops, trained reviewers confirm the problem, and nearby farmers growing the same crop are warned.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={commissioner.variable}>
      <body className="min-h-dvh font-sans antialiased">
        <noscript><style>{`[style*="opacity:0"]{opacity:1!important;transform:none!important}`}</style></noscript>
        <MotionRoot><TooltipProvider delayDuration={200}>{children}</TooltipProvider></MotionRoot>
        <Toaster position="top-center" offset={{ top: 84 }} mobileOffset={{ top: 76 }} />
      </body>
    </html>
  );
}
