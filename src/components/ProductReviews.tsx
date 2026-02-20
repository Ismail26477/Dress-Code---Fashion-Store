import { useState, useEffect } from "react";
import { Star, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Review {
  id: string;
  rating: number;
  comment: string;
  user_name: string;
  created_at: string;
}

const ProductReviews = ({ productId }: { productId: number }) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [userName, setUserName] = useState("");
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchReviews();
    supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id || null));
  }, [productId]);

  const fetchReviews = async () => {
    const { data } = await supabase
      .from("reviews")
      .select("*")
      .eq("product_id", productId)
      .order("created_at", { ascending: false });
    setReviews((data as Review[]) || []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) {
      toast({ title: "Please sign in to write a review", variant: "destructive" });
      return;
    }
    setLoading(true);
    const { error } = await supabase.from("reviews").insert({
      user_id: userId,
      product_id: productId,
      rating,
      comment,
      user_name: userName || "Anonymous",
    });
    if (error) {
      toast({ title: error.message, variant: "destructive" });
    } else {
      toast({ title: "Review submitted!" });
      setComment("");
      setRating(5);
      fetchReviews();
    }
    setLoading(false);
  };

  const avgRating = reviews.length > 0
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <div className="px-4 py-5 border-t border-border">
      <h3 className="font-display text-base font-bold mb-1">Customer Reviews</h3>
      {avgRating && (
        <div className="flex items-center gap-2 mb-3">
          <Star className="w-4 h-4 fill-gold text-gold" />
          <span className="text-sm font-bold">{avgRating}</span>
          <span className="text-xs text-muted-foreground">({reviews.length} reviews)</span>
        </div>
      )}

      {/* Review form */}
      <form onSubmit={handleSubmit} className="mb-4 space-y-2">
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((s) => (
            <button key={s} type="button" onClick={() => setRating(s)}>
              <Star className={`w-5 h-5 ${s <= rating ? "fill-gold text-gold" : "text-muted-foreground"}`} />
            </button>
          ))}
        </div>
        <input
          type="text"
          placeholder="Your name"
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
          className="w-full border border-border rounded-lg px-3 py-2 text-sm"
        />
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Write a review..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="flex-1 border border-border rounded-lg px-3 py-2 text-sm"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-primary text-primary-foreground px-3 py-2 rounded-lg disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>

      {/* Reviews list */}
      <div className="space-y-3 max-h-60 overflow-y-auto">
        {reviews.map((r) => (
          <div key={r.id} className="border-b border-border pb-3">
            <div className="flex items-center gap-2 mb-1">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className={`w-3 h-3 ${s <= r.rating ? "fill-gold text-gold" : "text-muted"}`} />
                ))}
              </div>
              <span className="text-xs font-semibold">{r.user_name}</span>
              <span className="text-[10px] text-muted-foreground">
                {new Date(r.created_at).toLocaleDateString("en-IN")}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">{r.comment}</p>
          </div>
        ))}
        {reviews.length === 0 && (
          <p className="text-xs text-muted-foreground text-center py-4">No reviews yet. Be the first!</p>
        )}
      </div>
    </div>
  );
};

export default ProductReviews;
