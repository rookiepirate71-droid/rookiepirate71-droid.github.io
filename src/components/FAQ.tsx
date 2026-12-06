import * as contentModule from "../content";

/** One FAQ entry: question + answer. */
export type FaqItem = {
  q: string;
  a: string;
};

/**
 * Inline fallback used when ../content does not provide a usable FAQ list.
 * Fictional concept only — no real product, company, pricing, or claims.
 */
const FALLBACK_FAQ: readonly FaqItem[] = [
  {
    q: "Is this a real product?",
    a: "No. This is a fictional concept demo. No real company, product, pricing, or functionality is being offered.",
  },
  {
    q: "Are any numbers or claims real?",
    a: "No. Any figures shown are illustrative examples, not measured results.",
  },
  {
    q: "Can I sign up or use it for real?",
    a: "No. Nothing here implies a real service, signup, or offering exists.",
  },
];

/** Narrow unknown input to a clean FaqItem[]; drop anything malformed. */
function toFaqItems(value: unknown): FaqItem[] {
  if (!Array.isArray(value)) return [];
  const items: FaqItem[] = [];
  for (const entry of value as unknown[]) {
    if (typeof entry !== "object" || entry === null) continue;
    const q = (entry as { q?: unknown }).q;
    const a = (entry as { a?: unknown }).a;
    if (typeof q !== "string" || typeof a !== "string") continue;
    items.push({ q, a });
  }
  return items;
}

// Namespace import + runtime validation: fall back to inline content if
// ../content has no usable FAQ export. (Static ESM named imports would
// hard-fail at module load instead of allowing a fallback.)
const importedFaq: unknown = (contentModule as { FAQ?: unknown }).FAQ;

export function FAQ() {
  const fromContent = toFaqItems(importedFaq);
  const items: FaqItem[] = fromContent.length > 0 ? fromContent : [...FALLBACK_FAQ];

  return (
    <section id="faq" aria-labelledby="faq-title" className="glass">
      <h2 id="faq-title">FAQ</h2>
      <ul className="faq-list">
        {items.map((item, index) => (
          <li key={`${item.q}-${index}`}>
            {/* Native <details>/<summary>: keyboard + screen-reader support with no JS. */}
            <details>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default FAQ;
