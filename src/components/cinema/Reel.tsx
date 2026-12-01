import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { config } from "@/config/portfolio";
import Overlay from "./Overlay";
import { Label, LazyVideo, reducedMotion } from "./shared";

const { frameCount, framePath } = config.reel;
const clips = config.projects;
const NEEDED = Math.ceil(frameCount * 0.3);

/* Image sequence on a canvas: scrolling down plays it, scrolling up rewinds. */
function Sequence() {
  const root = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState(0);
  const still = reducedMotion();

  useLayoutEffect(() => {
    const images: HTMLImageElement[] = [];
    const view = canvas.current!;
    const context = view.getContext("2d")!;
    const state = { p: still ? 1 : 0 };
    const clamp = gsap.utils.clamp(0, 1);
    // each layer fades in and out between its "from" and "to" points
    const overlay = () => {
      root.current!.querySelectorAll<HTMLElement>(".layer").forEach((layer) => {
        const from = Number(layer.dataset.from);
        const to = Number(layer.dataset.to);
        // without animation only the last layer is shown
        const show = still ? Number(to > 1) : clamp(Math.min(state.p - from, to - state.p) / 0.045);
        layer.style.opacity = String(show);
        layer.style.visibility = show > 0 ? "visible" : "hidden";
        layer.style.setProperty("--hide", String(1 - show));
        layer.querySelectorAll<HTMLElement>(".float").forEach((el, i) => {
          el.style.translate = still ? "none" : `0 ${Math.sin(state.p * 40 + i * 1.7) * 7 + (1 - show) * (30 + i * 8)}px`;
        });
      });
    };

    // draws the wanted frame, or the closest one that has arrived
    const draw = () => {
      const wanted = Math.round(Math.min(1, state.p / 0.8) * (frameCount - 1));
      for (let step = 0; step < frameCount; step++) {
        const img = [images[wanted - step], images[wanted + step]].find((i) => i?.complete && i.naturalWidth);
        if (!img) continue;
        // fill the frame; on tall screens show more of the width
        const cover = Math.max(view.width / img.naturalWidth, view.height / img.naturalHeight);
        const contain = Math.min(view.width / img.naturalWidth, view.height / img.naturalHeight);
        const scale = view.width < view.height ? Math.min(cover, contain * 1.9) : cover;
        const w = img.naturalWidth * scale;
        const h = img.naturalHeight * scale;
        context.fillStyle = "#0c0a14";
        context.fillRect(0, 0, view.width, view.height);
        context.drawImage(img, (view.width - w) / 2, (view.height - h) / 2, w, h);
        return;
      }
    };
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio, 1.5);
      view.width = view.clientWidth * ratio;
      view.height = view.clientHeight * ratio;
      draw();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(view);

    // frames are only downloaded when the section gets close
    const loader = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        loader.disconnect();
        for (let i = 0; i < frameCount; i++) {
          const img = new Image();
          img.onload = img.onerror = () => {
            setLoaded((n) => n + 1);
            draw();
          };
          img.src = framePath(i + 1);
          images[i] = img;
        }
      },
      { rootMargin: "150% 0px" },
    );
    loader.observe(root.current!);

    overlay();
    const ctx = gsap.context(() => {
      if (still) return;
      const timeline = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: "top top", end: () => `+=${window.innerHeight * 4}`, pin: true, scrub: 0.6, invalidateOnRefresh: true },
      });
      timeline.to(state, {
        p: 1,
        duration: 1,
        ease: "none",
        onUpdate: () => {
          draw();
          overlay();
        },
      }, 0);
      timeline.fromTo(frame.current, { scale: 0.6, borderRadius: 40 }, { scale: 1, borderRadius: 0, duration: 0.16, ease: "power1.inOut" }, 0);
    }, root);

    return () => {
      ctx.revert();
      observer.disconnect();
      loader.disconnect();
    };
  }, [still]);

  const percent = Math.min(100, Math.round((loaded / NEEDED) * 100));

  return (
    <section ref={root} className="relative h-screen overflow-hidden bg-night pt-16" aria-label="Video of me at my desk, seen from back to front">
      <div ref={frame} className="glow-frame relative h-full w-full overflow-hidden bg-[#0c0a14]" style={still ? undefined : { transform: "scale(0.6)", borderRadius: 40 }}>
        <canvas ref={canvas} className="h-full w-full" />
        <Overlay />
        {percent < 100 && (
          <div className="absolute inset-0 grid place-content-center gap-4 bg-night text-center" role="status">
            <span className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-line border-t-accent" />
            <span className="font-mono text-xs tracking-[0.3em] text-body">LOADING {percent}%</span>
          </div>
        )}
      </div>
    </section>
  );
}

function Carousel() {
  const [at, setAt] = useState(0);
  const [visible, setVisible] = useState(false);
  const root = useRef<HTMLElement>(null);
  const count = clips.length;
  const move = (d: number) => setAt((v) => (v + d + count) % count);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "200px" });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={root} id="work" className="overflow-hidden bg-alt py-24 md:py-32">
      <div className="wrap text-center">
        <Label>Projects</Label>
        <h2 className="title">Things I have <span className="gradient">built.</span></h2>
      </div>
      <div className="reel mt-14">
        {clips.map((clip, i) => {
          // position relative to the centre, wrapping around both ends
          const offset = ((i - at + count + Math.floor(count / 2)) % count) - Math.floor(count / 2);
          return (
            <button key={clip.title} className="reel-item" onClick={() => setAt(i)} aria-label={clip.title} aria-current={offset === 0} style={{ transform: `translateX(${offset * 78}%) scale(${1 - Math.abs(offset) * 0.18}) rotateY(${offset * -16}deg)`, opacity: 1 - Math.abs(offset) * 0.35, zIndex: 10 - Math.abs(offset) }}>
              {clip.video && clip.poster ? (
                visible && <LazyVideo src={clip.video} poster={clip.poster} title={clip.title} play={offset === 0} />
              ) : (
                <span className="art">
                  <span className="gradient font-display text-2xl font-extrabold md:text-4xl">E-Commerce</span>
                  <span className="font-mono text-xs">React → Spring Boot → MySQL</span>
                </span>
              )}
            </button>
          );
        })}
      </div>
      <div className="wrap mt-8 min-h-[190px] max-w-2xl text-center" aria-live="polite">
        <h3 className="font-display text-lg font-bold text-ink md:text-xl">{clips[at].title}</h3>
        <p className="mt-2 text-sm">{clips[at].text}</p>
        <ul className="mt-4 flex flex-wrap justify-center gap-2">
          {clips[at].tags.map((t) => <li key={t} className="tag">{t}</li>)}
        </ul>
        <div className="mt-4 flex justify-center gap-5 text-sm font-semibold">
          {clips[at].demo && <a className="link text-accent" href={clips[at].demo} target="_blank" rel="noreferrer">Live demo ↗</a>}
          {clips[at].code && <a className="link text-ink" href={clips[at].code} target="_blank" rel="noreferrer">Source code ↗</a>}
        </div>
      </div>
      <div className="mt-5 flex items-center justify-center gap-6">
        <button className="arrow" onClick={() => move(-1)} aria-label="Previous video">←</button>
        <span className="font-mono text-sm text-body">{String(at + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</span>
        <button className="arrow" onClick={() => move(1)} aria-label="Next video">→</button>
      </div>
    </section>
  );
}

export default function Reel() {
  return (
    <>
      <Sequence />
      <Carousel />
    </>
  );
}
