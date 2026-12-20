"use client";

import { useEffect, useRef } from "react";

const seenKey = "portfolio-intro-seen";

export function PortfolioIntro() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  function playIntro() {
    const dialog = dialogRef.current!;
    const video = videoRef.current!;
    if (dialog.open || !dialog.showModal) return;

    dialog.showModal();
    video.muted = true;
    video.play().catch(() => dialog.close());
  }

  useEffect(() => {
    const dialog = dialogRef.current!;
    const video = videoRef.current!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const close = () => dialog.close();
    let timeout: number;
    let reveal: Animation | undefined;

    function resetTimeout() {
      window.clearTimeout(timeout);
      timeout = window.setTimeout(close, 3000);
    }

    function stop() {
      window.clearTimeout(timeout);
      reveal?.cancel();
      reveal = undefined;
      video.pause();
      video.currentTime = 0;
      dialog.style.removeProperty("--progress");
      dialog.style.removeProperty("--white");
    }

    function update() {
      if (!dialog.open || !video.duration) return;
      resetTimeout();
      const remaining = video.duration - video.currentTime;
      dialog.style.setProperty("--progress", String(video.currentTime / video.duration));
      // Extend the clip’s white ending across the entire viewport.
      const white = motion.matches ? 0 : Math.max(0, Math.min(1, (1.95 - remaining) / 1.4));
      dialog.style.setProperty("--white", String(white));
    }

    function finish() {
      if (!dialog.open || motion.matches) return close();
      dialog.style.setProperty("--white", "1");
      reveal = dialog.animate([{ opacity: 1 }, { opacity: 0 }], {
        delay: 100,
        duration: 850,
        easing: "ease-in-out",
        fill: "forwards",
      });
      reveal.onfinish = close;
    }

    dialog.addEventListener("close", stop);
    video.addEventListener("play", resetTimeout);
    video.addEventListener("ended", finish);
    video.addEventListener("timeupdate", update);
    motion.addEventListener("change", close);

    if (!motion.matches && !location.hash && window.scrollY === 0) {
      try {
        if (!sessionStorage.getItem(seenKey)) {
          sessionStorage.setItem(seenKey, "1");
          playIntro();
        }
      } catch {
        // Keep playback manual if the browser disallows session storage.
      }
    }

    return () => {
      window.clearTimeout(timeout);
      dialog.removeEventListener("close", stop);
      reveal?.cancel();
      video.removeEventListener("play", resetTimeout);
      video.removeEventListener("ended", finish);
      video.removeEventListener("timeupdate", update);
      motion.removeEventListener("change", close);
    };
  }, []);

  return (
    <>
      <button className="intro-play mono" type="button" onClick={playIntro} aria-haspopup="dialog">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
          <path d="M2 1 11 6 2 11Z" />
        </svg>
        Play intro
      </button>
      <dialog className="intro" ref={dialogRef} aria-label="Erik Williams portfolio intro">
        <video
          ref={videoRef}
          src="/videos/sculpture-spin-wave-zoom-white.mp4"
          poster="/art/hero.webp"
          preload="none"
          playsInline
          muted
          aria-hidden="true"
          onError={() => dialogRef.current?.close()}
        />
        <div className="intro-caption">
          <div>
            <p className="intro-name">Erik Williams<span>.</span></p>
            <p className="intro-role">Full-Stack &amp; Backend Software Engineer</p>
          </div>
          <button className="intro-skip mono" type="button" onClick={() => dialogRef.current?.close()}>
            Skip intro <span aria-hidden="true">→</span>
          </button>
        </div>
      </dialog>
    </>
  );
}
