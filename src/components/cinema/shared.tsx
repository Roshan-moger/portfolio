import { ReactNode, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { config } from "@/config/portfolio";

gsap.registerPlugin(ScrollTrigger);
// the phone address bar showing and hiding must not re-measure the whole page
ScrollTrigger.config({ ignoreMobileResize: true });

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let lenis: Lenis | null = null;
let locked = false;

/* Holds the page still, used while the loader is showing. */
export function setScrollLock(value: boolean) {
  locked = value;
  document.documentElement.style.overflow = value ? "hidden" : "";
  if (value) lenis?.stop();
  else lenis?.start();
}

/* Smooth scrolling, driven by the same clock as the GSAP animations. */
export function useSmoothScroll() {
  useEffect(() => {
    if (reducedMotion()) return;
    lenis = new Lenis({ lerp: 0.14 });
    if (locked) lenis.stop();
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis?.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => {
      gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = null;
    };
  }, []);
}

/* Animated scroll to a position; further input waits until it arrives. */
export function scrollToY(y: number, seconds: number) {
  if (lenis) lenis.scrollTo(y, { duration: seconds, lock: true });
  else window.scrollTo({ top: y, behavior: "smooth" });
}

export function goTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.4 });
  else el.scrollIntoView();
}

export const Label = ({ children }: { children: ReactNode }) => <p className="label">{children}</p>;

export const Hero = () => (
  <div className="flex h-full w-full flex-col items-center justify-center px-5 text-center">
    <Label>{config.role}</Label>
    <h1 className="mt-6 font-display text-[length:clamp(1.7rem,8vw,2.1rem)] md:text-[length:clamp(2.1rem,6.4vw,5.6rem)] font-extrabold leading-[1.08] tracking-tight text-ink">
      {config.hero.lineOne}
      <br />
      {config.hero.lineTwo} <span className="gradient">{config.hero.accent}</span>
    </h1>
    <p className="mt-6 max-w-xl text-base text-body md:text-lg">{config.hero.subtitle}</p>
    <div className="mt-9 flex flex-wrap justify-center gap-3">
      <button className="btn btn-primary" onClick={() => goTo("contact")}>Hire me →</button>
      <button className="btn btn-dark" onClick={() => goTo("work")}>View projects ↓</button>
    </div>
  </div>
);

/* Looping preview that downloads only when near the screen and pauses when it leaves. */
export const LazyVideo = ({ src, poster, title, play = true }: { src: string; poster: string; title: string; play?: boolean }) => {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current!;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && play && !reducedMotion()) {
          if (!video.getAttribute("src")) video.src = src;
          video.play().catch(() => {});
        } else video.pause();
      },
      { threshold: 0.2 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, [src, play]);
  return <video ref={ref} poster={poster} muted loop playsInline preload="none" aria-label={`${title} preview`} className="h-full w-full object-cover" />;
};
