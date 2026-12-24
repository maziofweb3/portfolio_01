import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { escapeHtml, getMailTransporter, getMailUser } from "@/lib/mail";

export const runtime = "nodejs";

const contactBodySchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320),
  message: z.string().trim().min(1).max(10000),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid request body" }, { status: 400 });
  }

  const parsed = contactBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: "Missing or invalid fields" },
      { status: 400 }
    );
  }

  const { name, email, message } = parsed.data;

  try {
    const mailUser = getMailUser();
    const transporter = getMailTransporter();

    await transporter.sendMail({
      // Gmail rejects sending from a visitor's address, so send from our own
      // mailbox and route replies to the visitor with Reply-To.
      from: `"Portfolio Contact" <${mailUser}>`,
      replyTo: email,
      to: mailUser,
      subject: `New message from ${name.replace(/[\r\n]+/g, " ")}`,
      html: `
        <p><strong>From:</strong> ${escapeHtml(name)} (${escapeHtml(email)})</p>
        <p><strong>Message:</strong></p>
        <pre style="white-space:pre-wrap;font-family:inherit">${escapeHtml(message)}</pre>
      `,
    });

    return NextResponse.json(
      { message: "Email sent successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Contact mail error:", error);
    return NextResponse.json(
      { message: "Failed to send email" },
      { status: 500 }
    );
  }
}
