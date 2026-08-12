"use client";

import Link from "next/link";
import { useState } from "react";
import { Mascot } from "@/components/mascot/mascot";

export function QuantityDiscovery() {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="hero-playground hero-discovery" aria-label="A tiny subitising discovery">
      <div className="playground-topline">
        <span>Try one idea</span>
        <span className="lesson-step">No score</span>
      </div>
      <p className="playground-question">
        {revealed
          ? "Two familiar pairs make one whole of four."
          : "Can you notice this small amount as a whole?"}
      </p>
      <div
        aria-label="Four sparks arranged as two visible pairs"
        className={`spark-cluster spark-cluster-subitize ${revealed ? "spark-cluster-parts" : ""}`}
      >
        <i /><i /><i /><i />
      </div>

      {!revealed ? (
        <button
          className="button button-primary hero-discovery-action"
          onClick={() => setRevealed(true)}
          type="button"
        >
          Reveal the pattern <span aria-hidden="true">→</span>
        </button>
      ) : (
        <div className="playground-footer hero-discovery-result" aria-live="polite">
          <Mascot size="small" />
          <p>
            <strong>You can see four as two and two.</strong><br />
            Small structures can reveal a whole without counting every object one by one.
          </p>
          <Link className="text-link" href="/learn">Continue learning →</Link>
        </div>
      )}
    </div>
  );
}
