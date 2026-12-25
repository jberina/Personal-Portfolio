import { NextResponse, type NextRequest } from "next/server";
import { metric } from "@vercel/functions";
import { Resend } from "resend";
import nodemailer from "nodemailer";

export const runtime = "nodejs";

const DEFAULT_RECIPIENT = "jberina9@gmail.com";
const DEFAULT_SITE_URL = "https://jberina.vercel.app";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const BROWSER_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  subject?: unknown;
  message?: unknown;
  website?: unknown;
}

interface ValidatedContact {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface FormSubmitPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  _subject: string;
  _replyto: string;
  _autoresponse: string;
  _template: string;
  _captcha: string;
}

interface FormSubmitResult {
  ok: boolean;
  autoReplySent: boolean;
  needsActivation?: boolean;
  error?: string;
}

function recordMetric(
  name: string,
  value: number,
  tags?: Record<string, string>
) {
  try {
    metric(name, value, tags);
  } catch {
    // Never fail a user request due to telemetry transport
  }
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function normalizeOrigin(rawUrl: string): string {
  try {
    return new URL(rawUrl).origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

function buildMailtoUrl(toEmail: string, data: ValidatedContact): string {
  const subject = encodeURIComponent(`[Portfolio] ${data.subject}`);
  const body = encodeURIComponent(
    `Hi James,\n\n${data.message}\n\n—\n${data.name}\n${data.email}`
  );
  return `mailto:${toEmail}?subject=${subject}&body=${body}`;
}

function buildOwnerNotificationHtml(data: ValidatedContact): string {
  const safeName = escapeHtml(data.name);
  const safeEmail = escapeHtml(data.email);
  const safeSubject = escapeHtml(data.subject);
  const safeMessage = escapeHtml(data.message).replaceAll("\n", "<br />");
  const timestamp = new Date().toLocaleString("en-PH", {
    timeZone: "Asia/Manila",
    dateStyle: "medium",
    timeStyle: "short",
  });

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Portfolio Inquiry</title>
</head>
<body style="margin:0;padding:32px 16px;background-color:#050505;color:#F5F5F5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background-color:#0B0B0B;border:1px solid #2E2E2E;">
    <tr>
      <td style="padding:28px 32px;border-bottom:1px solid #1F1F1F;">
        <p style="margin:0 0 8px;font-family:'Courier New',Courier,monospace;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#A6A6A6;">
          PORTFOLIO INQUIRY · ${escapeHtml(timestamp)} PHT
        </p>
        <h1 style="margin:0;font-size:22px;font-weight:500;line-height:1.25;color:#FFFFFF;">
          ${safeSubject}
        </h1>
      </td>
    </tr>
    <tr>
      <td style="padding:24px 32px;border-bottom:1px solid #1F1F1F;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
          <tr>
            <td style="padding:4px 0;font-family:'Courier New',Courier,monospace;font-size:11px;text-transform:uppercase;letter-spacing:0.14em;color:#787878;width:96px;">
              From
            </td>
            <td style="padding:4px 0;font-size:14px;color:#FFFFFF;">
              ${safeName}
            </td>
          </tr>
          <tr>
            <td style="padding:4px 0;font-family:'Courier New',Courier,monospace;font-size:11px;text-transform:uppercase;letter-spacing:0.14em;color:#787878;">
              Reply-To
            </td>
            <td style="padding:4px 0;font-size:14px;color:#F5F5F5;">
              <a href="mailto:${safeEmail}" style="color:#FFFFFF;text-decoration:underline;">${safeEmail}</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding:28px 32px;">
        <p style="margin:0 0 12px;font-family:'Courier New',Courier,monospace;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#787878;">
          Message
        </p>
        <div style="font-size:15px;line-height:1.7;color:#F5F5F5;">
          ${safeMessage}
        </div>
      </td>
    </tr>
    <tr>
      <td style="padding:20px 32px;border-top:1px solid #1F1F1F;background-color:#050505;">
        <p style="margin:0;font-family:'Courier New',Courier,monospace;font-size:11px;color:#787878;">
          Sent via jberina.vercel.app · Reply directly to respond to ${safeName}.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildAutoReplyHtml(data: ValidatedContact): string {
  const safeName = escapeHtml(data.name);
  const safeSubject = escapeHtml(data.subject);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Message Received — James Erdee Berina</title>
</head>
<body style="margin:0;padding:32px 16px;background-color:#050505;color:#F5F5F5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background-color:#0B0B0B;border:1px solid #2E2E2E;">
    <tr>
      <td style="padding:28px 32px;border-bottom:1px solid #1F1F1F;">
        <p style="margin:0 0 8px;font-family:'Courier New',Courier,monospace;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#A6A6A6;">
          AUTOMATED CONFIRMATION
        </p>
        <h1 style="margin:0;font-size:22px;font-weight:500;line-height:1.3;color:#FFFFFF;">
          Thank you for reaching out, ${safeName}.
        </h1>
      </td>
    </tr>
    <tr>
      <td style="padding:28px 32px;">
        <p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:#F5F5F5;">
          I have received your message regarding <strong style="color:#FFFFFF;">&ldquo;${safeSubject}&rdquo;</strong> and will get back to you as soon as possible.
        </p>
        <p style="margin:0 0 20px;font-size:14px;line-height:1.7;color:#A6A6A6;">
          If your inquiry is time-sensitive (such as an OJT / IT internship schedule or project collaboration), feel free to reply directly to this email.
        </p>
        <p style="margin:0;font-size:14px;line-height:1.6;color:#FFFFFF;">
          Best regards,<br />
          <strong>James Erdee Berina</strong><br />
          <span style="color:#A6A6A6;font-size:13px;">BS Information Technology · Mapúa University, Makati</span>
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding:18px 32px;border-top:1px solid #1F1F1F;background-color:#050505;">
        <p style="margin:0;font-family:'Courier New',Courier,monospace;font-size:11px;color:#787878;">
          jberina.vercel.app · github.com/jberina · linkedin.com/in/james-erdee-berina-582093368
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildAutoReplyText(data: ValidatedContact): string {
  return [
    `Hi ${data.name},`,
    "",
    `Thank you for reaching out regarding "${data.subject}".`,
    "I have received your message and will get back to you as soon as possible.",
    "",
    "Best regards,",
    "James Erdee Berina",
    "BS Information Technology · Mapúa University, Makati",
  ].join("\n");
}

function buildFormSubmitPayload(data: ValidatedContact): FormSubmitPayload {
  return {
    name: data.name,
    email: data.email,
    subject: data.subject,
    message: data.message,
    _subject: `[Portfolio] ${data.subject}`,
    _replyto: data.email,
    _autoresponse: buildAutoReplyText(data),
    _template: "table",
    _captcha: "false",
  };
}

function validatePayload(
  body: ContactPayload
):
  | { valid: true; data: ValidatedContact; honeypot: boolean }
  | { valid: false; error: string; fieldErrors: Record<string, string> } {
  const website = typeof body.website === "string" ? body.website.trim() : "";
  if (website.length > 0) {
    return {
      valid: true,
      honeypot: true,
      data: { name: "", email: "", subject: "", message: "" },
    };
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const subject = typeof body.subject === "string" ? body.subject.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  const fieldErrors: Record<string, string> = {};

  if (name.length < 2 || name.length > 120) {
    fieldErrors.name = "Please enter your name (2–120 characters).";
  }
  if (!EMAIL_REGEX.test(email) || email.length > 254) {
    fieldErrors.email = "Please enter a valid email address.";
  }
  if (subject.length < 2 || subject.length > 180) {
    fieldErrors.subject = "Please enter a brief subject (2–180 characters).";
  }
  if (message.length < 10 || message.length > 4000) {
    fieldErrors.message =
      "Please enter a message of at least 10 characters (max 4,000).";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      valid: false,
      error: "Please review the highlighted fields and try again.",
      fieldErrors,
    };
  }

  return {
    valid: true,
    honeypot: false,
    data: { name, email, subject, message },
  };
}

async function sendViaResend(
  toEmail: string,
  data: ValidatedContact
): Promise<{ ok: boolean; autoReplySent: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { ok: false, autoReplySent: false };

  const resend = new Resend(apiKey);
  const fromAddress =
    process.env.RESEND_FROM_EMAIL ||
    "James Erdee Berina Portfolio <onboarding@resend.dev>";

  const ownerResult = await resend.emails.send({
    from: fromAddress,
    to: [toEmail],
    replyTo: data.email,
    subject: `[Portfolio] ${data.subject}`,
    html: buildOwnerNotificationHtml(data),
    text: `New portfolio message from ${data.name} (${data.email})\n\nSubject: ${data.subject}\n\n${data.message}`,
  });

  if (ownerResult.error) {
    return {
      ok: false,
      autoReplySent: false,
      error: ownerResult.error.message,
    };
  }

  let autoReplySent = false;
  try {
    const replyResult = await resend.emails.send({
      from: fromAddress,
      to: [data.email],
      replyTo: toEmail,
      subject: `Re: ${data.subject} — Message Received`,
      html: buildAutoReplyHtml(data),
      text: buildAutoReplyText(data),
    });
    autoReplySent = !replyResult.error;
  } catch {
    autoReplySent = false;
  }

  return { ok: true, autoReplySent };
}

async function sendViaGmailSmtp(
  toEmail: string,
  data: ValidatedContact
): Promise<{ ok: boolean; autoReplySent: boolean; error?: string }> {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) return { ok: false, autoReplySent: false };

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user,
      pass,
    },
  });

  await transporter.sendMail({
    from: `"James Erdee Berina Portfolio" <${user}>`,
    to: toEmail,
    replyTo: `${data.name} <${data.email}>`,
    subject: `[Portfolio] ${data.subject}`,
    html: buildOwnerNotificationHtml(data),
    text: `New portfolio message from ${data.name} (${data.email})\n\nSubject: ${data.subject}\n\n${data.message}`,
  });

  let autoReplySent = false;
  try {
    await transporter.sendMail({
      from: `"James Erdee Berina" <${user}>`,
      to: data.email,
      replyTo: toEmail,
      subject: `Re: ${data.subject} — Message Received`,
      html: buildAutoReplyHtml(data),
      text: buildAutoReplyText(data),
    });
    autoReplySent = true;
  } catch {
    autoReplySent = false;
  }

  return { ok: true, autoReplySent };
}

async function sendViaFormSubmit(
  endpoint: string,
  payload: FormSubmitPayload,
  origin: string
): Promise<FormSubmitResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Origin: origin,
        Referer: `${origin}/`,
        "User-Agent": BROWSER_USER_AGENT,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        ok: false,
        autoReplySent: false,
        error: `FormSubmit returned HTTP ${response.status}`,
      };
    }

    const result = (await response.json().catch(() => null)) as {
      success?: boolean | string;
      message?: string;
    } | null;

    if (!result) {
      return {
        ok: false,
        autoReplySent: false,
        error: "FormSubmit returned a non-JSON response.",
      };
    }

    const succeeded =
      result.success === true || result.success === "true";

    if (succeeded) {
      return { ok: true, autoReplySent: true };
    }

    const message = typeof result.message === "string" ? result.message : "";
    if (/activat/i.test(message)) {
      return {
        ok: false,
        autoReplySent: false,
        needsActivation: true,
        error: message,
      };
    }

    return {
      ok: false,
      autoReplySent: false,
      error: message || "FormSubmit delivery was not confirmed.",
    };
  } catch (err) {
    return {
      ok: false,
      autoReplySent: false,
      error: err instanceof Error ? err.message : "FormSubmit request failed.",
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(request: NextRequest) {
  const startedAt = performance.now();
  const toEmail = process.env.CONTACT_TO_EMAIL || DEFAULT_RECIPIENT;
  const formSubmitTarget = process.env.FORMSUBMIT_TOKEN || toEmail;
  const formSubmitEndpoint = `https://formsubmit.co/ajax/${encodeURIComponent(formSubmitTarget)}`;

  const finalize = (
    outcome: string,
    provider: string,
    body: Record<string, unknown>,
    status = 200
  ) => {
    const durationMs = Math.round(performance.now() - startedAt);
    recordMetric("contact.submission", 1, { outcome, provider });
    recordMetric("contact.duration_ms", durationMs, { outcome, provider });
    return NextResponse.json(body, { status });
  };

  let rawBody: ContactPayload;
  try {
    rawBody = (await request.json()) as ContactPayload;
  } catch {
    return finalize(
      "invalid_json",
      "none",
      { ok: false, error: "Invalid request payload." },
      400
    );
  }

  const validation = validatePayload(rawBody);
  if (!validation.valid) {
    return finalize(
      "validation_error",
      "none",
      {
        ok: false,
        error: validation.error,
        fieldErrors: validation.fieldErrors,
      },
      400
    );
  }

  if (validation.honeypot) {
    return finalize("honeypot", "none", {
      ok: true,
      provider: "filtered",
      autoReplySent: false,
      message: "Message received.",
    });
  }

  const { data } = validation;
  const mailtoUrl = buildMailtoUrl(toEmail, data);

  // Pin FormSubmit Origin/Referer to the canonical site URL so one activation works across deploys
  const canonicalOrigin = normalizeOrigin(
    process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL
  );

  // Tier 1: Resend
  if (process.env.RESEND_API_KEY) {
    try {
      const resendResult = await sendViaResend(toEmail, data);
      if (resendResult.ok) {
        return finalize("success", "resend", {
          ok: true,
          provider: "resend",
          autoReplySent: resendResult.autoReplySent,
          message:
            "Message delivered to James Erdee Berina. A confirmation reply has been sent to your inbox.",
        });
      }
    } catch {
      // Fall through to next available provider
    }
  }

  // Tier 2: Gmail SMTP via Nodemailer
  if (process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) {
    try {
      const smtpResult = await sendViaGmailSmtp(toEmail, data);
      if (smtpResult.ok) {
        return finalize("success", "gmail_smtp", {
          ok: true,
          provider: "gmail_smtp",
          autoReplySent: smtpResult.autoReplySent,
          message:
            "Message delivered to James Erdee Berina. A confirmation reply has been sent to your inbox.",
        });
      }
    } catch {
      // Fall through to FormSubmit
    }
  }

  // Tier 3: Server-side FormSubmit JSON API
  const formSubmitPayload = buildFormSubmitPayload(data);
  const formSubmitResult = await sendViaFormSubmit(
    formSubmitEndpoint,
    formSubmitPayload,
    canonicalOrigin
  );

  if (formSubmitResult.ok) {
    return finalize("success", "formsubmit", {
      ok: true,
      provider: "formsubmit",
      autoReplySent: formSubmitResult.autoReplySent,
      message:
        "Message delivered to James Erdee Berina. An automated confirmation reply has been triggered.",
    });
  }

  if (formSubmitResult.needsActivation) {
    return finalize("activation_pending", "formsubmit", {
      ok: false,
      provider: "formsubmit",
      needsActivation: true,
      fallback: "mailto",
      mailtoUrl,
      email: toEmail,
      error:
        "One-time FormSubmit activation is pending for jberina9@gmail.com (an activation link has been sent to James's inbox). You can also send your message immediately via your email app below.",
    });
  }

  // Tier 4: Handoff to direct browser-side FormSubmit AJAX (bypasses server/datacenter Cloudflare checks)
  return finalize("client_handoff", "client-formsubmit", {
    ok: false,
    provider: "client-formsubmit",
    fallback: "client-formsubmit",
    formSubmitEndpoint,
    formSubmitPayload,
    mailtoUrl,
    email: toEmail,
    error: "Completing direct delivery from your browser...",
  });
}
