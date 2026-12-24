"use client";

import { useState } from "react";

export default function ContactForm() {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const state = busy ? "working" : status.includes("stored") ? "done" : status ? "error" : "idle";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setStatus("Sending…");
    try {
      const data = new FormData(form);
      const res = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: String(data.get("email") ?? ""),
          message: String(data.get("message") ?? ""),
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as { ok?: boolean };
      if (json.ok) {
        setStatus("Message stored. We reply by email within two business days.");
        form.reset();
      } else {
        setStatus("The message could not be stored. Please try again.");
      }
    } catch {
      setStatus("The message could not be stored. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form data-shipsite-contact data-capability="contact-message" data-operation="contact-send" data-state={state} className="fst-form" onSubmit={onSubmit}>
      <div className="fst-field">
        <label htmlFor="contact-email">Your email</label>
        <input
          id="contact-email"
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
        />
      </div>
      <div className="fst-field">
        <label htmlFor="contact-message">Message</label>
        <textarea
          id="contact-message"
          name="message"
          rows={6}
          required
          placeholder="What is this about?"
        />
      </div>
      <button type="submit" className="fst-btn" disabled={busy} aria-busy={busy}>
        {busy ? "Sending…" : "Send message"}
      </button>
      <p data-shipsite-status role="status" aria-live="polite" className="fst-status">
        {status}
      </p>
    </form>
  );
}
