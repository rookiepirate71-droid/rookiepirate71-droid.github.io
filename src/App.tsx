import { useTheme } from "./useTheme";
import { PALETTES } from "./palettes";
import SkipLink from "./components/SkipLink";
import Header from "./components/Header";
import Hero from "./components/Hero";
import { Work } from "./components/Work";
import { About } from "./components/About";
import { Contact } from "./components/Contact";
import Footer from "./components/Footer";

const BRAND = "3d minimal";
const TAGLINE = "A minimal 3D studio. Placeholder tagline — replace with your real one-liner.";

export default function App() {
  const { theme } = useTheme();
  const active = PALETTES.find((p) => p.id === theme) ?? PALETTES[0];
  return (
    <>
      <SkipLink />
      <Header brand={BRAND} />
      <main id="main">
        <Hero brand={BRAND} tagline={TAGLINE} colors={active.colors} />
        <Work />
        <About />
        <Contact />
      </main>
      <Footer brand={BRAND} />
    </>
  );
}
