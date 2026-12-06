import { PRICING } from "../content";

export interface PricingTier {
  tier: string;
  price: string;
  body: string;
}

// Fictional concept. Example prices only — no real numbers, offers, or partnerships.
// Inline fallback used only if PRICING from ../content is missing, empty, or invalid.
const FALLBACK_PRICING: readonly PricingTier[] = [
  {
    tier: "Pay-as-you-go",
    price: "example",
    body: "Per-token / per-second GPU time. Scale to zero. (Fictional.)",
  },
  {
    tier: "Pro",
    price: "example",
    body: "Higher limits, priority capacity, observability. (Fictional.)",
  },
  {
    tier: "Enterprise",
    price: "example",
    body: "Dedicated capacity, SSO, VPC, SLA. (Fictional.)",
  },
];

const TIER_COUNT = 3;
const EXAMPLE_PRICE = "example";

function isPricingTier(item: unknown): item is PricingTier {
  if (typeof item !== "object" || item === null) return false;
  const candidate = item as Partial<PricingTier>;
  // Price is not trusted from source data; it is always rendered as example/fictional.
  return typeof candidate.tier === "string" && typeof candidate.body === "string";
}

// Resolve to exactly TIER_COUNT tiers: take PRICING entries first, pad short lists,
// and fall back to the inline fictional list when PRICING is missing/empty/invalid.
function resolvePricing(source: unknown): readonly PricingTier[] {
  const valid = Array.isArray(source) ? source.filter(isPricingTier) : [];
  const pool = valid.length > 0 ? valid : FALLBACK_PRICING;
  const tiers: PricingTier[] = [];

  for (let index = 0; index < TIER_COUNT; index += 1) {
    const tier = pool[index];
    const fallback = FALLBACK_PRICING[index];

    if (tier !== undefined) {
      tiers.push({
        tier: tier.tier,
        // Prices are always presented as example/fictional — never real numbers as fact.
        price: EXAMPLE_PRICE,
        body: tier.body,
      });
    } else if (fallback !== undefined) {
      tiers.push(fallback);
    }
  }

  return tiers;
}

const TIERS: readonly PricingTier[] = resolvePricing(PRICING);

export function Pricing() {
  return (
    <section id="pricing" aria-labelledby="pricing-title" className="pricing">
      <h2 id="pricing-title">Pricing</h2>
      <p className="pricing-note">
        Fictional concept — example prices only; no real numbers or offers are presented as fact.
      </p>
      <div className="grid pricing-grid">
        {TIERS.map((tier, index) => (
          <article key={`${tier.tier}-${index}`} className="glass pricing-card">
            <h3>{tier.tier}</h3>
            <p className="pricing-price">
              <span className="pricing-amount">{tier.price}</span>{" "}
              <span className="pricing-tag">example · fictional price</span>
            </p>
            <p className="pricing-body">{tier.body}</p>
          </article>
        ))}
      </div>
      <p className="pricing-cta">
        <a className="btn" href="#contact">
          Contact
        </a>
      </p>
    </section>
  );
}

export default Pricing;
