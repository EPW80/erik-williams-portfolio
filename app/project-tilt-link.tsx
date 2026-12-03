"use client";

import Link from "next/link";
import type { PointerEvent, ReactNode } from "react";

const maxTilt = 6;

function tiltAngle(offset: number, size: number) {
  const position = Math.max(0, Math.min(1, offset / size));
  return (position * 2 - 1) * maxTilt;
}

function trackPointer(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== "mouse") return;

  const frame = event.currentTarget;
  const bounds = frame.getBoundingClientRect();
  const pitch = -tiltAngle(event.clientY - bounds.top, bounds.height);
  const yaw = tiltAngle(event.clientX - bounds.left, bounds.width);

  frame.style.setProperty("--tilt-x", `${pitch}deg`);
  frame.style.setProperty("--tilt-y", `${yaw}deg`);
}

function resetTilt({ currentTarget }: PointerEvent<HTMLDivElement>) {
  currentTarget.style.removeProperty("--tilt-x");
  currentTarget.style.removeProperty("--tilt-y");
}

export function ProjectTiltLink({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  return (
    <div className="project-tilt-frame" onPointerMove={trackPointer} onPointerLeave={resetTilt} onPointerCancel={resetTilt}>
      <Link className={className} href={href} prefetch={false}>{children}</Link>
    </div>
  );
}
