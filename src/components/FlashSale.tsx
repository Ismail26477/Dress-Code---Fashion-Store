import { useState, useEffect } from "react";
import { Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { products } from "@/data/products";
import { useStore } from "@/store/useStore";

const FlashSale = () => {
  const [time, setTime] = useState({ hours: 5, minutes: 39, seconds: 21 });
  const { toggleWishlist, isInWishlist } = useStore();

  useEffect(() => {
    const interval = setInterval(() => {
      setTime((t) => {
        let { hours, minutes, seconds } = t;
        seconds--;
        if (seconds < 0) { seconds = 59; minutes--; }
        if (minutes < 0) { minutes = 59; hours--; }
        if (hours < 0) { hours = 23; minutes = 59; seconds = 59; }
        return { hours, minutes, seconds };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const saleProducts = products.filter((p) => p.badge?.includes("OFF")).slice(0, 8);

  return (
    <section className="py-4">
      <div className="flex items-center justify-between px-4 mb-3">
        <div className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-sale fill-current" />
          <h2 className="font-display text-lg font-bold">Flash Sale</h2>
        </div>
        <div className="flex items-center gap-1 text-xs">
          <span className="bg-sale text-sale-foreground px-1.5 py-0.5 rounded font-mono font-bold">
            {String(time.hours).padStart(2, "0")}
          </span>
          <span className="font-bold text-sale">:</span>
          <span className="bg-sale text-sale-foreground px-1.5 py-0.5 rounded font-mono font-bold">
            {String(time.minutes).padStart(2, "0")}
          </span>
          <span className="font-bold text-sale">:</span>
          <span className="bg-sale text-sale-foreground px-1.5 py-0.5 rounded font-mono font-bold">
            {String(time.seconds).padStart(2, "0")}
          </span>
        </div>
      </div>

      <div className="flex gap-3 overflow-x-auto px-4 pb-2 scrollbar-hide">
        {saleProducts.map((product) => (
          <div key={product.id} className="shrink-0 w-36 relative">
            <Link to={`/product/${product.id}`} className="block">
              <div className="relative overflow-hidden rounded-lg bg-muted aspect-[3/4]">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                {product.badge && (
                  <span className="absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded bg-sale text-sale-foreground">
                    {product.badge}
                  </span>
                )}
              </div>
              <p className="text-xs mt-1.5 line-clamp-1">{product.name}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-sm font-bold text-sale">₹{product.price}</span>
                {product.originalPrice && (
                  <span className="text-[10px] text-muted-foreground line-through">₹{product.originalPrice}</span>
                )}
              </div>
            </Link>
            <button
              onClick={(e) => { e.preventDefault(); toggleWishlist(product.id); }}
              className="absolute top-2 right-2 bg-background/80 rounded-full p-1"
            >
              <Heart className={`w-3.5 h-3.5 ${isInWishlist(product.id) ? "fill-sale text-sale" : "text-foreground"}`} />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
};

export default FlashSale;
