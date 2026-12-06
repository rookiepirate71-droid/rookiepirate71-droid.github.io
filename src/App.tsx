import { useTheme } from "./useTheme";
import { PALETTES } from "./palettes";
import { BRAND, TAGLINE } from "./content";
import SkipLink from "./components/SkipLink";
import Header from "./components/Header";
import Hero from "./components/Hero";
import SocialProof from "./components/SocialProof";
import { Features } from "./components/Features";
import HowItWorks from "./components/HowItWorks";
import Models from "./components/Models";
import CodeSnippet from "./components/CodeSnippet";
import Pricing from "./components/Pricing";
import { Stats } from "./components/Stats";
import FAQ from "./components/FAQ";
import { Contact } from "./components/Contact";
import CtaBand from "./components/CtaBand";
import Footer from "./components/Footer";

export default function App() {
  const { theme } = useTheme();
  const active = PALETTES.find((p) => p.id === theme) ?? PALETTES[0];
  return (
    <>
      <SkipLink />
      <Header brand={BRAND} />
      <main id="main">
        <Hero brand={BRAND} tagline={TAGLINE} colors={active.colors} />
        <SocialProof />
        <Features />
        <HowItWorks />
        <Models />
        <CodeSnippet />
        <Pricing />
        <Stats />
        <FAQ />
        <Contact />
        <CtaBand />
      </main>
      <Footer brand={BRAND} />
    </>
  );
}
