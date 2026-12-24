import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { escapeHtml, getMailTransporter, getMailUser } from "@/lib/mail";

export const runtime = "nodejs";

const receiptBodySchema = z.object({
  amount: z.string().trim().min(1).max(64),
  walletAddress: z
    .string()
    .trim()
    .regex(/^0x[a-fA-F0-9]{40}$/, "Invalid wallet address"),
  txHash: z
    .string()
    .trim()
    .regex(/^0x[a-fA-F0-9]{64}$/, "Invalid transaction hash")
    .optional(),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid request body" }, { status: 400 });
  }

  const parsed = receiptBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: "Missing or invalid fields" },
      { status: 400 }
    );
  }

  const { amount, walletAddress, txHash } = parsed.data;

  try {
    const mailUser = getMailUser();
    const transporter = getMailTransporter();

    await transporter.sendMail({
      from: `"ETH Receipt" <${mailUser}>`,
      to: mailUser,
      subject: `Received ${amount} ETH from ${walletAddress}`,
      html: `
      <div style="max-width:400px;margin:40px auto;padding:24px;background:#18181b;border-radius:12px;box-shadow:0 2px 12px rgba(0,0,0,0.15);font-family:Inter,Arial,sans-serif;color:#f4f4f5;">
        <div style="text-align:center;margin-bottom:24px;">
        <img src="https://cryptologos.cc/logos/ethereum-eth-logo.png?v=029" alt="Ethereum" width="48" height="48" style="display:block;margin:0 auto 8px;" />
        <h2 style="margin:0;font-size:1.5rem;color:#fff;">ETH Tip Receipt</h2>
        <span style="display:inline-block;margin-top:8px;padding:4px 12px;background:#27272a;border-radius:8px;font-size:0.95rem;color:#a3e635;letter-spacing:0.5px;">CONFIRMED</span>
        </div>
        <div style="background:#23232b;padding:16px 20px;border-radius:8px;margin-bottom:18px;">
        <p style="margin:0 0 8px 0;font-size:1.1rem;color:#a3e635;"><strong>Amount Received:</strong></p>
        <p style="margin:0;font-size:1.3rem;color:#fff;"><strong>${escapeHtml(amount)} ETH</strong></p>
        </div>
        <div style="margin-bottom:18px;">
        <p style="margin:0 0 6px 0;font-size:1.05rem;color:#a1a1aa;"><strong>From Wallet:</strong></p>
        <code style="background:#18181b;padding:6px 10px;border-radius:6px;color:#f4f4f5;font-size:0.97rem;word-break:break-all;display:block;">${escapeHtml(walletAddress)}</code>
        </div>
        ${
          txHash
            ? `<div style="margin-bottom:18px;">
        <p style="margin:0 0 6px 0;font-size:1.05rem;color:#a1a1aa;"><strong>Transaction:</strong></p>
        <code style="background:#18181b;padding:6px 10px;border-radius:6px;color:#f4f4f5;font-size:0.97rem;word-break:break-all;display:block;">${escapeHtml(txHash)}</code>
        </div>`
            : ""
        }
        <div style="text-align:center;margin-top:24px;">
        <span style="font-size:0.95rem;color:#71717a;">Thank you for using our Web3 service.</span>
        </div>
      </div>
      `,
    });

    return NextResponse.json(
      { message: "Email sent successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Receipt mail error:", error);
    return NextResponse.json(
      { message: "Failed to send email" },
      { status: 500 }
    );
  }
}
