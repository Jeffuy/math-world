import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { WorldMap } from "@/components/world/world-map";

export const metadata: Metadata = {
  title: "The Counting Wilds",
  description: "Explore Mathworld's first connected learning world.",
};

export default function WorldPage() {
  return (
    <div className="world-shell">
      <SiteHeader />
      <main><WorldMap /></main>
    </div>
  );
}
