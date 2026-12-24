import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { escapeHtml, getMailTransporter, getMailUser } from "@/lib/mail";

export const runtime = "nodejs";

const quoteBodySchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320),
  message: z.string().trim().min(1).max(10000),
  serviceName: z.string().trim().min(1).max(200),
  optionLabel: z.string().trim().max(200).default(""),
  addOns: z.array(z.string().trim().max(200)).max(20).default([]),
  estimateLow: z.number().min(0).max(10_000_000),
  estimateHigh: z.number().min(0).max(10_000_000),
  currency: z.string().trim().max(12).default("USD"),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid request body" }, { status: 400 });
  }

  const parsed = quoteBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: "Missing or invalid fields" },
      { status: 400 }
    );
  }

  const data = parsed.data;

  try {
    const mailUser = getMailUser();
    const transporter = getMailTransporter();
    const estimate = `${data.currency} ${Math.round(data.estimateLow).toLocaleString(
      "en-US"
    )} – ${Math.round(data.estimateHigh).toLocaleString("en-US")}`;
    const addOns =
      data.addOns.length > 0 ? data.addOns.join(", ") : "None selected";

    await transporter.sendMail({
      from: `"Portfolio Quote" <${mailUser}>`,
      replyTo: data.email,
      to: mailUser,
      subject: `New quote enquiry from ${data.name.replace(/[\r\n]+/g, " ")}`,
      html: `
        <p><strong>From:</strong> ${escapeHtml(data.name)} (${escapeHtml(data.email)})</p>
        <p><strong>Service:</strong> ${escapeHtml(data.serviceName)}</p>
        <p><strong>Scope:</strong> ${escapeHtml(data.optionLabel || "Not selected")}</p>
        <p><strong>Add-ons:</strong> ${escapeHtml(addOns)}</p>
        <p><strong>Estimate:</strong> ${escapeHtml(estimate)}</p>
        <p><strong>Project details:</strong></p>
        <pre style="white-space:pre-wrap;font-family:inherit">${escapeHtml(data.message)}</pre>
      `,
    });

    return NextResponse.json(
      { message: "Quote enquiry sent successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Quote mail error:", error);
    return NextResponse.json(
      { message: "Failed to send quote enquiry" },
      { status: 500 }
    );
  }
}
