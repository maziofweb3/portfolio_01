import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { getMergedSection, getSection, upsertSection } from "@/lib/db/content";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { BadRequestError, getFile, resolveEditableText, resolveJson } from "@/lib/cms";
import { tipContentSchema } from "@/lib/validation/content";

export const runtime = "nodejs";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const content = await getMergedSection("tip");
    return NextResponse.json(content);
  } catch (error) {
    console.error("Tip GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch content" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const form = await request.formData();
    const existing = await getSection("tip");

    const data: Record<string, unknown> = {
      title: resolveEditableText(
        form,
        "title",
        existing?.title,
        "Support My Work with a Tip"
      ),
      description: resolveEditableText(form, "description", existing?.description, ""),
      cardTitle: resolveEditableText(
        form,
        "cardTitle",
        existing?.cardTitle,
        "Send a Crypto Tip"
      ),
      cardDescription: resolveEditableText(
        form,
        "cardDescription",
        existing?.cardDescription,
        ""
      ),
      walletAddress: resolveEditableText(
        form,
        "walletAddress",
        existing?.walletAddress,
        ""
      ),
      acceptedTokens: resolveJson(
        form,
        "acceptedTokens",
        existing?.acceptedTokens,
        ["ETH"]
      ),
      note: resolveEditableText(form, "note", existing?.note, ""),
      nestugeEnabled:
        form.get("nestugeEnabled") === null
          ? Boolean(existing?.nestugeEnabled)
          : form.get("nestugeEnabled") === "true",
      nestugeUrl: resolveEditableText(
        form,
        "nestugeUrl",
        existing?.nestugeUrl,
        ""
      ),
      nestugeTitle: resolveEditableText(
        form,
        "nestugeTitle",
        existing?.nestugeTitle,
        "Tip with Nestuge"
      ),
      nestugeDescription: resolveEditableText(
        form,
        "nestugeDescription",
        existing?.nestugeDescription,
        "Pay securely with card, bank transfer or mobile money via Nestuge."
      ),
      nestugeButtonText: resolveEditableText(
        form,
        "nestugeButtonText",
        existing?.nestugeButtonText,
        "Continue to Nestuge"
      ),
      nestugeAmounts: resolveJson(
        form,
        "nestugeAmounts",
        existing?.nestugeAmounts,
        ["5", "10", "25", "50"]
      ),
      showCrypto:
        form.get("showCrypto") === null
          ? existing?.showCrypto === undefined
            ? true
            : Boolean(existing.showCrypto)
          : form.get("showCrypto") === "true",
    };

    const qrFile = getFile(form, "qrImage");
    if (qrFile) {
      const upload = await uploadToCloudinary(qrFile, "portfolio/tip");
      data.qrImage = {
        url: upload.secure_url,
        alt: "Tip QR code",
        type: "image",
        filename: qrFile.name,
      };
    } else if (form.get("remove_qr_image") === "true") {
      delete data.qrImage;
    } else if (existing?.qrImage) {
      data.qrImage = existing.qrImage;
    }

    const parsed = tipContentSchema.safeParse(data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid content", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const content = await upsertSection("tip", parsed.data);
    return NextResponse.json(content);
  } catch (error) {
    if (error instanceof BadRequestError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Tip POST error:", error);
    return NextResponse.json(
      { error: "Failed to save content" },
      { status: 500 }
    );
  }
}
