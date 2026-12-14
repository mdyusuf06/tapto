"use client";

import React, { useState } from "react";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import FlagshipSection from "@/components/FlagshipSection";
import BespokeSection from "@/components/BespokeSection";
import PromoVideoSection from "@/components/PromoVideoSection";
import ClientGallery from "@/components/ClientGallery";
import AboutSection from "@/components/AboutSection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import { ORDER_PRODUCT_OPTIONS, StandModeId } from "@/lib/tapto-data";

export default function TaptoLanding() {
  const [selectedMode, setSelectedMode] = useState<StandModeId>("google-review");
  const [selectedProduct, setSelectedProduct] = useState<string>(
    ORDER_PRODUCT_OPTIONS[0]
  );

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleSelectStandForOrder = (
    standOrderValue: string,
    modeId: StandModeId
  ) => {
    setSelectedMode(modeId);
    setSelectedProduct(standOrderValue);
    scrollTo("contact");
  };

  const handleOrderCustom = () => {
    setSelectedProduct(ORDER_PRODUCT_OPTIONS[3]);
    scrollTo("contact");
  };

  return (
    <div className="min-h-screen w-full bg-white text-[#071324]">
      <Navbar onOrderClick={() => scrollTo("contact")} />

      <main>
        <HeroSection
          selectedMode={selectedMode}
          onModeChange={setSelectedMode}
          onOrderFlagship={() => scrollTo("stands")}
          onExploreCustom={() => scrollTo("tapto-custom")}
        />

        <PromoVideoSection onGetForBusiness={() => scrollTo("contact")} />

        <FlagshipSection onSelectStandForOrder={handleSelectStandForOrder} />

        <BespokeSection onOrderCustom={handleOrderCustom} />

        <ClientGallery />

        <AboutSection />

        <ContactSection
          selectedProduct={selectedProduct}
          onProductChange={setSelectedProduct}
        />
      </main>

      <Footer />
    </div>
  );
}
