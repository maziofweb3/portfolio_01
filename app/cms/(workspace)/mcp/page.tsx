import { headers } from "next/headers";

import McpCmsClient from "./mcp-client";

export const dynamic = "force-dynamic";

export default async function McpCmsPage() {
    const headerStore = await headers();
    const host =
        headerStore.get("x-forwarded-host") ||
        headerStore.get("host") ||
        "maziofweb3.online";
    const proto =
        headerStore.get("x-forwarded-proto") ||
        (host.startsWith("localhost") || host.startsWith("127.0.0.1")
            ? "http"
            : "https");

    return <McpCmsClient origin={`${proto}://${host}`} />;
}
