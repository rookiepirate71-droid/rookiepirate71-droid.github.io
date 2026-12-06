import { MODELS } from "../content";

// Clearly-fictional fallback example names — NOT real models or partnerships.
// Used only if MODELS cannot be imported or is empty.
const FALLBACK_MODELS: readonly string[] = [
  "Example-7B-Chat",
  "Example-70B-Instruct",
  "Example-Vision",
  "Example-Embed",
  "Example-Image",
  "Example-Audio",
];

const NOTE = "Example names — no real models or partnerships.";

function resolveModels(models: readonly string[] | undefined): readonly string[] {
  if (!Array.isArray(models)) return FALLBACK_MODELS;
  const names = models.filter((name): name is string => typeof name === "string" && name.trim().length > 0);
  return names.length > 0 ? names : FALLBACK_MODELS;
}

const MODEL_NAMES: readonly string[] = resolveModels(MODELS);

export function Models() {
  return (
    <section id="models" aria-labelledby="models-title" className="glass">
      <h2 id="models-title">Models</h2>
      <div className="grid">
        {MODEL_NAMES.map((name) => (
          <div key={name} className="glass">
            {name}
          </div>
        ))}
      </div>
      <p className="glass">{NOTE}</p>
    </section>
  );
}

export default Models;
