import HeroSection from "@/components/HeroSection";
import TrustedBrandsMarquee from "@/components/TrustedBrandsMarquee";
import PromoVideoSection from "@/components/PromoVideoSection";
import FaqSection from "@/components/FaqSection";
import TestimonialCarousel from "@/components/TestimonialCarousel";
import CtaBanner from "@/components/CtaBanner";

export default function HomePage() {
  return (
    <main className="bg-white">
      <HeroSection />

      <TrustedBrandsMarquee />

      <PromoVideoSection />

      <FaqSection />

      <TestimonialCarousel />

      <CtaBanner />
    </main>
  );
}
