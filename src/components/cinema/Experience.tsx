/* Experience as a learning journey: a drawn timeline, achievement tiles and the degree. */
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { Boxes, BrainCircuit, Briefcase, CheckCircle2, FileCode2, GraduationCap, LucideIcon, Network, ShieldCheck, Zap } from "lucide-react";
import { config } from "@/config/portfolio";
import { Label, reducedMotion } from "./shared";

const icons: Record<string, LucideIcon> = {
  platform: Boxes,
  ai: BrainCircuit,
  mcp: Network,
  xml: FileCode2,
  speed: Zap,
  security: ShieldCheck,
  done: CheckCircle2,
};

export default function Experience() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".path-fill", { scaleY: 0 }, {
        scaleY: 1,
        ease: "none",
        scrollTrigger: { trigger: ".path", start: "top 65%", end: "bottom 65%", scrub: true },
      });
      gsap.utils.toArray<HTMLElement>(".job").forEach((job) => {
        gsap.from(job.querySelectorAll(".rise"), {
          opacity: 0,
          y: 40,
          duration: 0.7,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: { trigger: job, start: "top 75%", once: true },
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="experience" className="overflow-hidden py-24 md:py-32">
      <div className="wrap">
        <div className="text-center">
          <Label>Work experience</Label>
          <h2 className="title">My learning <span className="gradient">journey.</span></h2>
        </div>

        <ol className="path relative mt-16 space-y-10 pl-12 md:pl-20">
          <li className="absolute bottom-6 left-[17px] top-6 w-1 rounded-full bg-line md:left-[26px]" aria-hidden>
            <div className="path-fill h-full w-full origin-top rounded-full bg-gradient-to-b from-accent via-accent2 to-amber" />
          </li>

          {config.experience.map((job) => (
            <li key={job.company} className="job relative">
              <span className="milestone" aria-hidden><Briefcase className="h-4 w-4 md:h-5 md:w-5" /></span>
              <article className="rise card overflow-hidden">
                <header className="job-head flex flex-wrap items-start justify-between gap-4 p-6 md:p-8">
                  <div>
                    <h3 className="font-display text-xl font-bold text-ink md:text-2xl">{job.role}</h3>
                    <p className="mt-2 font-semibold text-accent">{job.company} <span className="font-normal text-body">· {job.place}</span></p>
                  </div>
                  <span className={`rounded-full px-4 py-2 font-mono text-xs ${job.current ? "bg-amber text-ink" : "border border-line bg-white text-body"}`}>{job.period}</span>
                </header>
                <div className="p-6 md:p-8">
                  <p className="max-w-3xl leading-relaxed">{job.summary}</p>
                  <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {job.highlights.map((h) => {
                      const Icon = icons[h.icon];
                      return (
                        <li key={h.title} className="rise achievement">
                          <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent/10 text-accent"><Icon className="h-5 w-5" /></span>
                          <h4 className="mt-4 font-semibold text-ink">{h.title}</h4>
                          <p className="mt-2 text-sm leading-relaxed">{h.text}</p>
                        </li>
                      );
                    })}
                  </ul>
                  <ul className="mt-6 flex flex-wrap gap-2 border-t border-line pt-6">
                    {job.tech.map((t) => <li key={t} className="tag">{t}</li>)}
                  </ul>
                </div>
              </article>
            </li>
          ))}

          <li className="job relative">
            <span className="milestone" aria-hidden><GraduationCap className="h-4 w-4 md:h-5 md:w-5" /></span>
            <div className="rise degree flex flex-wrap items-center gap-5 p-6 md:p-8">
              <GraduationCap className="h-12 w-12 text-amber" strokeWidth={1.5} />
              <div className="flex-1">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-white/70">Education · {config.education.period}</p>
                <h3 className="mt-2 font-display text-lg font-bold text-white md:text-xl">{config.education.degree}</h3>
                <p className="mt-1 text-white/80">{config.education.school}</p>
              </div>
            </div>
          </li>
        </ol>
      </div>
    </section>
  );
}
