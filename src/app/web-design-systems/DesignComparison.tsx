"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import styles from "./websites.module.css";

const film = "/design-previews/skill-comparison";

export default function DesignComparison() {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const userPaused = useRef(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const update = () => {
      if (!visible || motion.matches || userPaused.current) video.pause();
      else void video.play().catch(() => { /* Manual playback remains available. */ });
    };
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(video);
    motion.addEventListener("change", update);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", update);
      video.pause();
    };
  }, []);

  function toggle() {
    const video = ref.current;
    if (!video) return;
    userPaused.current = !video.paused;
    if (video.paused) void video.play().catch(() => setPlaying(false));
    else video.pause();
  }

  return (
    <figure className={styles.comparison}>
      <video ref={ref} width={1100} height={764} muted loop playsInline preload="none"
        poster={`${film}.webp`} aria-label="Website examples before and after applying a design skill"
        onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setFailed(true)}>
        <source src={`${film}.webm`} type="video/webm" />
        <source src={`${film}.mp4`} type="video/mp4" />
      </video>
      {!failed && <button type="button" className={styles.playback} onClick={toggle}
        aria-label={playing ? "Pause design comparison" : "Play design comparison"}>
        {playing ? <Pause size={15} fill="currentColor" aria-hidden /> : <Play size={15} fill="currentColor" aria-hidden />}
      </button>}
      <figcaption className="sr-only">
        Three illustrated comparisons start with the same generic layout. The Nike style puts a running shoe
        against bold type, the Apple style centers headphones with a finish picker, and the Figma style
        turns a design tool into a colorful interactive canvas.
      </figcaption>
    </figure>
  );
}
