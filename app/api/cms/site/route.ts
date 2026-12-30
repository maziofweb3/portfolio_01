import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { getMergedSection, getSection, upsertSection } from "@/lib/db/content";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { BadRequestError, getFile, resolveEditableText, resolveJson } from "@/lib/cms";
import { siteContentSchema } from "@/lib/validation/content";
import { isValidUiTheme, UI_THEMES, type UiThemeId } from "@/lib/ui-themes/registry";

export const runtime = "nodejs";

const ALL_THEME_IDS: UiThemeId[] = UI_THEMES.map((theme) => theme.id);

function resolveBoolean(
  form: FormData,
  key: string,
  existing: unknown,
  fallback: boolean
): boolean {
  const raw = form.get(key);
  if (typeof raw === "string") {
    if (raw === "true") return true;
    if (raw === "false") return false;
  }
  if (typeof existing === "boolean") return existing;
  return fallback;
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const content = await getMergedSection("site");
    return NextResponse.json(content);
  } catch (error) {
    console.error("Site GET error:", error);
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
    const existing = await getSection("site");

    const rawDefaultTheme = resolveEditableText(
      form,
      "defaultUiTheme",
      existing?.defaultUiTheme,
      "terminal"
    );
    const defaultUiTheme: UiThemeId = isValidUiTheme(rawDefaultTheme)
      ? rawDefaultTheme
      : "terminal";

    const rawEnabled = resolveJson<unknown>(
      form,
      "enabledThemes",
      existing?.enabledThemes,
      ALL_THEME_IDS
    );
    const validEnabled = Array.isArray(rawEnabled)
      ? Array.from(new Set(rawEnabled.filter((id): id is UiThemeId => isValidUiTheme(id))))
      : [...ALL_THEME_IDS];
    const enabledThemes = validEnabled.includes(defaultUiTheme)
      ? validEnabled
      : [defaultUiTheme, ...validEnabled];

    const data: Record<string, unknown> = {
      brandName: resolveEditableText(
        form,
        "brandName",
        existing?.brandName,
        "Somtochukwu"
      ),
      navItems: resolveJson(form, "navItems", existing?.navItems, []),
      footerText: resolveEditableText(
        form,
        "footerText",
        existing?.footerText,
        "SOMTOCHUKWU - ALL RIGHTS RESERVED"
      ),
      footerSourceLabel: resolveEditableText(
        form,
        "footerSourceLabel",
        existing?.footerSourceLabel,
        "[SOURCE]"
      ),
      footerSourceUrl: resolveEditableText(
        form,
        "footerSourceUrl",
        existing?.footerSourceUrl,
        ""
      ),
      defaultUiTheme,
      enabledThemes: enabledThemes.length > 0 ? enabledThemes : ALL_THEME_IDS,
      showThemeSwitcher: resolveBoolean(
        form,
        "showThemeSwitcher",
        existing?.showThemeSwitcher,
        true
      ),
      showCustomPointer: resolveBoolean(
        form,
        "showCustomPointer",
        existing?.showCustomPointer,
        true
      ),
      workbenchHandle: resolveEditableText(
        form,
        "workbenchHandle",
        existing?.workbenchHandle,
        "mazi@lagos"
      ),
      workbenchRepo: resolveEditableText(
        form,
        "workbenchRepo",
        existing?.workbenchRepo,
        "~/portfolio · main"
      ),
      workbenchRole: resolveEditableText(
        form,
        "workbenchRole",
        existing?.workbenchRole,
        "developer"
      ),
      workbenchFocus: resolveEditableText(
        form,
        "workbenchFocus",
        existing?.workbenchFocus,
        "Web2 + Web3"
      ),
      workbenchStatus: resolveEditableText(
        form,
        "workbenchStatus",
        existing?.workbenchStatus,
        "open"
      ),
      printClosingTitle: resolveEditableText(
        form,
        "printClosingTitle",
        existing?.printClosingTitle,
        "Have a project in mind? Let's talk about it."
      ),
      printClosingCtaLabel: resolveEditableText(
        form,
        "printClosingCtaLabel",
        existing?.printClosingCtaLabel,
        "Get in touch"
      ),
      printClosingCtaHref: resolveEditableText(
        form,
        "printClosingCtaHref",
        existing?.printClosingCtaHref,
        "/contact"
      ),
    };

    const brandFile = getFile(form, "brandImage");
    if (brandFile) {
      const upload = await uploadToCloudinary(brandFile, "portfolio/site");
      data.brandImage = {
        url: upload.secure_url,
        alt: String(data.brandName || "Logo"),
        type: "image",
        filename: brandFile.name,
      };
    } else if (form.get("remove_brand_image") === "true") {
      delete data.brandImage;
    } else if (existing?.brandImage) {
      data.brandImage = existing.brandImage;
    }

    const backgroundFile = getFile(form, "backgroundImage");
    if (backgroundFile) {
      const upload = await uploadToCloudinary(
        backgroundFile,
        "portfolio/site"
      );
      data.backgroundImage = {
        url: upload.secure_url,
        alt: "",
        type: "image",
        filename: backgroundFile.name,
      };
    } else if (form.get("remove_background_image") === "true") {
      delete data.backgroundImage;
    } else if (existing?.backgroundImage) {
      data.backgroundImage = existing.backgroundImage;
    }

    const parsed = siteContentSchema.safeParse(data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid content", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const content = await upsertSection("site", parsed.data);
    return NextResponse.json(content);
  } catch (error) {
    if (error instanceof BadRequestError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Site POST error:", error);
    return NextResponse.json(
      { error: "Failed to save content" },
      { status: 500 }
    );
  }
}
