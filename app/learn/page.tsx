import type { Metadata } from "next";
import { LessonPlayer } from "@/components/learning/lesson-player";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Learn",
  description: "Try a guest mathematics lesson and build real understanding.",
};

export default function LearnPage() {
  return (
    <div className="learn-shell">
      <SiteHeader compact />
      <main className="learn-main">
        <LessonPlayer />
      </main>
    </div>
  );
}
