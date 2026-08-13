import type { Metadata } from "next";
import { CurriculumBrowser } from "@/components/curriculum/curriculum-browser";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Curriculum atlas",
  description: "Explore Mathworld's planned mathematics map from first quantities to the research frontier.",
};

export default function CurriculumPage() {
  return (
    <div className="site-shell curriculum-shell">
      <SiteHeader />
      <main><CurriculumBrowser /></main>
      <footer className="site-footer section-wrap">
        <span className="brand-lockup"><span className="brand-glyph" aria-hidden="true">÷</span> mathworld</span>
        <p>A roadmap that grows as mathematics grows.</p>
      </footer>
    </div>
  );
}
