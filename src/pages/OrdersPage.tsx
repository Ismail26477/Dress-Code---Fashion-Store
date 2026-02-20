import { useEffect, useState } from "react";
import { ArrowLeft, Package, Truck, CheckCircle, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import BottomNav from "@/components/BottomNav";

interface Order {
  id: string;
  status: string;
  total_amount: number;
  created_at: string;
  tracking_number: string | null;
  payment_method: string | null;
}

const statusIcons: Record<string, React.ReactNode> = {
  confirmed: <Clock className="w-5 h-5 text-gold" />,
  processing: <Package className="w-5 h-5 text-accent" />,
  shipped: <Truck className="w-5 h-5 text-accent" />,
  delivered: <CheckCircle className="w-5 h-5 text-whatsapp" />,
};

const statusLabels: Record<string, string> = {
  confirmed: "Order Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
};

const OrdersPage = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrders = async () => {
      const { data } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });
      setOrders((data as Order[]) || []);
      setLoading(false);
    };
    fetchOrders();
  }, []);

  return (
    <div className="app-shell">
      <div className="sticky top-0 z-40 bg-background flex items-center gap-3 px-4 h-12 border-b border-border">
        <button onClick={() => navigate(-1)}><ArrowLeft className="w-5 h-5" /></button>
        <h1 className="font-display text-lg font-bold">My Orders</h1>
      </div>

      <main className="pb-20 px-4 py-4">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20">
            <Package className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No orders yet</p>
            <button onClick={() => navigate("/")} className="mt-4 bg-primary text-primary-foreground px-6 py-2 rounded-lg text-sm font-semibold">
              Start Shopping
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="border border-border rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {statusIcons[order.status] || statusIcons.confirmed}
                    <span className="text-sm font-semibold">{statusLabels[order.status] || order.status}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(order.created_at).toLocaleDateString("en-IN")}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="flex gap-1 mb-3">
                  {["confirmed", "processing", "shipped", "delivered"].map((s, i) => (
                    <div
                      key={s}
                      className={`h-1.5 flex-1 rounded-full ${
                        ["confirmed", "processing", "shipped", "delivered"].indexOf(order.status) >= i
                          ? "bg-accent"
                          : "bg-muted"
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Order Total</span>
                  <span className="font-bold">₹{order.total_amount}</span>
                </div>
                {order.tracking_number && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Tracking: {order.tracking_number}
                  </p>
                )}
                <p className="text-[10px] text-muted-foreground mt-1">
                  ID: {order.id.slice(0, 8)}...
                </p>
              </div>
            ))}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
};

export default OrdersPage;
