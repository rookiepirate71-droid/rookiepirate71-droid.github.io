// Footer.tsx — "banger" footer: kicker + giant brand, CTA, link grid, socials + location
// placeholders, small print, dithered accent, palette switcher, back-to-top.
// No invented info: only the brand prop, fixed UI copy from the brief, clearly-marked
// placeholders, and © <current year> + brand. Semantic <footer>; nothing invented.

import { PaletteSwitcher } from "./PaletteSwitcher";

export function Footer({ brand }: { brand: string }) {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        {/* banger */}
        <div className="banger">
          <p className="footer-kicker">Start a project</p>
          <p className="footer-giant">{brand}</p>
          <a className="btn" href="#contact">
            Get in touch
          </a>
        </div>

        {/* dithered accent: self-contained ordered-dither (checkerboard) swatch, decorative only */}
        <div className="footer-dither dither-accent" aria-hidden="true">
          <svg width="100%" height="12" focusable="false" aria-hidden="true">
            <defs>
              <pattern id="footer-dither-pattern" width="4" height="4" patternUnits="userSpaceOnUse">
                <rect x="0" y="0" width="1" height="1" fill="var(--accent)" />
                <rect x="2" y="0" width="1" height="1" fill="var(--accent)" />
                <rect x="1" y="1" width="1" height="1" fill="var(--accent)" />
                <rect x="3" y="1" width="1" height="1" fill="var(--accent)" />
                <rect x="0" y="2" width="1" height="1" fill="var(--accent)" />
                <rect x="2" y="2" width="1" height="1" fill="var(--accent)" />
                <rect x="1" y="3" width="1" height="1" fill="var(--accent)" />
                <rect x="3" y="3" width="1" height="1" fill="var(--accent)" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#footer-dither-pattern)" />
          </svg>
        </div>

        {/* minimal link grid */}
        <div className="footer-grid">
          <nav className="footer-links" aria-label="Footer">
            <ul>
              <li>
                <a href="#work">Work</a>
              </li>
              <li>
                <a href="#about">About</a>
              </li>
              <li>
                <a href="#contact">Contact</a>
              </li>
            </ul>
          </nav>

          {/* socials placeholders: no real accounts, links are intentionally inert */}
          <nav className="footer-socials" aria-label="Socials">
            <ul>
              <li>
                <a href="#">Social placeholder 1</a>
              </li>
              <li>
                <a href="#">Social placeholder 2</a>
              </li>
              <li>
                <a href="#">Social placeholder 3</a>
              </li>
            </ul>
          </nav>

          {/* location placeholder */}
          <address className="footer-location">Location placeholder</address>
        </div>

        <div className="footer-controls">
          <PaletteSwitcher />
        </div>

        <div className="footer-bottom">
          <small className="footer-smallprint">
            © {year} {brand}
          </small>
          <a className="footer-back-to-top" href="#main">
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
