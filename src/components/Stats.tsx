import * as content from "../content";

/**
 * Single illustrative example figure.
 * Values are always "example" — NOT real benchmarks or measured results.
 */
interface StatItem {
  value: string;
  label: string;
}

/** Inline fallback used only if ../content does not provide STATS_EXAMPLE. */
const INLINE_FALLBACK: readonly StatItem[] = [
  { value: "example", label: "p50 latency (illustrative)" },
  { value: "example", label: "tokens/sec (illustrative)" },
  { value: "example", label: "models hostable (illustrative)" },
  { value: "example", label: "regions (illustrative)" },
];

function isStatItem(item: unknown): item is StatItem {
  if (typeof item !== "object" || item === null) return false;
  const record = item as Record<string, unknown>;
  return typeof record.value === "string" && typeof record.label === "string";
}

function resolveStats(): readonly StatItem[] {
  const imported: unknown = (content as { STATS_EXAMPLE?: unknown }).STATS_EXAMPLE;
  if (Array.isArray(imported) && imported.length > 0 && imported.every(isStatItem)) {
    return imported;
  }
  return INLINE_FALLBACK;
}

const STATS_EXAMPLE: readonly StatItem[] = resolveStats();

export function Stats() {
  return (
    <section aria-label="Illustrative example figures" className="stats">
      <div className="container">
        <p className="eyebrow">Example figures — not measured results</p>
        <div className="grid">
          {STATS_EXAMPLE.map((item, index) => (
            <div className="stat" key={`${item.label}-${index}`}>
              <span className="stat-value">example</span>
              <span className="stat-label">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
