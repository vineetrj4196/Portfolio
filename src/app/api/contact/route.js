import nodemailer from "nodemailer";
import { validateField } from "@/lib/validation";

const FIELDS = ["name", "email", "subject", "message"];

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  const values = {};
  for (const field of FIELDS) {
    const raw = body?.[field];
    if (typeof raw !== "string") {
      return Response.json({ ok: false, error: `Missing field: ${field}.` }, { status: 400 });
    }
    const error = validateField(field, raw);
    if (error) {
      return Response.json({ ok: false, error }, { status: 400 });
    }
    values[field] = raw.trim();
  }

  const { EMAIL_USER, EMAIL_PASS } = process.env;
  if (!EMAIL_USER || !EMAIL_PASS) {
    console.error("EMAIL_USER / EMAIL_PASS are not set — cannot send contact form email.");
    return Response.json({ ok: false, error: "Email is not configured on the server yet." }, { status: 500 });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      auth: { user: EMAIL_USER, pass: EMAIL_PASS },
      tls: { rejectUnauthorized: false },
    });

    await transporter.sendMail({
      from: `"Portfolio Contact" <${EMAIL_USER}>`,
      to: EMAIL_USER,
      replyTo: values.email,
      subject: `[Portfolio] ${values.subject}`,
      text: `From: ${values.name} <${values.email}>\n\n${values.message}`,
      html: `
        <p><strong>Name:</strong> ${escapeHtml(values.name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(values.email)}</p>
        <p><strong>Subject:</strong> ${escapeHtml(values.subject)}</p>
        <p><strong>Message:</strong></p>
        <p>${escapeHtml(values.message).replace(/\n/g, "<br />")}</p>
      `,
    });

    return Response.json({ ok: true });
  } catch (error) {
    console.error("EMAIL ERROR 👉", error);
    return Response.json({ ok: false, error: "Failed to send email." }, { status: 500 });
  }
}
