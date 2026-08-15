import { AssetImage } from "@/components/world/asset-image";
import { pipAssetFor, type PipExpression } from "@/components/world/illustrated-assets";

export type { PipExpression } from "@/components/world/illustrated-assets";

export function Mascot({
  size = "medium",
  expression = "idle",
  explorer = false,
}: {
  size?: "small" | "medium" | "large";
  expression?: PipExpression;
  explorer?: boolean;
}) {
  if (explorer) {
    const asset = pipAssetFor(expression);
    return (
      <div
        aria-label={`Pip, the Mathworld guide, ${expression}`}
        className={`mascot mascot-${size} mascot-illustrated mascot-${expression}`}
        data-pip-asset={asset}
        role="img"
      >
        <AssetImage alt="" aria-hidden="true" className="mascot-illustrated-image" fill sizes="96px" src={asset} />
      </div>
    );
  }
  return (
    <div
      className={`mascot mascot-${size} mascot-${expression}`}
      role="img"
      aria-label={`Pip, the Mathworld guide, ${expression}`}
    >
      <span className="mascot-compass" aria-hidden="true" />
      <span className="mascot-eye mascot-eye-left" />
      <span className="mascot-eye mascot-eye-right" />
      <span className="mascot-smile" />
      <span className="mascot-foot mascot-foot-left" />
      <span className="mascot-foot mascot-foot-right" />
      <span className="mascot-arm" />
      <span className="mascot-spark" aria-hidden="true">✦</span>
    </div>
  );
}
