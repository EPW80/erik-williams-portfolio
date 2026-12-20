"use client";

import Image from "next/image";
import { useEffect, useEffectEvent, useRef, useState, type PointerEvent } from "react";

type Point = { x: number; y: number };
type TimedPoint = { point: Point; time: number };

const initialView = { scale: 1, x: 0, y: 0 };
const tapDuration = 240;
const tapMovement = 10;
const doubleTapDelay = 320;
const doubleTapDistance = 32;
// Wheel deltas arrive in pixels from most devices; trackpad pinch arrives as small ctrl+wheel deltas.
const wheelSensitivity = 0.002;
const pinchSensitivity = 0.01;
const keyZoomStep = 1.25;
const keyPanStep = 0.1; // share of the viewport per arrow key press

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
  const viewportRef = useRef<HTMLDivElement>(null);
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

  function takeOverAnimation() {
    const animation = resetAnimation.current;
    const image = imageRef.current;
    if (animation?.playState === "running" && image) {
      // A new gesture takes over from the image's current animated position.
      const transform = new DOMMatrixReadOnly(getComputedStyle(image).transform);
      setView({ scale: transform.a, x: transform.e, y: transform.f });
      animation.cancel();
    }
  }

  // Zooms by a factor around a screen point (default: the viewport center), or pans when factor is 1.
  function zoomBy(factor: number, at?: Point, pan: Point = { x: 0, y: 0 }) {
    const viewport = viewportRef.current;
    if (!viewport) return;
    takeOverAnimation();
    const bounds = viewport.getBoundingClientRect();
    const point = at ?? { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 };
    setView((current) => zoomAround(current, bounds, current.scale * factor, point, { x: point.x + pan.x, y: point.y + pan.y }));
  }

  const handleWheel = useEffectEvent((event: WheelEvent) => {
    // Non-passive so trackpad pinch zooms the image instead of the page.
    event.preventDefault();
    const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? 400 : 1;
    const sensitivity = event.ctrlKey ? pinchSensitivity : wheelSensitivity;
    zoomBy(Math.exp(-event.deltaY * unit * sensitivity), { x: event.clientX, y: event.clientY });
  });

  const handleKey = useEffectEvent((event: KeyboardEvent) => {
    // Leave browser shortcuts (Ctrl/Cmd + and -) and Escape, which closes the dialog, alone.
    if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
    const viewport = viewportRef.current;
    const step = viewport ? keyPanStep * viewport.clientWidth : 0;
    const pans: Record<string, Point> = { ArrowLeft: { x: step, y: 0 }, ArrowRight: { x: -step, y: 0 }, ArrowUp: { x: 0, y: step }, ArrowDown: { x: 0, y: -step } };
    if (event.key === "+" || event.key === "=") zoomBy(keyZoomStep);
    else if (event.key === "-" || event.key === "_") zoomBy(1 / keyZoomStep);
    else if (event.key === "0" && isZoomed) resetZoom();
    else if (event.key in pans && isZoomed) zoomBy(1, undefined, pans[event.key]);
    else return;
    event.preventDefault();
  });

  useEffect(() => {
    const viewport = viewportRef.current;
    const dialog = viewport?.closest("dialog");
    if (!viewport || !dialog) return;
    const onWheel = (event: WheelEvent) => handleWheel(event);
    const onKey = (event: KeyboardEvent) => handleKey(event);
    viewport.addEventListener("wheel", onWheel, { passive: false });
    dialog.addEventListener("keydown", onKey);
    return () => {
      viewport.removeEventListener("wheel", onWheel);
      dialog.removeEventListener("keydown", onKey);
    };
  }, []);

  function startPointer(event: PointerEvent<HTMLDivElement>) {
    // Touch pinches and pans; a mouse or pen drags to pan and double-clicks to zoom.
    if (event.pointerType !== "touch" && event.button !== 0) return;
    takeOverAnimation();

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
        <p className="snapshot-lightbox-hint">
          <span className="snapshot-lightbox-hint-touch">Pinch or double-tap to zoom</span>
          <span className="snapshot-lightbox-hint-pointer">Scroll, double-click or press + or − to zoom</span>
        </p>
        <button className="snapshot-lightbox-reset" type="button" disabled={!isZoomed} onClick={resetZoom}>Reset Zoom</button>
        <button className="snapshot-lightbox-close" type="submit" ref={closeRef}>Close</button>
      </form>
      <div
        className="snapshot-lightbox-viewport"
        ref={viewportRef}
        data-zoomed={isZoomed}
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
