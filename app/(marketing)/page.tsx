import "@/components/landing/landing.css";
import { CtaBannerSection } from "@/components/landing/cta-banner-section";
import { FaqSection } from "@/components/landing/faq-section";
import { HeroSection } from "@/components/landing/hero-section";
import { HowItWorksSection } from "@/components/landing/how-it-works-section";
import { LandingProvider } from "@/components/landing/landing-context";
import { LandingModals } from "@/components/landing/landing-modals";
import { PillarsShowcaseSection } from "@/components/landing/pillars-showcase-section";
import { PreviewStripSection } from "@/components/landing/preview-strip-section";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import { StoriesSection } from "@/components/landing/stories-section";
import { WhySection } from "@/components/landing/why-section";

export default function LandingPage() {
  return (
    <LandingProvider>
      <SiteHeader />
      <main>
        <HeroSection />
        <PreviewStripSection />
        <WhySection />
        <PillarsShowcaseSection />
        <HowItWorksSection />
        <StoriesSection />
        <FaqSection />
        <CtaBannerSection />
      </main>
      <SiteFooter />
      <LandingModals />
    </LandingProvider>
  );
}
