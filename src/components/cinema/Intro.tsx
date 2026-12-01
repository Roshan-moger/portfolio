import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Hero, reducedMotion } from "./shared";

/*
 * Pinned laptop animation that hands over to the real hero below it.
 * The hero is pulled up by one screen height, so at the end of the pin it
 * sits exactly where the zoomed laptop screen was.
 */
export default function Intro() {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const sweep = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLDivElement>(null);
  const horizon = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLElement>(null);
  const [animated, setAnimated] = useState(() => !reducedMotion());

  useLayoutEffect(() => {
    if (!animated) return;
    const heroEl = hero.current!;
    let cancelled = false;
    let cleanup = () => {};
    const el = stage.current!;
    const mobile = window.innerWidth < 768;

    // the pin is created at once so that the triggers further down measure correctly
    const state = { p: 0 };
    let draw = () => {};
    const handOver = (done: boolean) => {
      document.documentElement.toggleAttribute("data-dark-intro", !done);
      hero.current!.style.visibility = done ? "visible" : "hidden";
      el.style.visibility = done ? "hidden" : "visible";
    };
    const tween = gsap.to(state, {
      p: 1,
      ease: "none",
      onUpdate: () => draw(),
      scrollTrigger: {
        trigger: el,
        start: "top top",
        end: () => `+=${window.innerHeight * (mobile ? 1.8 : 3)}`,
        pin: true,
        scrub: 0.4,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        refreshPriority: 10,
        onUpdate: (self) => handOver(self.progress >= 0.999),
        onRefresh: (self) => handOver(self.progress >= 0.999),
      },
    });
    handOver(tween.scrollTrigger!.progress >= 0.999);

    import("./laptop")
      .then(({ createLaptop, quadMatrix }) => {
        if (cancelled) return;
        const laptop = createLaptop(canvas.current!, mobile);
        const content = panel.current!.querySelector<HTMLElement>(":scope > div")!;
        let contentHeight = 1;
        draw = () => {
          const p = state.p;
          const { quad, trim } = laptop.render(p);
          const w = el.clientWidth;
          const h = el.clientHeight;
          panel.current!.style.transform = quadMatrix(w, h, quad);
          panel.current!.style.clipPath = `inset(${trim.y}px ${trim.x}px)`;
          // shrink the text while the screen is shorter than it, then grow to full size
          // and while the zooming screen is wider than the window, so nothing is cut off
          const tooWide = w / (quad[1].x - quad[0].x);
          content.style.transform = `scale(${Math.min(1, tooWide, ((h - trim.y * 2) * 0.9) / contentHeight)})`;
          panel.current!.style.opacity = String(gsap.utils.clamp(0, 1, (p - 0.38) / 0.17));
          sweep.current!.style.transform = `translateX(${gsap.utils.mapRange(0.38, 0.66, -160, 260, p)}%) skewX(-20deg)`;
          sweep.current!.style.opacity = p > 0.38 && p < 0.66 ? "1" : "0";
          canvas.current!.style.opacity = String(1 - gsap.utils.clamp(0, 1, (p - 0.84) / 0.14));
          hint.current!.style.opacity = p < 0.04 ? "1" : "0";
          // switch the navigation to its light style once the bright screen reaches it
          document.documentElement.toggleAttribute("data-dark-intro", p < 0.84);
          horizon.current!.style.opacity = String(1 - gsap.utils.clamp(0, 1, (p - 0.62) / 0.16));
        };
        const resize = () => {
          laptop.resize(el.clientWidth, el.clientHeight);
          const first = content.firstElementChild as HTMLElement;
          const last = content.lastElementChild as HTMLElement;
          contentHeight = last.offsetTop + last.offsetHeight - first.offsetTop;
          draw();
        };
        resize();
        const observer = new ResizeObserver(resize);
        observer.observe(el);
        cleanup = () => {
          observer.disconnect();
          laptop.dispose();
        };
      })
      // without WebGL, show the hero straight away
      .catch(() => !cancelled && setAnimated(false));

    return () => {
      cancelled = true;
      cleanup();
      tween.scrollTrigger?.kill(true);
      tween.kill();
      heroEl.style.visibility = "visible";
      document.documentElement.removeAttribute("data-dark-intro");
      ScrollTrigger.refresh();
    };
  }, [animated]);

  return (
    <div id="top">
      {animated && (
        <div className="relative z-10">
          <div ref={stage} className="pointer-events-none intro-sky relative h-screen w-full overflow-hidden">
            <div ref={horizon} className="horizon" aria-hidden />
            <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden />
            <div ref={panel} className="hero-bg absolute left-0 top-0 h-full w-full origin-top-left overflow-hidden opacity-0" aria-hidden {...{ inert: "" }}>
              <Hero />
              <div ref={sweep} className="sweep" />
            </div>
            <div ref={hint} className="absolute inset-x-0 bottom-8 transition-opacity">
              <p className="animate-pulse text-center font-mono text-xs uppercase tracking-[0.5em] text-white">Scroll ↓</p>
            </div>
          </div>
        </div>
      )}
      <section ref={hero} id="home" className={`hero-bg relative h-screen min-h-[560px] ${animated ? "-mt-[100vh]" : ""}`}>
        <Hero />
      </section>
    </div>
  );
}
