import type { NumberBondContent } from "@/learning/domain/types";

type PresentedNumberBond = Omit<NumberBondContent, "whole" | "partA" | "partB"> & {
  whole: number | "?";
  partA: number | "?";
  partB: number | "?";
};

export function NumberBond({
  bond,
  ariaLabel,
}: {
  bond: PresentedNumberBond;
  ariaLabel?: string;
}) {
  const showLabels = bond.showLabels ?? false;
  const defaultLabel = showLabels
    ? `Whole ${bond.whole}; parts ${bond.partA} and ${bond.partB}`
    : `Connected diagram: top circle ${bond.whole}; lower circles ${bond.partA} and ${bond.partB}`;
  return (
    <span
      aria-label={ariaLabel ?? defaultLabel}
      className="number-bond"
      role="img"
    >
      <span className="number-bond-node number-bond-whole">
        {showLabels && <span>Whole</span>}
        <strong>{bond.whole}</strong>
      </span>
      <svg aria-hidden="true" className="number-bond-links" viewBox="0 0 240 80">
        <path d="M120 4 L58 76 M120 4 L182 76" />
      </svg>
      <span className="number-bond-parts">
        <span className="number-bond-node">
          {showLabels && <span>Part</span>}
          <strong>{bond.partA}</strong>
        </span>
        <span className="number-bond-node number-bond-node-mint">
          {showLabels && <span>Part</span>}
          <strong>{bond.partB}</strong>
        </span>
      </span>
    </span>
  );
}
