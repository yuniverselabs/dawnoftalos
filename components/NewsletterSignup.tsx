"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

type FormState = "idle" | "submitting" | "success" | "error";

export function NewsletterSignup() {
  const [state, setState] = useState<FormState>("idle");
  const [message, setMessage] = useState("");

  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setState("submitting");
    setMessage("");
    try {
      const response = await fetch("/api/subscribe/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.get("email"), website: data.get("website"), consent: data.get("consent") === "yes" }),
      });
      const result = (await response.json()) as { ok?: boolean; message?: string };
      const success = response.ok && result.ok;
      setState(success ? "success" : "error");
      setMessage(result.message || "We couldn’t complete your signup. Please try again.");
      if (success) form.reset();
    } catch {
      setState("error");
      setMessage("We couldn’t complete your signup. Please try again.");
    }
  }

  return (
    <form className="newsletter-form" onSubmit={subscribe} aria-busy={state === "submitting"}>
      <div className="newsletter-fields">
        <label className="sr-only" htmlFor="newsletter-email">Email address</label>
        <input id="newsletter-email" name="email" type="email" inputMode="email" autoComplete="email" aria-describedby="newsletter-status" placeholder="Your email address" required disabled={state === "submitting" || state === "success"} />
        <div className="newsletter-honeypot" aria-hidden="true"><label htmlFor="newsletter-website">Website</label><input id="newsletter-website" name="website" type="text" tabIndex={-1} autoComplete="off" /></div>
        <button type="submit" disabled={state === "submitting" || state === "success"}>{state === "submitting" ? "Joining…" : state === "success" ? "Check your inbox" : "Join the briefing"}</button>
      </div>
      <label className="newsletter-consent"><input name="consent" type="checkbox" value="yes" required disabled={state === "submitting" || state === "success"} /><span>Yes, send me the Dawn Briefing. Brevo processes my email and consent. I can unsubscribe anytime. <Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link></span></label>
      <p id="newsletter-status" className={`newsletter-status newsletter-status--${state}`} role="status" aria-live="polite">{message}</p>
    </form>
  );
}
