/* Experience as an open, readable story: company on the left, what I did on the right. */
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { Boxes, BrainCircuit, CheckCircle2, Cloud, FileCode2, GraduationCap, LucideIcon, MonitorSmartphone, Network, ShieldCheck, Zap } from "lucide-react";
import { config } from "@/config/portfolio";
import { Label, reducedMotion } from "./shared";

const icons: Record<string, LucideIcon> = {
  platform: Boxes,
  ai: BrainCircuit,
  mcp: Network,
  xml: FileCode2,
  speed: Zap,
  security: ShieldCheck,
  ui: MonitorSmartphone,
  cloud: Cloud,
  done: CheckCircle2,
};

export default function Experience() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      // the line beside each list draws itself while scrolling
      gsap.utils.toArray<HTMLElement>(".work-list").forEach((list) => {
        gsap.fromTo(list.querySelector(".work-line"), { scaleY: 0 }, {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: list, start: "top 70%", end: "bottom 70%", scrub: true },
        });
      });
      gsap.utils.toArray<HTMLElement>(".rise").forEach((el) => {
        gsap.from(el, { opacity: 0, y: 32, duration: 0.7, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%", once: true } });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="experience" className="py-24 md:py-32">
      <div className="wrap">
        <Label>Work experience</Label>
        <h2 className="title">My learning <span className="gradient">journey.</span></h2>

        {config.experience.map((job) => (
          <article key={job.company} className="mt-14 grid gap-10 border-t border-line pt-12 lg:mt-20 lg:grid-cols-[320px_1fr] lg:gap-16">
            <header className="rise self-start lg:sticky lg:top-28">
              <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-accent">
                {job.current && <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />}
                {job.period}
              </p>
              <h3 className="mt-4 font-display text-2xl font-extrabold leading-tight text-ink md:text-3xl">{job.company}</h3>
              <p className="mt-3 text-lg font-semibold text-ink">{job.role}</p>
              <p className="mt-1 text-sm">{job.place}</p>
              <p className="mt-6 font-mono text-xs leading-6 text-accent2">{job.tech.join("  ·  ")}</p>
            </header>

            <div>
              <p className="rise text-lg leading-relaxed text-ink md:text-xl md:leading-relaxed">{job.summary}</p>
              <ol className="work-list relative mt-10 space-y-9">
                <li className="absolute bottom-2 left-[21px] top-2 w-0.5 bg-line" aria-hidden>
                  <div className="work-line h-full w-full origin-top bg-gradient-to-b from-accent to-accent2" />
                </li>
                {job.highlights.map((h) => {
                  const Icon = icons[h.icon];
                  return (
                    <li key={h.title} className="rise relative flex gap-5">
                      <span className="work-icon"><Icon className="h-5 w-5" /></span>
                      <div className="pt-1">
                        <h4 className="text-lg font-semibold text-ink">{h.title}</h4>
                        <p className="mt-2 max-w-2xl leading-relaxed">{h.text}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </article>
        ))}

        <div className="rise mt-14 grid gap-6 border-t border-line pt-12 lg:mt-20 lg:grid-cols-[320px_1fr] lg:gap-16">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">Education · {config.education.period}</p>
          <div className="flex gap-5">
            <span className="work-icon"><GraduationCap className="h-5 w-5" /></span>
            <div className="pt-1">
              <h3 className="text-lg font-semibold text-ink">{config.education.degree}</h3>
              <p className="mt-2">{config.education.school}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
