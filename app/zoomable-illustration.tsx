"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";

type Point = { x: number; y: number };
type TimedPoint = { point: Point; time: number };

const initialView = { scale: 1, x: 0, y: 0 };
const tapDuration = 240;
const tapMovement = 10;
const doubleTapDelay = 320;
const doubleTapDistance = 32;

function imageTransform({ x, y, scale }: typeof initialView) {
  return `translate(${x}px, ${y}px) scale(${scale})`;
}

function pointDistance(first: Point, second: Point) {
  return Math.hypot(first.x - second.x, first.y - second.y);
}

function gesture(points: Iterable<Point>) {
  const [first, second] = Array.from(points);
  if (!second) return { center: first, distance: 1 };

  return {
    center: { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 },
    distance: Math.max(1, pointDistance(first, second)),
  };
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function zoomAround(view: typeof initialView, bounds: DOMRectReadOnly, nextScale: number, before: Point, after: Point) {
  const scale = clamp(nextScale, 1, 4);
  const ratio = scale / view.scale;
  const centerX = bounds.left + bounds.width / 2;
  const centerY = bounds.top + bounds.height / 2;
  const limitX = bounds.width * (scale - 1) / 2;
  const limitY = bounds.height * (scale - 1) / 2;
  // Keep the point under the gesture in place as the image scales.
  const x = after.x - centerX - (before.x - centerX - view.x) * ratio;
  const y = after.y - centerY - (before.y - centerY - view.y) * ratio;

  return { scale, x: clamp(x, -limitX, limitX), y: clamp(y, -limitY, limitY) };
}

export function ZoomableIllustration({ src, alt }: { src: string; alt: string }) {
  const pointers = useRef(new Map<number, Point>());
  const tapStart = useRef<TimedPoint | null>(null);
  const lastTap = useRef<TimedPoint | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const resetAnimation = useRef<Animation | null>(null);
  const [view, setView] = useState(initialView);
  const isZoomed = view.scale > 1;

  function resetZoom() {
    pointers.current.clear();
    tapStart.current = null;
    lastTap.current = null;

    const image = imageRef.current;
    if (image && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      resetAnimation.current = image.animate(
        [{ transform: imageTransform(view) }, { transform: imageTransform(initialView) }],
        { duration: 280, easing: "ease-out" },
      );
    }

    setView(initialView);
    closeRef.current?.focus({ preventScroll: true });
  }

  function startPointer(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "touch") return;

    const animation = resetAnimation.current;
    const image = imageRef.current;
    if (animation?.playState === "running" && image) {
      // A new gesture takes over from the image's current animated position.
      const transform = new DOMMatrixReadOnly(getComputedStyle(image).transform);
      setView({ scale: transform.a, x: transform.e, y: transform.f });
      animation.cancel();
    }

    const point = { x: event.clientX, y: event.clientY };
    if (pointers.current.size === 0) {
      tapStart.current = { point, time: event.timeStamp };
    } else {
      tapStart.current = null;
      lastTap.current = null;
    }
    pointers.current.set(event.pointerId, point);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function movePointer(event: PointerEvent<HTMLDivElement>) {
    const active = pointers.current;
    if (!active.has(event.pointerId)) return;

    const point = { x: event.clientX, y: event.clientY };
    if (tapStart.current && pointDistance(tapStart.current.point, point) > tapMovement) {
      tapStart.current = null;
      lastTap.current = null;
    }

    const before = gesture(active.values());
    active.set(event.pointerId, point);
    const after = gesture(active.values());
    const bounds = event.currentTarget.getBoundingClientRect();

    setView((current) => zoomAround(current, bounds, current.scale * after.distance / before.distance, before.center, after.center));
  }

  function endPointer(event: PointerEvent<HTMLDivElement>) {
    if (!pointers.current.delete(event.pointerId)) return;

    const start = tapStart.current;
    tapStart.current = null;
    const point = { x: event.clientX, y: event.clientY };
    const time = event.timeStamp;
    if (!start || time - start.time > tapDuration || pointDistance(start.point, point) > tapMovement) {
      lastTap.current = null;
      return;
    }

    const previous = lastTap.current;
    if (!previous || time - previous.time > doubleTapDelay || pointDistance(previous.point, point) > doubleTapDistance) {
      lastTap.current = { point, time };
      return;
    }

    lastTap.current = null;
    const bounds = event.currentTarget.getBoundingClientRect();
    setView((current) => current.scale > 1 ? initialView : zoomAround(current, bounds, 2, point, point));
  }

  function cancelPointer(event: PointerEvent<HTMLDivElement>) {
    if (!pointers.current.delete(event.pointerId)) return;

    tapStart.current = null;
    lastTap.current = null;
  }

  return (
    <>
      <form className="snapshot-lightbox-controls" data-zoomed={isZoomed} method="dialog">
        <p className="snapshot-lightbox-hint">Pinch or double-tap to zoom</p>
        <button className="snapshot-lightbox-reset" type="button" disabled={!isZoomed} onClick={resetZoom}>Reset Zoom</button>
        <button className="snapshot-lightbox-close" type="submit" ref={closeRef}>Close</button>
      </form>
      <div
        className="snapshot-lightbox-viewport"
        onPointerDown={startPointer}
        onPointerMove={movePointer}
        onPointerUp={endPointer}
        onPointerCancel={cancelPointer}
        onLostPointerCapture={cancelPointer}
      >
        <Image
          className="snapshot-lightbox-image"
          ref={imageRef}
          src={src}
          alt={alt}
          width={1280}
          height={853}
          unoptimized
          draggable={false}
          style={{ transform: imageTransform(view) }}
        />
      </div>
    </>
  );
}
