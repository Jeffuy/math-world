export function Mascot({ size = "medium" }: { size?: "small" | "medium" | "large" }) {
  return (
    <div className={`mascot mascot-${size}`} role="img" aria-label="Pip, the Mathworld guide">
      <span className="mascot-eye mascot-eye-left" />
      <span className="mascot-eye mascot-eye-right" />
      <span className="mascot-smile" />
      <span className="mascot-spark" aria-hidden="true">✦</span>
    </div>
  );
}
