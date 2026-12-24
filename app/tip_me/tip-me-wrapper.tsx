"use client";

import dynamic from "next/dynamic";
import type { TipContent } from "@/lib/validation/content";
import { TipPageSkeleton } from "@/components/loading/skeletons";

// Wallet connectors and RainbowKit touch browser-only APIs, so the tipping
// experience is loaded client-side only and kept off every other route.
const TipMeClient = dynamic(() => import("./tip-me-client"), {
  ssr: false,
  loading: () => <TipPageSkeleton />,
});

export default function TipMeWrapper({ tip }: { tip: TipContent }) {
  return <TipMeClient tip={tip} />;
}
