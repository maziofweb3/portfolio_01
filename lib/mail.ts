import "server-only";

import nodemailer from "nodemailer";

export function getMailTransporter() {
  const user = process.env.MAIL_USER;
  const pass = process.env.MAIL_PASS;

  if (!user || !pass) {
    throw new Error("Missing MAIL_USER or MAIL_PASS environment variables");
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });
}

export function getMailUser(): string {
  const user = process.env.MAIL_USER;
  if (!user) {
    throw new Error("Missing MAIL_USER environment variable");
  }
  return user;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
