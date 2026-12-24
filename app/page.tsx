import Link from "next/link";
import { ArrowRight } from "lucide-react";
import HeroSection from "@/components/HeroSection";
import PromoVideoSection from "@/components/PromoVideoSection";

export default function HomePage() {
  return (
    <main className="bg-white">
      <HeroSection />

      <PromoVideoSection />

      {/* Compact Bottom Navigation Strip */}
      <section className="mx-auto w-full max-w-[1320px] px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[28px] border border-[#E2E8F0] bg-[#F4F7FB] p-6 sm:flex-row sm:items-center sm:p-9">
          <div>
            <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#0066FF] uppercase">
              Ready to Upgrade Your Counter?
            </p>
            <h2 className="mt-1.5 text-xl font-extrabold tracking-tight text-[#071324] sm:text-2xl">
              Explore our stands, real client installs, or build your custom order.
            </h2>
          </div>

          <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
            <Link
              href="/stands"
              className="swiss-btn-secondary inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full px-5 py-2.5 text-xs font-semibold sm:flex-none sm:text-sm"
            >
              Our Stands
            </Link>
            <Link
              href="/clients"
              className="swiss-btn-secondary inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full px-5 py-2.5 text-xs font-semibold sm:flex-none sm:text-sm"
            >
              Client Wall
            </Link>
            <Link
              href="/order"
              className="swiss-btn-primary inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold sm:w-auto sm:text-sm"
            >
              <span>Order Now</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
