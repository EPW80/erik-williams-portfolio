"use client";

import Image from "next/image";
import { useRef, useState, type MouseEvent } from "react";
import { ZoomableIllustration } from "./zoomable-illustration";

export function ProjectIllustration({ src, alt }: { src: string; alt: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLAnchorElement>(null);
  const [lightboxSession, setLightboxSession] = useState(0);

  function openLightbox(event: MouseEvent<HTMLAnchorElement>) {
    const dialog = dialogRef.current;
    if (!dialog || typeof dialog.showModal !== "function" || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    dialog.showModal();
  }

  function closeOutsideImage(event: MouseEvent<HTMLDialogElement>) {
    if (event.target instanceof Element && !event.target.closest(".snapshot-lightbox-viewport, .snapshot-lightbox-close")) {
      event.currentTarget.close();
    }
  }

  function resetLightbox() {
    setLightboxSession((session) => session + 1);
    triggerRef.current?.focus({ preventScroll: true });
  }

  return (
    <figure className="detail-snapshot">
      <a className="detail-snapshot-link" href={src} ref={triggerRef} onClick={openLightbox}>
        <Image className="detail-art" src={src} alt={alt} width={1280} height={853} unoptimized />
        <span className="detail-snapshot-action mono">View full size <span aria-hidden="true">↗</span></span>
      </a>
      <figcaption className="mono muted">Concept illustration</figcaption>
      <dialog
        className="snapshot-lightbox"
        aria-label="Full-size concept illustration"
        ref={dialogRef}
        onClick={closeOutsideImage}
        onClose={resetLightbox}
      >
        <form className="snapshot-lightbox-controls" method="dialog">
          <p className="snapshot-lightbox-hint">Pinch or double-tap to zoom</p>
          <button className="snapshot-lightbox-close" type="submit">Close</button>
        </form>
        <ZoomableIllustration key={lightboxSession} src={src} alt={alt} />
      </dialog>
    </figure>
  );
}
