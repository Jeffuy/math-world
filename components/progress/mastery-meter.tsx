export function MasteryMeter({ score }: { score: number }) {
  const percentage = Math.round(score * 100);
  return (
    <div className="mastery-meter">
      <div className="mastery-label">
        <span>Understanding</span>
        <strong>{percentage}%</strong>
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
      <p>Built from independent, transfer, recovery, and later review evidence</p>
    </div>
  );
}
