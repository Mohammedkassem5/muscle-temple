import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { getAssetUrl } from "../../utils/assets";
import "./order.css";

export default function OrderConfirmation() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const ref = doc(db, "orders", id);
      const snap = await getDoc(ref);
      if (snap.exists()) setOrder({ id: snap.id, ...snap.data() });
      setLoading(false);
    }
    load();
  }, [id]);

  if (loading) return <div className="ord-wrap"><div className="ord-load">Loading...</div></div>;
  if (!order) return <div className="ord-wrap"><div className="ord-load">Order not found</div></div>;

  return (
    <div className="ord-wrap">
      <h1 className="ord-title">Thank you for your order</h1>
      <div className="ord-grid">
        <div className="ord-left">
          <div className="ord-card">
            <h3>Order #{order.id.slice(-8).toUpperCase()}</h3>
            <div className="ord-sec">
              <div className="ord-sec-title">Delivery Address</div>
              <div className="ord-text">
                {order.shippingAddress?.firstName} {order.shippingAddress?.lastName}
              </div>
              <div className="ord-text">
                {order.shippingAddress?.line1}, {order.shippingAddress?.city}, {order.shippingAddress?.state}, {order.shippingAddress?.zip}, {order.shippingAddress?.country}
              </div>
              <div className="ord-text">Phone: {order.phone || "-"}</div>
            </div>

            <div className="ord-sec">
              <div className="ord-sec-title">Items</div>
              <div className="ord-items">
                {order.items?.map((it, i) => (
                  <div className="ord-item" key={i}>
                    <img src={getAssetUrl(it.image)} alt={it.name} />
                    <div className="ord-info">
                      <div className="ord-name">{it.name}</div>
                      <div className="ord-meta">Size: {it.size || "N/A"}</div>
                      <div className="ord-meta">Flavor: {it.flavor || "-"}</div>
                      <div className="ord-meta">Qty: {it.quantity}</div>
                    </div>
                    <div className="ord-price">EGP{Number(it.price || 0).toFixed(2)}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <aside className="ord-right">
          <div className="ord-card">
            <h3>Summary</h3>
            <div className="ord-row"><span>Subtotal</span><span>EGP{Number(order.subtotal).toFixed(2)}</span></div>
            <div className="ord-row"><span>Shipping</span><span>EGP{Number(order.shipping).toFixed(2)}</span></div>
            <div className="ord-row"><span>Tax</span><span>EGP{Number(order.tax || 0).toFixed(2)}</span></div>
            {Number(order.discount || 0) > 0 && <div className="ord-row"><span>Discount</span><span>-EGP{Number(order.discount).toFixed(2)}</span></div>}
            <div className="ord-total"><span>Total</span><span>EGP{Number(order.total).toFixed(2)}</span></div>
            <Link to="/products" className="ord-btn">Continue Shopping</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
