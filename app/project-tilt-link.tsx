"use client";

import Link from "next/link";
import type { PointerEvent, ReactNode } from "react";

const maxTilt = 4;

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
  frame.style.setProperty("--card-hover", "1");
}

function resetPointer({ currentTarget }: PointerEvent<HTMLDivElement>) {
  currentTarget.style.removeProperty("--tilt-x");
  currentTarget.style.removeProperty("--tilt-y");
  currentTarget.style.removeProperty("--card-hover");
}

export function ProjectTiltLink({ href, className, action, children }: {
  href: string;
  className: "feature-card" | "project-row";
  action?: ReactNode;
  children: ReactNode;
}) {
  const projectLink = <Link className={className} href={href} prefetch={false}>{children}</Link>;

  return (
    <div className="project-tilt-frame" onPointerEnter={trackPointer} onPointerMove={trackPointer} onPointerLeave={resetPointer} onPointerCancel={resetPointer}>
      {action ? <div className={`${className}-surface`}>{projectLink}{action}</div> : projectLink}
    </div>
  );
}
