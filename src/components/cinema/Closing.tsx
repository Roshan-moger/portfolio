/* Process timeline and contact. */
import { FormEvent, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { config } from "@/config/portfolio";
import { goTo, Label, reducedMotion } from "./shared";

export function Process() {
  const root = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".line-fill", { scaleY: 0 }, {
        scaleY: 1,
        ease: "none",
        scrollTrigger: { trigger: ".steps", start: "top 65%", end: "bottom 65%", scrub: true },
      });
      gsap.utils.toArray<HTMLElement>(".step").forEach((step) => {
        gsap.fromTo(step, { opacity: 0.25, x: 30 }, {
          opacity: 1,
          x: 0,
          duration: 0.6,
          scrollTrigger: { trigger: step, start: "top 65%", toggleActions: "play none none reverse", toggleClass: { targets: step, className: "on" } },
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={root} id="process" className="overflow-hidden bg-alt py-24 md:py-32">
      <div className="wrap max-w-3xl">
        <Label>Process</Label>
        <h2 className="title">How I <span className="gradient">deliver.</span></h2>
        <ol className="steps relative mt-14 space-y-12 pl-14">
          <li className="absolute bottom-2 left-[15px] top-2 w-0.5 bg-line" aria-hidden>
            <div className="line-fill h-full w-full origin-top bg-gradient-to-b from-accent to-accent2" />
          </li>
          {config.process.map((s, i) => (
            <li key={s.title} className={`step relative ${reducedMotion() ? "on" : ""}`}>
              <span className="dot">{i + 1}</span>
              <h3 className="font-display text-xl font-bold text-ink">{s.title}</h3>
              <p className="mt-2 text-body">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const empty = { name: "", email: "", message: "" };

export function Contact() {
  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), 10000);
    try {
      const res = await fetch(config.contactEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
        signal: abort.signal,
      });
      if (!res.ok) throw new Error(`Request failed with ${res.status}`);
      setForm(empty);
      setStatus("sent");
    } catch {
      setStatus("failed");
    } finally {
      clearTimeout(timer);
    }
  };
  const bind = (key: keyof typeof empty) => ({
    name: key,
    required: true,
    value: form[key],
    className: "field",
    onChange: (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value })),
  });

  return (
    <section id="contact" className="contact-bg pt-28 md:pt-40">
      <div className="wrap text-center">
        <Label>Contact</Label>
        <h2 className="mt-6 font-display text-[clamp(2rem,6vw,5rem)] font-extrabold leading-[1.12] text-ink">
          {config.contact.lineOne}
          <br />
          <span className="gradient">{config.contact.lineTwo}</span>
        </h2>
        <p className="mx-auto mt-6 max-w-md text-body">{config.contact.text}</p>
        <a className="btn btn-primary mt-9 max-w-full break-all" href={`mailto:${config.email}`}>{config.email}</a>

        <form onSubmit={submit} className="card mx-auto mt-14 max-w-2xl space-y-4 p-6 text-left md:p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="label-field">Name<input type="text" autoComplete="name" {...bind("name")} /></label>
            <label className="label-field">Email<input type="email" autoComplete="email" {...bind("email")} /></label>
          </div>
          <label className="label-field">Message<textarea rows={4} {...bind("message")} /></label>
          <button type="submit" disabled={status === "sending"} className="btn btn-dark w-full justify-center disabled:opacity-60">
            {status === "sending" ? "Sending…" : "Send message"}
          </button>
          <p role="status" className="min-h-5 text-center text-sm text-body">
            {status === "sent" && "Message sent. Thank you!"}
            {status === "failed" && `Could not send. Please email ${config.email}.`}
          </p>
        </form>

        <div className="mt-12 flex flex-wrap justify-center gap-3">
          {config.socials.map((s) => <a key={s.label} className="btn btn-dark" href={s.href} target="_blank" rel="noreferrer">{s.label} ↗</a>)}
          <a className="btn btn-dark" href={`tel:${config.phone.replace(/-/g, "")}`}>{config.phone}</a>
        </div>
      </div>
      <footer className="mt-24 border-t border-line py-8">
        <div className="wrap flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-body">
          <p>© {new Date().getFullYear()} {config.name} · {config.role}</p>
          <p>{config.location}</p>
          <button className="link" onClick={() => goTo("top")}>Back to top ↑</button>
        </div>
      </footer>
    </section>
  );
}
