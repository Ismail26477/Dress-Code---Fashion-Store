import { useStore } from "@/store/useStore";
import { getProductById } from "@/data/products";
import ProductCard from "@/components/ProductCard";

const RecentlyViewedSection = () => {
  const { recentlyViewed } = useStore();
  const recentProducts = recentlyViewed
    .slice(0, 8)
    .map((id) => getProductById(id))
    .filter(Boolean);

  if (recentProducts.length === 0) return null;

  return (
    <section className="px-4 py-5 border-t border-border">
      <h2 className="font-display text-lg font-bold mb-3">Recently Viewed</h2>
      <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
        {recentProducts.map((p) => (
          <div key={p!.id} className="min-w-[140px] max-w-[140px]">
            <ProductCard product={p!} compact />
          </div>
        ))}
      </div>
    </section>
  );
};

export default RecentlyViewedSection;
