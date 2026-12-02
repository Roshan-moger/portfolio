import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import type { ScrollTrigger } from "gsap/ScrollTrigger";
import { config } from "@/config/portfolio";
import { createFrames } from "./frames";
import Overlay from "./Overlay";
import { Label, LazyVideo, reducedMotion, scrollToY } from "./shared";

const { frameCount, framePath, still: stillPhoto } = config.reel;
const clips = config.projects;
const NEEDED = Math.ceil(frameCount * 0.3);

// middle of each scene, as a share of the pinned scroll: where a swipe on a phone lands
const ends = [...config.reel.scenes.map((s) => (s.from + s.to) / 2), (config.reel.finale.from + 1.06) / 2];
const SWIPE = 30; // smallest finger movement, in pixels, that counts as a swipe
const STEP = 0.9; // seconds to play from one scene to the next

/* Image sequence on a canvas: scrolling down plays it, scrolling up rewinds. */
function Sequence() {
  const root = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(0);
  const still = reducedMotion();

  useLayoutEffect(() => {
    const view = canvas.current!;
    const context = view.getContext("2d", { alpha: false })!;
    const state = { p: still ? 1 : 0 };
    let drawn: ImageBitmap | null = null;
    let focused = -1;
    let asked = 0;
    // one redraw per screen refresh is enough, however often it is requested
    const request = () => {
      if (!asked) asked = requestAnimationFrame(draw);
    };
    const frames = createFrames((i) => framePath(i + 1), frameCount, (done) => setLoaded(Math.min(done, NEEDED)), request);
    const clamp = gsap.utils.clamp(0, 1);
    // each layer fades in and out between its "from" and "to" points
    const layers = Array.from(root.current!.querySelectorAll<HTMLElement>(".layer"), (el) => ({
      el,
      from: Number(el.dataset.from),
      to: Number(el.dataset.to),
      floats: Array.from(el.querySelectorAll<HTMLElement>(".float")),
      shown: -1,
    }));
    const overlay = () => {
      // the sharp photo takes over just as the last video frame is reached
      photo.current!.style.opacity = String(clamp((state.p - 0.78) / 0.05));
      layers.forEach((layer) => {
        // without animation only the last layer is shown
        const show = still ? Number(layer.to > 1) : clamp(Math.min(state.p - layer.from, layer.to - state.p) / 0.045);
        // hidden layers and unchanged layers cost nothing
        if (show === layer.shown) return;
        layer.shown = show;
        layer.el.style.opacity = String(show);
        layer.el.style.visibility = show > 0 ? "visible" : "hidden";
        layer.el.style.setProperty("--hide", String(1 - show));
        layer.floats.forEach((el, i) => (el.style.translate = `0 ${(1 - show) * (30 + i * 8)}px`));
      });
    };

    function draw() {
      asked = 0;
      // the camera arrives at the front at 80% of the scroll
      const wanted = Math.round(Math.min(1, state.p / 0.8) * (frameCount - 1));
      if (wanted !== focused) frames.focus((focused = wanted));
      const picture = frames.get(wanted);
      if (!picture || picture === drawn) return;
      drawn = picture;
      // fill the frame; on tall screens show more of the width
      const cover = Math.max(view.width / picture.width, view.height / picture.height);
      const contain = Math.min(view.width / picture.width, view.height / picture.height);
      const scale = view.width < view.height ? Math.min(cover, contain * 1.9) : cover;
      const w = Math.round(picture.width * scale);
      const h = Math.round(picture.height * scale);
      const x = Math.round((view.width - w) / 2);
      const y = Math.round((view.height - h) / 2);
      // only clear when the picture leaves parts of the frame empty
      if (x > 0 || y > 0) {
        context.fillStyle = "#0c0a14";
        context.fillRect(0, 0, view.width, view.height);
      }
      context.drawImage(picture, x, y, w, h);
    }

    const resize = () => {
      // place the photo exactly where the video frames are drawn
      const cw = view.clientWidth;
      const ch = view.clientHeight;
      const fill = Math.max(cw / 16, ch / 9);
      const unit = cw < ch ? Math.min(fill, Math.min(cw / 16, ch / 9) * 1.9) : fill;
      Object.assign(photo.current!.style, { width: `${16 * unit}px`, height: `${9 * unit}px`, left: `${(cw - 16 * unit) / 2}px`, top: `${(ch - 9 * unit) / 2}px` });

      // never use more canvas pixels than the pictures can fill
      const limit = view.clientWidth < view.clientHeight ? 1.25 : Math.max(1, 1280 / view.clientWidth);
      const ratio = Math.min(window.devicePixelRatio, limit);
      const w = Math.round(view.clientWidth * ratio);
      const h = Math.round(view.clientHeight * ratio);
      if (view.width === w && view.height === h) return;
      view.width = w;
      view.height = h;
      drawn = null;
      request();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(view);

    // frames are only downloaded when the section gets close
    const loader = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        loader.disconnect();
        frames.start();
      },
      { rootMargin: "200% 0px" },
    );
    loader.observe(root.current!);

    overlay();
    // phones: one swipe plays the video to the next scene
    const phone = window.innerWidth < 768 && !still;
    const section = root.current!;
    let pin: ScrollTrigger | undefined;
    let startY = 0;
    let busyUntil = 0;
    const touchStart = (e: TouchEvent) => (startY = e.touches[0].clientY);
    const touchEnd = (e: TouchEvent) => {
      const moved = startY - e.changedTouches[0].clientY;
      if (!pin || Math.abs(moved) < SWIPE || performance.now() < busyUntil) return;
      const forward = moved > 0;
      const here = window.scrollY;
      const stops = ends.map((p) => Math.round(pin!.start + (pin!.end - pin!.start) * p));
      const next = forward ? stops.find((y) => y > here + 20) : stops.reverse().find((y) => y < here - 20);
      // past the first or last scene the swipe leaves the video
      const target = next ?? (forward ? pin.end + window.innerHeight : pin.start - window.innerHeight);
      busyUntil = performance.now() + STEP * 1000;
      scrollToY(target, STEP);
    };
    if (phone) {
      section.style.touchAction = "pinch-zoom";
      section.addEventListener("touchstart", touchStart, { passive: true });
      section.addEventListener("touchend", touchEnd, { passive: true });
    }

    const ctx = gsap.context(() => {
      if (still) return;
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: () => `+=${window.innerHeight * 4}`,
          pin: true,
          scrub: 0.25,
          invalidateOnRefresh: true,
          // arriving with momentum settles on the nearest scene
          snap: phone ? { snapTo: ends, directional: false, inertia: false, delay: 0.05, duration: { min: 0.3, max: 0.7 }, ease: "power1.inOut" } : undefined,
        },
      });
      pin = timeline.scrollTrigger;
      timeline.to(state, {
        p: 1,
        duration: 1,
        ease: "none",
        onUpdate: () => {
          request();
          overlay();
        },
      }, 0);
      timeline.fromTo(frame.current, { scale: 0.6, borderRadius: 40 }, { scale: 1, borderRadius: 0, duration: 0.16, ease: "power1.inOut" }, 0);
    }, root);

    return () => {
      ctx.revert();
      section.removeEventListener("touchstart", touchStart);
      section.removeEventListener("touchend", touchEnd);
      cancelAnimationFrame(asked);
      frames.dispose();
      observer.disconnect();
      loader.disconnect();
    };
  }, [still]);

  const percent = Math.min(100, Math.round((loaded / NEEDED) * 100));

  return (
    <section ref={root} className="relative h-screen overflow-hidden bg-night pt-16" aria-label="Video of me at my desk, seen from back to front">
      <div ref={frame} className="glow-frame relative h-full w-full overflow-hidden bg-[#0c0a14]" style={still ? undefined : { transform: "scale(0.6)", borderRadius: 40 }}>
        <canvas ref={canvas} className="h-full w-full" />
        <img ref={photo} src={stillPhoto} alt="" loading="lazy" decoding="async" className="pointer-events-none absolute max-w-none opacity-0" />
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
