import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { Download } from "lucide-react";
import { config } from "@/config/portfolio";
import { goTo } from "./shared";

export default function Navbar() {
  const bar = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    let max = 0;
    let asked = 0;
    const update = () => {
      asked = 0;
      bar.current!.style.transform = `scaleX(${max > 0 ? gsap.utils.clamp(0, 1, window.scrollY / max) : 0})`;
    };
    const request = () => {
      if (!asked) asked = requestAnimationFrame(update);
    };
    // the page height is measured only when it changes, not on every scroll
    const observer = new ResizeObserver(() => {
      max = document.documentElement.scrollHeight - window.innerHeight;
      request();
    });
    observer.observe(document.body);
    window.addEventListener("scroll", request, { passive: true });
    return () => {
      cancelAnimationFrame(asked);
      observer.disconnect();
      window.removeEventListener("scroll", request);
    };
  }, []);

  return (
    <header className="site-nav fixed inset-x-0 top-0 z-50 border-b border-line/60 bg-night/95">
      <div ref={bar} className="absolute inset-x-0 top-0 h-[3px] origin-left bg-gradient-to-r from-accent to-accent2" style={{ transform: "scaleX(0)" }} />
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8">
        <button onClick={() => goTo("top")} className="font-display text-lg font-extrabold" aria-label={`${config.name}, back to top`}>
          <span className="logo gradient">{config.initials}</span>
        </button>
        <div className="flex items-center gap-2 md:gap-3">
          <a href={config.resume} download className="btn btn-dark !px-4 !py-2"><Download className="h-4 w-4" /> Resume</a>
          <button onClick={() => goTo("contact")} className="btn btn-primary !px-5 !py-2">Hire me</button>
        </div>
      </div>
    </header>
  );
}
