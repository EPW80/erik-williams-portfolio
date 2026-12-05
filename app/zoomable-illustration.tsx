"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";

type Point = { x: number; y: number };

const initialView = { scale: 1, x: 0, y: 0 };

function gesture(points: Iterable<Point>) {
  const [first, second] = Array.from(points);
  if (!second) return { center: first, distance: 1 };

  return {
    center: { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 },
    distance: Math.max(1, Math.hypot(first.x - second.x, first.y - second.y)),
  };
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function ZoomableIllustration({ src, alt }: { src: string; alt: string }) {
  const pointers = useRef(new Map<number, Point>());
  const [view, setView] = useState(initialView);

  function startPointer(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "touch" || pointers.current.size >= 2) return;

    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function movePointer(event: PointerEvent<HTMLDivElement>) {
    const active = pointers.current;
    if (!active.has(event.pointerId)) return;

    const before = gesture(active.values());
    active.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const after = gesture(active.values());
    const bounds = event.currentTarget.getBoundingClientRect();
    const centerX = bounds.left + bounds.width / 2;
    const centerY = bounds.top + bounds.height / 2;

    setView((current) => {
      const scale = clamp(current.scale * after.distance / before.distance, 1, 4);
      const ratio = scale / current.scale;
      const limitX = bounds.width * (scale - 1) / 2;
      const limitY = bounds.height * (scale - 1) / 2;
      // Keep the point under the gesture in place as the image scales.
      const x = after.center.x - centerX - (before.center.x - centerX - current.x) * ratio;
      const y = after.center.y - centerY - (before.center.y - centerY - current.y) * ratio;

      return { scale, x: clamp(x, -limitX, limitX), y: clamp(y, -limitY, limitY) };
    });
  }

  function endPointer(event: PointerEvent<HTMLDivElement>) {
    pointers.current.delete(event.pointerId);
  }

  return (
    <div
      className="snapshot-lightbox-viewport"
      onPointerDown={startPointer}
      onPointerMove={movePointer}
      onPointerUp={endPointer}
      onPointerCancel={endPointer}
      onLostPointerCapture={endPointer}
    >
      <Image
        className="snapshot-lightbox-image"
        src={src}
        alt={alt}
        width={1280}
        height={853}
        unoptimized
        draggable={false}
        style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
      />
    </div>
  );
}
