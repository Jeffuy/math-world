import type { MasteryStatus } from "@/learning/domain/types";

export function MasteryMeter({
  score,
  status,
  reviewDueAt,
}: {
  score: number;
  status: MasteryStatus;
  reviewDueAt: string | null;
}) {
  const percentage = Math.round(score * 100);
  return (
    <div className="mastery-meter">
      <div className="mastery-label">
        <span>Understanding</span>
        <strong>{statusLabel(status)}</strong>
      </div>
      <div
        className="mastery-track"
        role="progressbar"
        aria-label="Understanding progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
      >
        <span style={{ width: `${percentage}%` }} />
      </div>
      <p>{statusCopy(status, reviewDueAt)}</p>
    </div>
  );
}

function statusLabel(status: MasteryStatus): string {
  const labels: Record<MasteryStatus, string> = {
    new: "Ready to begin",
    learning: "Building",
    proficient: "Proficient",
    "review-due": "Review ready",
    mastered: "Mastered",
  };
  return labels[status];
}

function statusCopy(status: MasteryStatus, reviewDueAt: string | null): string {
  if (status === "mastered") return "You used the idea successfully after time away.";
  if (status === "review-due") return "A short check can now test what stayed with you.";
  if (status === "proficient") {
    return reviewDueAt
      ? `You can use it today. Retention check: ${new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(reviewDueAt))}.`
      : "You can use it today; a later review will check retention.";
  }
  if (status === "learning") return "Keep connecting the idea across different situations.";
  return "Begin with the representation and build from there.";
}
