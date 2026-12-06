// Fictional concept component. Part of a hypothetical demo; nothing here is real.
//
// Ordered list of 3 steps sourced from HOW_IT_WORKS in ../content.
// Falls back to an inline fictional list if ../content is missing, HOW_IT_WORKS
// is absent, or it does not yield 3 valid steps. TypeScript strict.

import * as content from "../content";

export interface HowItWorksStep {
  step: string;
  title: string;
  body: string;
}

const STEP_COUNT = 3;

// Inline fallback — fictional concept wording; no real claims.
const FALLBACK_STEPS: readonly HowItWorksStep[] = [
  { step: "1", title: "Pick or upload a model", body: "Choose a hosted model or push your own weights. (Concept.)" },
  { step: "2", title: "Get an endpoint + key", body: "One API key; OpenAI-compatible base URL. (Concept.)" },
  { step: "3", title: "Call + scale", body: "Send requests; we autoscale GPUs. Pay per use. (Concept.)" },
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isStep(value: unknown): value is HowItWorksStep {
  if (!isRecord(value)) return false;
  return (
    typeof value.step === "string" &&
    typeof value.title === "string" &&
    typeof value.body === "string"
  );
}

function readSteps(mod: unknown): readonly HowItWorksStep[] {
  if (!isRecord(mod)) return [];
  const value = mod["HOW_IT_WORKS"];
  if (!Array.isArray(value)) return [];
  return value.filter(isStep);
}

const STEPS: readonly HowItWorksStep[] = (() => {
  const fromContent = readSteps(content);
  const source = fromContent.length >= STEP_COUNT ? fromContent : FALLBACK_STEPS;
  return source.slice(0, STEP_COUNT);
})();

export function HowItWorks() {
  return (
    <section id="how" aria-labelledby="how-title">
      <h2 id="how-title">How it works</h2>
      <ol className="how-it-works-steps">
        {STEPS.map((step) => (
          <li key={`${step.step}-${step.title}`} className="card glass">
            <h3>{step.title}</h3>
            <p>{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default HowItWorks;
