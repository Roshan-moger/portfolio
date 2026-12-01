/* Opening screen: shows real loading progress, then lifts to reveal the laptop. */
import { useEffect, useState } from "react";
import { config } from "@/config/portfolio";
import { reducedMotion, setScrollLock } from "./shared";

const MINIMUM = reducedMotion() ? 0 : 1800; // so the animation is not just a flash
const LIMIT = 9000; // never keep a visitor waiting longer than this

export default function Loader() {
  const [percent, setPercent] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    let frame = 0;
    let finished = false;
    let ready = 0;
    history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    setScrollLock(true);

    // what the first screens need: fonts, the laptop model and the first few video frames
    const { framePath, frameCount } = config.reel;
    const images = Array.from({ length: Math.ceil(frameCount * 0.08) }, (_, i) => {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = img.onerror = resolve;
        img.src = framePath(i + 1);
      });
    });
    const jobs: Promise<unknown>[] = [document.fonts.ready, import("./laptop"), ...images];
    jobs.forEach((job) => job.catch(() => {}).finally(() => ready++));

    const start = performance.now();
    let shown = 0;
    const step = (now: number) => {
      const time = now - start;
      const loaded = time > LIMIT ? 1 : ready / jobs.length;
      const target = Math.min(loaded, MINIMUM ? time / MINIMUM : 1);
      shown += (target - shown) * 0.18;
      if (target === 1 && shown > 0.995) shown = 1;
      setPercent(Math.round(shown * 100));
      if (shown < 1) frame = requestAnimationFrame(step);
      else if (!finished) {
        finished = true;
        setLeaving(true);
        setScrollLock(false);
      }
    };
    frame = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(frame);
      setScrollLock(false);
    };
  }, []);

  // remove it once the exit animation has had time to finish
  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => setGone(true), 1000);
    return () => clearTimeout(timer);
  }, [leaving]);

  if (gone) return null;

  return (
    <div className={`loader ${leaving ? "loader-leave" : ""}`} role="status" aria-label={`Loading ${percent}%`}>
      <div className="loader-badge">
        <span>{config.initials}</span>
      </div>
      <p className="mt-8 font-display text-xl font-bold text-white md:text-2xl">{config.name}</p>
      <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.35em] text-indigo-200">{config.role}</p>
      <div className="loader-track">
        <div style={{ transform: `scaleX(${percent / 100})` }} />
      </div>
      <p className="mt-4 font-mono text-sm tabular-nums text-indigo-100">{percent}%</p>
    </div>
  );
}
