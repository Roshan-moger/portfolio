/* Stats strip, scroll-revealed statement and the skills rows. */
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
      // each row plays in order: line, icon, title, then the skills one by one
      gsap.utils.toArray<HTMLElement>(".skill-row").forEach((row) => {
        const find = gsap.utils.selector(row);
        gsap
          .timeline({
            defaults: { ease: "power3.out" },
            scrollTrigger: { trigger: row, start: "top 85%", toggleActions: "play none none reverse" },
          })
          .from(find(".row-line"), { scaleX: 0, duration: 0.8 })
          .from(find(".row-icon"), { scale: 0, rotate: -120, duration: 0.6, ease: "back.out(1.8)" }, 0.1)
          .from(find(".row-text"), { opacity: 0, x: -30, duration: 0.5 }, 0.2)
          .from(find(".pill"), { opacity: 0, y: 24, scale: 0.7, duration: 0.45, stagger: 0.045, ease: "back.out(1.7)" }, 0.3);
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="skills" className="overflow-hidden bg-alt py-24 md:py-32">
      <div className="wrap">
        <div className="text-center">
          <Label>Skills &amp; services</Label>
          <h2 className="title">What I <span className="gradient">bring.</span></h2>
        </div>

        <ul className="mt-14">
          {config.services.map((s) => {
            const Category = categoryIcons[s.icon];
            return (
              <li key={s.title} className="skill-row">
                <span className="row-line" aria-hidden />
                <div className="grid gap-6 py-8 lg:grid-cols-[360px_1fr] lg:gap-12">
                  <div className="flex gap-4">
                    <span className="row-icon-wrap">
                      <span className="row-icon"><Category className="h-5 w-5" /></span>
                    </span>
                    <div className="row-text">
                      <h3 className="font-display text-lg font-bold text-ink">{s.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed">{s.text}</p>
                    </div>
                  </div>
                  <ul className="flex flex-wrap content-center gap-2.5">
                    {s.skills.map((name) => {
                      const [Icon, text, color] = logos[name];
                      return (
                        <li key={name} className="pill">
                          <span style={{ "--brand": color } as CSSProperties}>
                            <Icon aria-hidden />
                            {text}
                          </span>
                        </li>
                      );
                    })}
                    {s.tags.map((t) => (
                      <li key={t} className="pill">
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
