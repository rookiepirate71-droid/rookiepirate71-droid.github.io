const LOGO_COUNT = 6;

export function SocialProof() {
  return (
    <section aria-label="Social proof" className="social-proof">
      <div className="container">
        <div className="glass">
          <p className="eyebrow">Trusted-by style placeholder</p>
          <ul className="logo-strip">
            {Array.from({ length: LOGO_COUNT }, (_, index) => {
              const label = `Logo ${index + 1}`;
              return (
                <li key={label} className="logo-placeholder" aria-label={label}>
                  <svg
                    viewBox="0 0 120 48"
                    role="img"
                    aria-hidden="true"
                    width="120"
                    height="48"
                  >
                    <rect
                      x="1"
                      y="1"
                      width="118"
                      height="46"
                      rx="8"
                      fill="none"
                      stroke="currentColor"
                      strokeDasharray="4 4"
                    />
                  </svg>
                  <span>{label}</span>
                </li>
              );
            })}
          </ul>
          <p className="note">Placeholder — no real customers implied.</p>
        </div>
      </div>
    </section>
  );
}

export default SocialProof;
