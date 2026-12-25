"use client";

import { useCallback, useRef, useState } from "react";
import { ArrowUp, ArrowUpRight, Check, Copy, Mail, Send } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { useMagnetic } from "@/hooks/useMagnetic";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { useSound } from "@/components/SoundProvider";
import { BlurFade } from "@/components/ui/blur-fade";

interface FormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
  website: string;
}

type FieldKey = "name" | "email" | "subject" | "message";
type FormErrors = Partial<Record<FieldKey, string>>;
type FormStatus = "idle" | "submitting" | "sent" | "fallback";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const INITIAL_VALUES: FormValues = {
  name: "",
  email: "",
  subject: "",
  message: "",
  website: "",
};

function validateField(field: FieldKey, value: string): string | undefined {
  const trimmed = value.trim();
  switch (field) {
    case "name":
      if (!trimmed) return "Please enter your name.";
      if (trimmed.length < 2) return "Name must be at least 2 characters.";
      return undefined;
    case "email":
      if (!trimmed) return "Please enter your email address.";
      if (!EMAIL_RE.test(trimmed)) return "Please enter a valid email address.";
      return undefined;
    case "subject":
      if (!trimmed) return "Please enter a subject.";
      if (trimmed.length < 2) return "Subject must be at least 2 characters.";
      return undefined;
    case "message":
      if (!trimmed) return "Please write a short message.";
      if (trimmed.length < 10)
        return "Message should be at least 10 characters.";
      return undefined;
  }
}

export function ContactFooter() {
  const { scrollTo } = useSmoothScroll();
  const { playHoverTick, playClickPop } = useSound();
  const backToTopMag = useMagnetic<HTMLButtonElement>({ strength: 0.35 });

  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<FormStatus>("idle");
  const [statusNotice, setStatusNotice] = useState("");
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [serverMailtoUrl, setServerMailtoUrl] = useState<string | null>(null);

  const fieldRefs = {
    name: useRef<HTMLInputElement | null>(null),
    email: useRef<HTMLInputElement | null>(null),
    subject: useRef<HTMLInputElement | null>(null),
    message: useRef<HTMLTextAreaElement | null>(null),
  };

  const handleCopyEmail = useCallback(async () => {
    playClickPop();
    const email = PROFILE.email;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email);
      } else {
        const ta = document.createElement("textarea");
        ta.value = email;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopied(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = email;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2200);
    }
  }, [playClickPop]);

  const handleFieldChange = (field: FieldKey, nextVal: string) => {
    setValues((prev) => ({ ...prev, [field]: nextVal }));
    if (touched[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: validateField(field, nextVal),
      }));
    }
  };

  const handleFieldBlur = (field: FieldKey) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({
      ...prev,
      [field]: validateField(field, values[field]),
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    playClickPop();

    const orderedFields: FieldKey[] = ["name", "email", "subject", "message"];
    const nextErrors: FormErrors = {};
    const nextTouched: Partial<Record<FieldKey, boolean>> = {};

    for (const field of orderedFields) {
      nextTouched[field] = true;
      const err = validateField(field, values[field]);
      if (err) nextErrors[field] = err;
    }

    setTouched(nextTouched);
    setErrors(nextErrors);

    const firstInvalid = orderedFields.find((field) => nextErrors[field]);
    if (firstInvalid) {
      setStatusNotice(`Please fix the ${firstInvalid} field before sending.`);
      fieldRefs[firstInvalid].current?.focus();
      return;
    }

    setStatus("submitting");
    setStatusNotice("Sending your message...");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          subject: values.subject.trim(),
          message: values.message.trim(),
          website: values.website,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        provider?: string;
        fallback?: string;
        needsActivation?: boolean;
        formSubmitEndpoint?: string;
        formSubmitPayload?: Record<string, string>;
        mailtoUrl?: string;
        fieldErrors?: Partial<Record<FieldKey, string>>;
        error?: string;
        message?: string;
      };

      if (res.status === 400 && data.fieldErrors) {
        setErrors(data.fieldErrors);
        setStatus("idle");
        setStatusNotice(data.error || "Please review the highlighted fields.");
        const firstServerInvalid = orderedFields.find(
          (field) => data.fieldErrors?.[field],
        );
        if (firstServerInvalid) {
          fieldRefs[firstServerInvalid].current?.focus();
        }
        return;
      }

      if (res.ok && data.ok === true) {
        setSubmittedEmail(values.email.trim());
        setServerMailtoUrl(null);
        setStatus("sent");
        setStatusNotice(
          data.message ||
            "Message sent. An automated confirmation reply has been triggered.",
        );
        return;
      }

      // Tier 4: Automatic browser-side FormSubmit AJAX handoff
      if (
        data.fallback === "client-formsubmit" &&
        data.formSubmitEndpoint &&
        data.formSubmitPayload
      ) {
        try {
          const browserRes = await fetch(data.formSubmitEndpoint, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify(data.formSubmitPayload),
          });

          const browserData = (await browserRes.json().catch(() => null)) as {
            success?: boolean | string;
            message?: string;
          } | null;

          const browserSucceeded =
            browserRes.ok &&
            (browserData?.success === true || browserData?.success === "true");

          if (browserSucceeded) {
            setSubmittedEmail(values.email.trim());
            setServerMailtoUrl(null);
            setStatus("sent");
            setStatusNotice(
              "Message delivered to James Erdee Berina. An automated confirmation reply has been triggered.",
            );
            return;
          }

          if (
            typeof browserData?.message === "string" &&
            /activat/i.test(browserData.message)
          ) {
            setServerMailtoUrl(data.mailtoUrl ?? null);
            setStatus("fallback");
            setStatusNotice(
              `One-time FormSubmit activation is pending for ${PROFILE.email} (an activation link has been sent to James's inbox). You can also send your message immediately via your email app below.`,
            );
            return;
          }
        } catch {
          // Fall through to mailto backup below
        }
      }

      setServerMailtoUrl(data.mailtoUrl ?? null);
      setStatus("fallback");
      setStatusNotice(
        data.needsActivation
          ? data.error ||
              `One-time FormSubmit activation is pending for ${PROFILE.email}. You can also send your message immediately via your email app below.`
          : data.error ||
              "Direct delivery is temporarily unavailable. Use the pre-filled email button below.",
      );
    } catch {
      setStatus("fallback");
      setStatusNotice(
        "Unable to reach the contact endpoint right now. Use the pre-filled email button below.",
      );
    }
  };

  const handleReset = () => {
    playClickPop();
    setValues(INITIAL_VALUES);
    setTouched({});
    setErrors({});
    setStatus("idle");
    setStatusNotice("");
    setSubmittedEmail("");
    setServerMailtoUrl(null);
  };

  const mailtoHref =
    serverMailtoUrl ||
    `mailto:${PROFILE.email}?subject=${encodeURIComponent(
      values.subject.trim() || "Portfolio Inquiry",
    )}&body=${encodeURIComponent(
      `Hi James,\n\n${values.message.trim()}\n\n— ${values.name.trim()} (${values.email.trim()})`,
    )}`;

  return (
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      className="relative scroll-mt-[76px] border-t border-[#2E2E2E] bg-[#0B0B0B] text-[#F5F5F5]"
    >
      <div className="mx-auto w-full max-w-[var(--container,1400px)] px-[var(--gutter,clamp(1.25rem,4vw,3.5rem))] pt-24 pb-12 sm:pt-32">
        {/* Oversized Display Headline */}
        <BlurFade inView delay={0.04}>
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#787878]">
            05 / Contact
          </p>
          <h2
            id="contact-heading"
            className="mt-4 pb-[0.06em] font-display text-[clamp(2.25rem,9.2vw,8.2rem)] font-medium leading-[0.98] tracking-[-0.035em] text-[#FFFFFF]"
          >
            Let&apos;s work together.
          </h2>
        </BlurFade>

        {/* Two-Column Grid */}
        <div className="mt-14 grid grid-cols-1 gap-12 lg:mt-20 lg:grid-cols-[0.95fr_1.1fr] lg:gap-16">
          {/* Left Column: Availability, Direct Email Card, Channel List */}
          <div className="flex flex-col justify-between gap-10">
            <div className="space-y-8">
              <div className="border-l border-[#4A4A4A] pl-5">
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#FFFFFF]">
                  Open for OJT / IT Internship &amp; Collaborations
                </p>
                <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[#A6A6A6] sm:text-base">
                  Available for {PROFILE.ojtHours} practicum placement and
                  full-stack product builds. Reach out directly by email or use
                  the message form — replies typically within 24 hours.
                </p>
              </div>

              {/* Direct Email Card */}
              <div className="border border-[#2E2E2E] bg-[#121212] p-6">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#787878]">
                  Direct Email
                </p>
                <a
                  href={`mailto:${PROFILE.email}`}
                  onMouseEnter={playHoverTick}
                  className="mt-2 inline-block break-all font-display text-xl font-medium tracking-[-0.02em] text-[#FFFFFF] transition-opacity hover:opacity-80 sm:text-2xl"
                >
                  {PROFILE.email}
                </a>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    onMouseEnter={playHoverTick}
                    className="inline-flex items-center gap-2 border border-[#FFFFFF] bg-[#FFFFFF] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#050505] transition-colors duration-200 hover:bg-[#E5E5E5]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Email Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy Email</span>
                      </>
                    )}
                  </button>

                  <a
                    href={`mailto:${PROFILE.email}`}
                    onMouseEnter={playHoverTick}
                    onClick={playClickPop}
                    className="inline-flex items-center gap-2 border border-[#4A4A4A] bg-transparent px-4 py-2.5 font-mono text-xs uppercase tracking-[0.12em] text-[#F5F5F5] transition-colors duration-200 hover:border-[#FFFFFF] hover:bg-[#1A1A1A]"
                  >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Open Email App</span>
                  </a>
                </div>

                <span className="sr-only" aria-live="polite">
                  {copied ? `Copied ${PROFILE.email} to clipboard` : ""}
                </span>
              </div>

              {/* Channels */}
              <div className="border-t border-[#1F1F1F]">
                <dl className="divide-y divide-[#1F1F1F]">
                  {PROFILE.channels.map((channel) => (
                    <div
                      key={channel.label}
                      className="flex items-center justify-between gap-3 py-4"
                    >
                      <dt className="shrink-0 font-mono text-xs uppercase tracking-[0.14em] text-[#787878]">
                        {channel.label}
                      </dt>
                      <dd className="min-w-0 text-right text-[0.82rem] text-[#F5F5F5] sm:text-sm">
                        {channel.href ? (
                          <a
                            href={channel.href}
                            target={
                              channel.href.startsWith("http")
                                ? "_blank"
                                : undefined
                            }
                            rel={
                              channel.href.startsWith("http")
                                ? "noopener noreferrer"
                                : undefined
                            }
                            onMouseEnter={playHoverTick}
                            onClick={playClickPop}
                            className="group inline-flex max-w-full items-center gap-1.5 text-[#F5F5F5] transition-colors hover:text-[#FFFFFF]"
                          >
                            <span className="truncate border-b border-transparent transition-colors group-hover:border-[#FFFFFF]">
                              {channel.value}
                            </span>
                            <ArrowUpRight
                              className="h-3.5 w-3.5 shrink-0 text-[#787878] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#FFFFFF]"
                              aria-hidden="true"
                            />
                          </a>
                        ) : (
                          <span className="text-[#A6A6A6]">{channel.value}</span>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>

          {/* Right Column: Bordered Send a message Form Card */}
          <div className="border border-[#2E2E2E] bg-[#121212] p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-[#1F1F1F] pb-5">
              <div>
                <h3 className="font-display text-2xl font-medium tracking-[-0.02em] text-[#FFFFFF]">
                  Send a message
                </h3>
                <p className="mt-1 font-mono text-xs text-[#787878]">
                  Delivered directly to {PROFILE.email}
                </p>
              </div>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#787878]">
                Direct Form
              </span>
            </div>

            {status === "sent" ? (
              <div className="py-10">
                <div className="inline-flex h-10 w-10 items-center justify-center border border-[#FFFFFF] bg-[#FFFFFF] text-[#050505]">
                  <Check className="h-5 w-5" aria-hidden="true" />
                </div>
                <h4 className="mt-5 font-display text-2xl font-medium text-[#FFFFFF]">
                  Message sent.
                </h4>
                <p className="mt-3 text-sm leading-relaxed text-[#A6A6A6] sm:text-base">
                  Thanks for reaching out. Your note has been forwarded to James
                  Erdee Berina, and an automated confirmation reply is on its
                  way to{" "}
                  <span className="font-mono text-[#FFFFFF]">
                    {submittedEmail}
                  </span>
                  .
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  onMouseEnter={playHoverTick}
                  className="mt-7 inline-flex items-center gap-2 border border-[#4A4A4A] bg-transparent px-4 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-[#FFFFFF] transition-colors duration-200 hover:border-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#050505]"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="mt-6 space-y-5"
              >
                {/* Hidden Honeypot */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="contact-website">Website</label>
                  <input
                    id="contact-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={values.website}
                    onChange={(e) =>
                      setValues((prev) => ({
                        ...prev,
                        website: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {/* Name */}
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#A6A6A6]"
                    >
                      Name
                    </label>
                    <input
                      ref={fieldRefs.name}
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      value={values.name}
                      onChange={(e) => handleFieldChange("name", e.target.value)}
                      onBlur={() => handleFieldBlur("name")}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={
                        errors.name ? "contact-name-error" : undefined
                      }
                      placeholder="Your name"
                      className={`mt-2 w-full border bg-[#0B0B0B] px-3.5 py-3 text-sm text-[#FFFFFF] placeholder:text-[#787878] transition-colors focus:outline-none ${
                        errors.name
                          ? "border-[#FFFFFF]"
                          : "border-[#2E2E2E] focus:border-[#FFFFFF]"
                      }`}
                    />
                    {errors.name ? (
                      <p
                        id="contact-name-error"
                        className="mt-1.5 font-mono text-[11px] text-[#F5F5F5]"
                      >
                        [!] {errors.name}
                      </p>
                    ) : null}
                  </div>

                  {/* Email */}
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#A6A6A6]"
                    >
                      Email
                    </label>
                    <input
                      ref={fieldRefs.email}
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={values.email}
                      onChange={(e) =>
                        handleFieldChange("email", e.target.value)
                      }
                      onBlur={() => handleFieldBlur("email")}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={
                        errors.email ? "contact-email-error" : undefined
                      }
                      placeholder="you@company.com"
                      className={`mt-2 w-full border bg-[#0B0B0B] px-3.5 py-3 text-sm text-[#FFFFFF] placeholder:text-[#787878] transition-colors focus:outline-none ${
                        errors.email
                          ? "border-[#FFFFFF]"
                          : "border-[#2E2E2E] focus:border-[#FFFFFF]"
                      }`}
                    />
                    {errors.email ? (
                      <p
                        id="contact-email-error"
                        className="mt-1.5 font-mono text-[11px] text-[#F5F5F5]"
                      >
                        [!] {errors.email}
                      </p>
                    ) : null}
                  </div>
                </div>

                {/* Subject */}
                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#A6A6A6]"
                  >
                    Subject
                  </label>
                  <input
                    ref={fieldRefs.subject}
                    id="contact-subject"
                    name="subject"
                    type="text"
                    required
                    value={values.subject}
                    onChange={(e) =>
                      handleFieldChange("subject", e.target.value)
                    }
                    onBlur={() => handleFieldBlur("subject")}
                    aria-invalid={Boolean(errors.subject)}
                    aria-describedby={
                      errors.subject ? "contact-subject-error" : undefined
                    }
                    placeholder="OJT, project inquiry, or hello"
                    className={`mt-2 w-full border bg-[#0B0B0B] px-3.5 py-3 text-sm text-[#FFFFFF] placeholder:text-[#787878] transition-colors focus:outline-none ${
                      errors.subject
                        ? "border-[#FFFFFF]"
                        : "border-[#2E2E2E] focus:border-[#FFFFFF]"
                    }`}
                  />
                  {errors.subject ? (
                    <p
                      id="contact-subject-error"
                      className="mt-1.5 font-mono text-[11px] text-[#F5F5F5]"
                    >
                      [!] {errors.subject}
                    </p>
                  ) : null}
                </div>

                {/* Message */}
                <div>
                  <label
                    htmlFor="contact-message"
                    className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#A6A6A6]"
                  >
                    Message
                  </label>
                  <textarea
                    ref={fieldRefs.message}
                    id="contact-message"
                    name="message"
                    rows={5}
                    required
                    value={values.message}
                    onChange={(e) =>
                      handleFieldChange("message", e.target.value)
                    }
                    onBlur={() => handleFieldBlur("message")}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={
                      errors.message ? "contact-message-error" : undefined
                    }
                    placeholder="Share role details, timeline, or project scope..."
                    className={`mt-2 w-full resize-y border bg-[#0B0B0B] px-3.5 py-3 text-sm leading-relaxed text-[#FFFFFF] placeholder:text-[#787878] transition-colors focus:outline-none ${
                      errors.message
                        ? "border-[#FFFFFF]"
                        : "border-[#2E2E2E] focus:border-[#FFFFFF]"
                    }`}
                  />
                  {errors.message ? (
                    <p
                      id="contact-message-error"
                      className="mt-1.5 font-mono text-[11px] text-[#F5F5F5]"
                    >
                      [!] {errors.message}
                    </p>
                  ) : null}
                </div>

                {/* Fallback Notice */}
                {status === "fallback" ? (
                  <div className="border border-[#4A4A4A] bg-[#0B0B0B] p-4">
                    <p className="font-mono text-xs leading-relaxed text-[#F5F5F5]">
                      {statusNotice}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-3">
                      <a
                        href={mailtoHref}
                        onMouseEnter={playHoverTick}
                        onClick={playClickPop}
                        className="inline-flex items-center gap-2 border border-[#FFFFFF] bg-[#FFFFFF] px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#050505]"
                      >
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Open Pre-filled Email</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => setStatus("idle")}
                        className="border border-[#4A4A4A] px-3.5 py-2 font-mono text-xs uppercase tracking-[0.12em] text-[#A6A6A6] hover:border-[#FFFFFF] hover:text-[#FFFFFF]"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                ) : null}

                {/* Submit Row */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <button
                    type="submit"
                    disabled={status === "submitting"}
                    onMouseEnter={playHoverTick}
                    className="inline-flex items-center gap-2.5 border border-[#FFFFFF] bg-[#FFFFFF] px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#050505] transition-colors duration-200 hover:bg-[#E5E5E5] disabled:cursor-wait disabled:opacity-60"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {status === "submitting" ? "Sending..." : "Send Message"}
                    </span>
                  </button>

                  <p
                    aria-live="polite"
                    className="font-mono text-[11px] text-[#787878]"
                  >
                    {status !== "fallback" ? statusNotice : ""}
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Colophon Bar */}
        <div className="mt-20 flex flex-col items-start justify-between gap-6 border-t border-[#1F1F1F] pt-8 sm:flex-row sm:items-center">
          <p className="font-mono text-xs text-[#787878]">
            © 2026 James Erdee Berina · Mapúa University, Makati
          </p>

          <button
            ref={backToTopMag.outerRef}
            type="button"
            onClick={() => {
              playClickPop();
              scrollTo(0);
            }}
            onMouseEnter={playHoverTick}
            className="inline-flex items-center gap-2.5 border border-[#2E2E2E] bg-[#121212] px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] text-[#F5F5F5] transition-colors duration-200 hover:border-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#050505]"
          >
            <span
              ref={backToTopMag.innerRef}
              className="inline-flex items-center gap-2"
            >
              <span>Back to top</span>
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}
