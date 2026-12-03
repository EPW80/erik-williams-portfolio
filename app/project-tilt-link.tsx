"use client";

import Link from "next/link";
import type { PointerEvent, ReactNode } from "react";

const maxTilt = 6;

function pointerPosition(offset: number, size: number) {
  return Math.max(0, Math.min(1, offset / size));
}

function trackPointer(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== "mouse") return;

  const frame = event.currentTarget;
  const bounds = frame.getBoundingClientRect();
  const x = pointerPosition(event.clientX - bounds.left, bounds.width);
  const y = pointerPosition(event.clientY - bounds.top, bounds.height);

  frame.style.setProperty("--tilt-x", `${(1 - y * 2) * maxTilt}deg`);
  frame.style.setProperty("--tilt-y", `${(x * 2 - 1) * maxTilt}deg`);
  frame.style.setProperty("--glow-x", `${x * 100}%`);
  frame.style.setProperty("--glow-y", `${y * 100}%`);
  frame.style.setProperty("--glow-opacity", "1");
}

function resetPointer({ currentTarget }: PointerEvent<HTMLDivElement>) {
  currentTarget.style.removeProperty("--tilt-x");
  currentTarget.style.removeProperty("--tilt-y");
  currentTarget.style.removeProperty("--glow-opacity");
}

export function ProjectTiltLink({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  return (
    <div className="project-tilt-frame" onPointerMove={trackPointer} onPointerLeave={resetPointer} onPointerCancel={resetPointer}>
      <Link className={className} href={href} prefetch={false}>{children}</Link>
    </div>
  );
}
