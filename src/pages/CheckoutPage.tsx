import { useState } from "react";
import { ArrowLeft, Check, Tag } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useStore } from "@/store/useStore";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import BottomNav from "@/components/BottomNav";

const steps = ["Address", "Payment", "Confirm"];

const CheckoutPage = () => {
  const [step, setStep] = useState(0);
  const { cart, cartTotal, clearCart } = useStore();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const total = cartTotal();
  const shipping = total >= 990 ? 0 : 99;

  // Coupon state
  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);

  // Address state
  const [address, setAddress] = useState({ fullName: "", phone: "", line: "", city: "", state: "", pin: "" });

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    const { data, error } = await supabase
      .from("coupons")
      .select("*")
      .eq("code", couponCode.toUpperCase())
      .eq("is_active", true)
      .single();

    if (error || !data) {
      toast({ title: "Invalid coupon code", variant: "destructive" });
      setDiscount(0);
      setAppliedCoupon("");
    } else {
      const d = data as any;
      if (d.min_order_amount && total < d.min_order_amount) {
        toast({ title: `Minimum order ₹${d.min_order_amount} required`, variant: "destructive" });
      } else {
        let discountAmt = Math.round((total * d.discount_percent) / 100);
        if (d.max_discount && discountAmt > d.max_discount) discountAmt = d.max_discount;
        setDiscount(discountAmt);
        setAppliedCoupon(couponCode.toUpperCase());
        toast({ title: `Coupon applied! You save ₹${discountAmt}` });
      }
    }
    setCouponLoading(false);
  };

  const finalTotal = total + shipping - discount;

  const placeOrder = async () => {
    if (!user) {
      toast({ title: "Please sign in to place an order", variant: "destructive" });
      navigate("/auth");
      return;
    }

    const { data: order, error } = await supabase.from("orders").insert({
      user_id: user.id,
      total_amount: finalTotal,
      shipping_amount: shipping,
      coupon_code: appliedCoupon || null,
      discount_amount: discount,
      shipping_address: address,
      payment_method: "cod",
    }).select().single();

    if (error || !order) {
      toast({ title: "Failed to place order", variant: "destructive" });
      return;
    }

    const orderItems = cart.map((item) => ({
      order_id: order.id,
      product_id: item.product.id,
      product_name: item.product.name,
      product_image: item.product.image,
      price: item.product.price,
      quantity: item.quantity,
      size: item.size,
      color: item.color,
    }));

    await supabase.from("order_items").insert(orderItems);
    setStep(2);
  };

  if (step === 2) {
    return (
      <div className="app-shell">
        <main className="flex flex-col items-center justify-center min-h-screen p-6 text-center">
          <div className="w-16 h-16 bg-whatsapp rounded-full flex items-center justify-center mb-4">
            <Check className="w-8 h-8 text-accent-foreground" />
          </div>
          <h2 className="font-display text-2xl font-bold mb-2">Order Confirmed!</h2>
          <p className="text-sm text-muted-foreground mb-2">
            Thank you for shopping with Dress Code
          </p>
          {discount > 0 && <p className="text-xs text-accent font-semibold mb-4">You saved ₹{discount} with coupon!</p>}
          <button
            onClick={() => navigate("/orders")}
            className="bg-accent text-accent-foreground px-6 py-2 rounded-lg font-semibold text-sm mb-2"
          >
            Track My Order
          </button>
          <button
            onClick={() => { clearCart(); navigate("/"); }}
            className="bg-primary text-primary-foreground px-8 py-3 rounded-lg font-semibold text-sm"
          >
            Continue Shopping
          </button>
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <div className="sticky top-0 z-40 bg-background flex items-center gap-3 px-4 h-12 border-b border-border">
        <button onClick={() => (step > 0 ? setStep(step - 1) : navigate(-1))}>
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-display text-lg font-bold">Checkout</h1>
      </div>

      {/* Steps */}
      <div className="flex items-center justify-center gap-2 py-3 border-b border-border">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center gap-1">
            <div className={`w-6 h-6 rounded-full text-xs flex items-center justify-center font-bold ${
              i <= step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            }`}>
              {i + 1}
            </div>
            <span className={`text-xs ${i <= step ? "font-semibold" : "text-muted-foreground"}`}>{s}</span>
            {i < steps.length - 1 && <div className="w-6 h-px bg-border" />}
          </div>
        ))}
      </div>

      <main className="pb-32 px-4 py-4">
        {step === 0 && (
          <div className="space-y-3">
            <input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" placeholder="Full Name" value={address.fullName} onChange={(e) => setAddress({ ...address, fullName: e.target.value })} />
            <input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" placeholder="Phone Number" value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} />
            <input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" placeholder="Address Line 1" value={address.line} onChange={(e) => setAddress({ ...address, line: e.target.value })} />
            <input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" placeholder="City" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} />
            <div className="flex gap-3">
              <input className="flex-1 border border-border rounded-lg px-3 py-2.5 text-sm" placeholder="State" value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} />
              <input className="flex-1 border border-border rounded-lg px-3 py-2.5 text-sm" placeholder="PIN Code" value={address.pin} onChange={(e) => setAddress({ ...address, pin: e.target.value })} />
            </div>

            {!user && (
              <div className="bg-secondary rounded-lg p-3 text-center">
                <p className="text-xs text-muted-foreground mb-2">Sign in to save your address & track orders</p>
                <button onClick={() => navigate("/auth")} className="text-xs text-accent font-semibold">Sign In →</button>
              </div>
            )}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <label className="flex items-center gap-3 border border-border rounded-lg p-3 cursor-pointer">
              <input type="radio" name="payment" defaultChecked className="accent-accent" />
              <span className="text-sm">Cash on Delivery</span>
            </label>
            <label className="flex items-center gap-3 border border-border rounded-lg p-3 cursor-pointer">
              <input type="radio" name="payment" className="accent-accent" />
              <span className="text-sm">UPI / Online Payment</span>
            </label>

            {/* Coupon Code */}
            <div className="border border-border rounded-lg p-3">
              <div className="flex items-center gap-2 mb-2">
                <Tag className="w-4 h-4 text-accent" />
                <span className="text-sm font-semibold">Apply Coupon</span>
              </div>
              {appliedCoupon ? (
                <div className="flex items-center justify-between bg-secondary rounded-lg px-3 py-2">
                  <span className="text-sm font-semibold text-accent">{appliedCoupon} applied · -₹{discount}</span>
                  <button onClick={() => { setAppliedCoupon(""); setDiscount(0); setCouponCode(""); }} className="text-xs text-sale">Remove</button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    className="flex-1 border border-border rounded-lg px-3 py-2 text-sm uppercase"
                    placeholder="Enter code"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                  />
                  <button
                    onClick={applyCoupon}
                    disabled={couponLoading}
                    className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-xs font-semibold disabled:opacity-50"
                  >
                    Apply
                  </button>
                </div>
              )}
              <p className="text-[10px] text-muted-foreground mt-1">Try: WELCOME10, SAVE20, FLAT15</p>
            </div>

            <div className="mt-4 space-y-2">
              {cart.map((item) => (
                <div key={item.product.id} className="flex gap-3 items-center">
                  <div className="w-10 h-12 rounded bg-muted overflow-hidden">
                    <img src={item.product.image} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs truncate">{item.product.name}</p>
                    <p className="text-xs text-muted-foreground">x{item.quantity}</p>
                  </div>
                  <p className="text-xs font-bold">₹{item.product.price * item.quantity}</p>
                </div>
              ))}
              <div className="border-t border-border pt-2 space-y-1">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Subtotal</span><span>₹{total}</span>
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Shipping</span><span>{shipping === 0 ? "FREE" : `₹${shipping}`}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-xs text-accent font-semibold">
                    <span>Coupon Discount</span><span>-₹{discount}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-sm pt-1 border-t border-border">
                  <span>Total</span><span>₹{finalTotal}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <div className="fixed bottom-14 left-1/2 -translate-x-1/2 w-full max-w-[480px] bg-background border-t border-border p-3 z-30">
        <button
          onClick={() => step === 0 ? setStep(1) : placeOrder()}
          className="block w-full bg-primary text-primary-foreground text-center py-3 rounded-lg font-semibold text-sm"
        >
          {step === 0 ? "CONTINUE TO PAYMENT" : `PLACE ORDER · ₹${finalTotal}`}
        </button>
      </div>

      <BottomNav />
    </div>
  );
};

export default CheckoutPage;
