"use client";

import Link from "next/link";
import { useState } from "react";
import { Mascot } from "@/components/mascot/mascot";

type Prediction = "same" | "more";

export function QuantityDiscovery() {
  const [spread, setSpread] = useState(false);
  const [prediction, setPrediction] = useState<Prediction | null>(null);

  return (
    <div className="hero-playground hero-discovery" aria-label="A tiny quantity discovery">
      <div className="playground-topline">
        <span>Try one idea</span>
        <span className="lesson-step">No score</span>
      </div>
      <p className="playground-question">
        {spread ? "The sparks moved apart. Are there still five?" : "Notice this group of five sparks."}
      </p>
      <div
        aria-label={`Five sparks arranged ${spread ? "far apart" : "close together"}`}
        className={`spark-cluster ${spread ? "spark-cluster-spread" : ""}`}
      >
        <i /><i /><i /><i /><i />
      </div>

      {!spread ? (
        <button className="button button-primary hero-discovery-action" onClick={() => setSpread(true)} type="button">
          Move them apart <span aria-hidden="true">→</span>
        </button>
      ) : prediction === null ? (
        <div className="hero-discovery-choices" aria-label="Choose what you predict">
          <button onClick={() => setPrediction("same")} type="button">Still five</button>
          <button onClick={() => setPrediction("more")} type="button">More than five</button>
        </div>
      ) : (
        <div className="playground-footer hero-discovery-result" aria-live="polite">
          <Mascot size="small" />
          <p>
            <strong>{prediction === "same" ? "Yes—the quantity stayed five." : "It can look like more, but it stayed five."}</strong><br />
            Moving a collection changes its shape, not how many it has.
          </p>
          <Link className="text-link" href="/learn">Continue this idea →</Link>
        </div>
      )}
    </div>
  );
}
