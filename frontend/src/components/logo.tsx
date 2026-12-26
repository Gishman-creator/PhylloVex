type MarkProps = { className?: string; mono?: boolean };

/** Logo no. 8, "Interlocking / Dual leaf", redrawn as vector shapes. */
export function Mark({ className = "h-9 w-auto", mono = false }: MarkProps) {
  const c = mono ? ["currentColor", "currentColor", "currentColor"] : ["#2A7246", "#1F5631", "#738B3D"];
  return (
    <svg viewBox="100 36 800 920" className={className} aria-hidden="true">
      <path fill={c[0]} d="M500 42C565 92 648 127 753 148C648 199 556 285 500 380C437 271 339 194 244 148C337 133 436 93 500 42Z" />
      <path fill={c[1]} d="M136 160C337 230 499 382 507 610C512 648 493 704 499 726C380 647 277 517 224 358C246 548 347 682 480 782C438 811 397 838 343 854C147 707 59 442 136 160Z" />
      <path fill={c[2]} d="M865 160C933 400 896 771 498 950C454 925 434 918 391 889C594 827 772 582 774 380C739 509 637 658 551 726C577 631 569 535 529 446C601 307 700 224 865 160Z" />
    </svg>
  );
}

export function Logo({ mono = false, className = "" }: MarkProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Mark mono={mono} className="h-9 w-auto shrink-0" />
      <span className="font-heading text-[1.45rem] font-bold leading-none">PhylloVex</span>
    </span>
  );
}
