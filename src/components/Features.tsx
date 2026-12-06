import { FEATURES } from "../content";

interface Feature {
  title: string;
  body: string;
}

// Fictional concept fallback used only if FEATURES from ../content is missing or empty. (Concept.)
const FALLBACK_FEATURES: readonly Feature[] = [
  {
    title: "Serverless GPU inference",
    body: "Run models without provisioning servers; cold starts minimized. (Concept.)",
  },
  {
    title: "Model hosting",
    body: "Host your own checkpoints or open models behind one endpoint. (Concept.)",
  },
  {
    title: "Autoscaling",
    body: "Scale to zero; burst to capacity automatically. (Concept.)",
  },
  {
    title: "OpenAI-compatible API",
    body: "Drop-in REST + streaming; bring your existing clients. (Concept.)",
  },
];

function isFeature(item: unknown): item is Feature {
  if (typeof item !== "object" || item === null) return false;
  const candidate = item as Partial<Feature>;
  return typeof candidate.title === "string" && typeof candidate.body === "string";
}

function resolveFeatures(source: unknown): readonly Feature[] {
  if (!Array.isArray(source)) return FALLBACK_FEATURES;
  const valid = source.filter(isFeature);
  return valid.length > 0 ? valid : FALLBACK_FEATURES;
}

export function Features() {
  const features = resolveFeatures(FEATURES);

  return (
    <section id="features" aria-labelledby="features-title">
      <div className="container">
        <h2 id="features-title">Features</h2>
        <div className="grid">
          {features.map((feature) => (
            <article key={feature.title} className="glass card">
              <h3>{feature.title}</h3>
              <p>{feature.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
