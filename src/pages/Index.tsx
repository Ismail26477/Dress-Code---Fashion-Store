import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import HeroSlider from "@/components/HeroSlider";
import SpecialOffers from "@/components/SpecialOffers";
import CategorySection from "@/components/CategorySection";
import FlashSale from "@/components/FlashSale";
import ProductCard from "@/components/ProductCard";
import MembershipBar from "@/components/MembershipBar";
import PromoPopup from "@/components/PromoPopup";
import WhatsAppButton from "@/components/WhatsAppButton";
import CouponBadge from "@/components/CouponBadge";
import RecentlyViewedSection from "@/components/RecentlyViewedSection";
import { products } from "@/data/products";
import { Link } from "react-router-dom";

const Index = () => {
  const featured = products.slice(0, 6);
  const newArrivals = products.filter((p) => p.badge === "NEW" || p.id >= 52).slice(0, 6);
  const youMightLike = products.slice(6, 18);

  return (
    <div className="app-shell">
      <Header />

      <main className="pb-32">
        {/* Hero */}
        <HeroSlider />

        {/* Special Offers */}
        <SpecialOffers />

        {/* Hot Categories */}
        <CategorySection />

        {/* Flash Sale - after categories */}
        <FlashSale />

        {/* New Arrivals */}
        {newArrivals.length > 0 && (
          <section className="px-4 py-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-lg font-bold">✨ New Arrivals</h2>
              <Link to="/category/dresses" className="text-xs font-semibold text-accent">View All</Link>
            </div>
            <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
              {newArrivals.map((p) => (
                <div key={p.id} className="min-w-[150px] max-w-[150px]">
                  <ProductCard product={p} compact />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Best Selling - staggered layout */}
        <section className="px-4 py-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-lg font-bold">Best Selling</h2>
            <Link to="/category/sale" className="text-xs font-semibold text-accent">View All</Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {featured.map((p, i) => (
              <div key={p.id} className={i % 2 !== 0 ? "pt-6" : ""}>
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        </section>

        {/* Recently Viewed */}
        <RecentlyViewedSection />

        {/* What's New - staggered layout */}
        <section className="px-4 py-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-lg font-bold">What's New & Loved</h2>
            <Link to="/category/sale" className="text-xs font-semibold text-accent">View All</Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {youMightLike.map((p, i) => (
              <div key={p.id} className={i % 2 !== 0 ? "pt-6" : ""}>
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        </section>
      </main>

      <MembershipBar />
      <BottomNav />
      <WhatsAppButton />
      <CouponBadge />
      <PromoPopup />
    </div>
  );
};

export default Index;
