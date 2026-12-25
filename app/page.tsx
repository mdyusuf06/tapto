import HeroSection from "@/components/HeroSection";
import TrustedBrandsMarquee from "@/components/TrustedBrandsMarquee";
import HomeStatsStrip from "@/components/HomeStatsStrip";
import PromoVideoSection from "@/components/PromoVideoSection";
import HomeAboutSection from "@/components/HomeAboutSection";
import TestimonialCarousel from "@/components/TestimonialCarousel";
import CtaBanner from "@/components/CtaBanner";

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <HeroSection />

      <TrustedBrandsMarquee />

      <HomeStatsStrip />

      <PromoVideoSection />

      <HomeAboutSection />

      <TestimonialCarousel />

      <CtaBanner />
    </main>
  );
}
