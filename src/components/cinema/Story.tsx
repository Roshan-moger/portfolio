/* Stats strip, scroll-revealed statement and the skills cards. */
import { CSSProperties, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { BrainCircuit, Cloud, Database, LucideIcon, MonitorSmartphone, Server, ShieldCheck } from "lucide-react";
import { config } from "@/config/portfolio";
import { logos } from "./logos";
import { Label, reducedMotion } from "./shared";

export function Stats() {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
        const counter = { v: 0 };
        el.textContent = "0";
        gsap.to(counter, {
          v: Number(el.dataset.count),
          duration: 1.6,
          ease: "power2.out",
          onUpdate: () => (el.textContent = String(Math.round(counter.v))),
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={root} className="border-y border-line bg-alt">
      <dl className="wrap grid grid-cols-2 md:grid-cols-4">
        {config.stats.map((s) => (
          <div key={s.label} className="stat flex flex-col-reverse px-3 py-10 text-center">
            <dt className="mt-3 font-mono text-[11px] uppercase tracking-[0.2em] text-body">{s.label}</dt>
            <dd className="font-display text-4xl font-extrabold md:text-6xl">
              <span className="gradient"><span data-count={s.value}>{s.value}</span>{s.suffix}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function About() {
  const root = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".word", { opacity: 0.16 }, {
        opacity: 1,
        stagger: 0.1,
        ease: "none",
        scrollTrigger: { trigger: "p.statement", start: "top 80%", end: "bottom 45%", scrub: true },
      });
    }, root);
    return () => ctx.revert();
  }, []);
  const words = (text: string, accent: boolean) =>
    text.split(" ").map((w, i) => (
      <span key={`${w}${i}`} className="word">
        <span className={accent ? "gradient" : ""}>{w}</span>{" "}
      </span>
    ));
  return (
    <section ref={root} id="about" className="py-32 md:py-48">
      <div className="wrap max-w-5xl text-center">
        <Label>Why I do this</Label>
        <p className="statement mt-8 font-display text-[clamp(1.6rem,4vw,3.4rem)] font-bold leading-[1.3] text-ink">
          {words(config.about.text, false)}
          {words(config.about.highlight, true)}
        </p>
      </div>
    </section>
  );
}

const categoryIcons: Record<string, LucideIcon> = { server: Server, ai: BrainCircuit, screen: MonitorSmartphone, data: Database, shield: ShieldCheck, cloud: Cloud };

export function Services() {
  const root = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from(".skill-card", {
        opacity: 0,
        y: 36,
        duration: 0.6,
        stagger: 0.08,
        ease: "power2.out",
        scrollTrigger: { trigger: ".skill-grid", start: "top 80%", once: true },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="skills" className="bg-alt py-24 md:py-32">
      <div className="wrap text-center">
        <Label>Skills &amp; services</Label>
        <h2 className="title">What I <span className="gradient">bring.</span></h2>
      </div>

      <div className="skill-grid wrap mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {config.services.map((s) => {
          const Category = categoryIcons[s.icon];
          return (
            <div key={s.title} className="skill-card">
              <article className="skill-box">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent/10 text-accent"><Category className="h-5 w-5" /></span>
                  <h3 className="font-display text-base font-bold text-ink">{s.title}</h3>
                </div>
                <p className="mt-4 text-sm leading-relaxed">{s.text}</p>
                <ul className="mt-5 flex flex-wrap gap-2 border-t border-line pt-5">
                  {s.skills.map((name) => {
                    const [Icon, text, color] = logos[name];
                    return (
                      <li key={name} className="chip">
                        <Icon style={{ "--brand": color } as CSSProperties} aria-hidden />
                        {text}
                      </li>
                    );
                  })}
                  {s.tags.map((t) => <li key={t} className="chip">{t}</li>)}
                </ul>
              </article>
            </div>
          );
        })}
      </div>
    </section>
  );
}
