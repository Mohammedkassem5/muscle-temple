import { useEffect, useMemo, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../../lib/firebase";
import {
  collection,
  getDocs,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  getDoc,
} from "firebase/firestore";
import { Link, useNavigate } from "react-router-dom";
import { getAssetUrl } from "../../utils/assets";
import "./Cart.css";

export default function Cart() {
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [promoCode, setPromoCode] = useState("");
  const [appliedCode, setAppliedCode] = useState(null);
  const [applying, setApplying] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u || null));
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user) {
      setItems([]);
      setLoading(false);
      return;
    }
    const colRef = collection(db, "carts", user.uid, "items");
    const unsub = onSnapshot(colRef, (snap) => {
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setItems(data);
      setLoading(false);
    });
    return () => unsub();
  }, [user]);

  const subtotal = useMemo(
    () =>
      items.reduce(
        (s, it) => s + (Number(it.price) || 0) * (Number(it.quantity) || 0),
        0
      ),
    [items]
  );

  const promoDiscount = useMemo(() => {
    if (!appliedCode) return 0;
    const code = appliedCode.toUpperCase();
    if (code === "DISCOUNT10") return subtotal * 0.1;
    if (code === "SAVE20") return subtotal * 0.2;
    return 0;
  }, [appliedCode, subtotal]);

  const shipping = useMemo(() => {
    if (appliedCode && appliedCode.toUpperCase() === "FREESHIP") return 0;
    if (items.length === 0) return 0;
    return 5.99;
  }, [appliedCode, items.length]);

  const total = useMemo(
    () => Math.max(0, subtotal - promoDiscount) + shipping,
    [subtotal, promoDiscount, shipping]
  );

  async function changeQty(id, delta) {
    if (!user) return;
    const ref = doc(db, "carts", user.uid, "items", id);
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    const current = Number(snap.data().quantity) || 1;
    const next = Math.max(1, current + delta);
    await updateDoc(ref, { quantity: next });
  }

  async function removeItem(id) {
    if (!user) return;
    const ref = doc(db, "carts", user.uid, "items", id);
    await deleteDoc(ref);
  }

  async function applyPromo() {
    setApplying(true);
    const code = (promoCode || "").trim().toUpperCase();
    const allowed = ["DISCOUNT10", "SAVE20", "FREESHIP"];
    if (code && allowed.includes(code)) {
      setAppliedCode(code);
    } else {
      setAppliedCode(null);
    }
    setApplying(false);
  }

  if (!user && !loading)
    return (
      <div className="cart-wrap">
        <div className="cart-empty">
          <div className="cart-empty-icon">🛒</div>
          <h1>Your Shopping Cart</h1>
          <p>Please sign in to view your cart</p>
          <Link to="/login" className="btn-primary">Sign In</Link>
        </div>
      </div>
    );

  if (loading)
    return (
      <div className="cart-wrap">
        <div className="cart-loading">Loading...</div>
      </div>
    );

  return (
    <div className="cart-wrap">
      <div className="cart-breadcrumb">
        <Link to="/">Home</Link>
        <span>›</span>
        <span>Cart</span>
      </div>

      <h1 className="cart-title">Your Shopping Cart</h1>

      {items.length === 0 ? (
        <div className="cart-empty">
          <div className="cart-empty-icon">🛒</div>
          <h2>There are no items in your cart</h2>
          <Link to="/products" className="btn-primary">CONTINUE SHOPPING</Link>
        </div>
      ) : (
        <div className="cart-grid">
          <div className="cart-table">
            <div className="cart-head">
              <div>Item</div>
              <div>Item price</div>
              <div>Qty</div>
              <div>Total</div>
            </div>

            {items.map((it) => {
              const price = Number(it.price) || 0;
              const qty = Number(it.quantity) || 1;
              const line = price * qty;
              return (
                <div className="cart-row" key={it.id}>
                  <div className="cart-item">
                    <img src={getAssetUrl(it.image)} alt={it.name} />
                    <div className="cart-item-info">
                      <Link to={`/product/${it.productId || it.id}`} className="cart-item-name">
                        {it.name}
                      </Link>
                      <div className="cart-meta">
                        <div>Size</div>
                        <div>{it.size || "N/A"}</div>
                      </div>
                      <div className="cart-meta">
                        <div>Flavor</div>
                        <div>{it.flavor || "-"}</div>
                      </div>
                      <div className="cart-actions-inline">
                        <button className="linklike" onClick={() => navigate(`/product/${it.productId || it.id}`)}>EDIT</button>
                        <span>|</span>
                        <button className="linklike" onClick={() => removeItem(it.id)}>REMOVE</button>
                      </div>
                    </div>
                  </div>

                  <div className="cart-price">EGP{price.toFixed(2)}</div>

                  <div className="cart-qty">
                    <div className="qtybox">
                      <button onClick={() => changeQty(it.id, -1)}>−</button>
                      <div>{qty}</div>
                      <button onClick={() => changeQty(it.id, 1)}>+</button>
                    </div>
                  </div>

                  <div className="cart-line">EGP{line.toFixed(2)}</div>
                </div>
              );
            })}
          </div>

          <aside className="cart-side">
            <div className="promo-box">
              <h3>Promotional code</h3>
              <div className="promo-input">
                <input
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="Enter your code"
                />
                <button onClick={applyPromo} disabled={applying}>
                  APPLY
                </button>
              </div>
              {appliedCode && (
                <div className="promo-applied">Applied: {appliedCode.toUpperCase()}</div>
              )}
            </div>

            <div className="summary-box">
              <div className="summary-head">
                <h3>Overview</h3>
                <span>{items.reduce((s, it) => s + (Number(it.quantity) || 0), 0)} items</span>
              </div>

              <div className="summary-row">
                <span>Subtotal</span>
                <span>EGP{subtotal.toFixed(2)}</span>
              </div>

              <div className="summary-row">
                <span>Tax</span>
                <span>Calculated at checkout</span>
              </div>

              <div className="summary-row">
                <span>Delivery Cost</span>
                <span>EGP{shipping.toFixed(2)}</span>
              </div>

              {promoDiscount > 0 && (
                <div className="summary-row">
                  <span>Discount</span>
                  <span>−EGP{promoDiscount.toFixed(2)}</span>
                </div>
              )}

              <div className="summary-total">
                <span>Order total</span>
                <span>EGP{total.toFixed(2)}</span>
              </div>

              <button
                className="btn-primary full"
                onClick={() =>
                  navigate("/checkout", {
                    state: {
                      items,
                      subtotal,
                      discount: promoDiscount,
                      shipping,
                      total,
                      promo: appliedCode || "",
                    },
                  })
                }
              >
                PROCEED TO CHECKOUT
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
