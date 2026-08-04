import { useEffect, useMemo, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../../lib/firebase";
import {
  collection,
  getDocs,
  doc,
  getDoc,
  writeBatch,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { getAssetUrl } from "../../utils/assets";
import "./checkout.css";

export default function Checkout() {
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [step, setStep] = useState(1);
  const [address, setAddress] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    zip: "",
    country: "Egypt",
  });
  const [delivery, setDelivery] = useState({ code: "standard", label: "Standard Delivery (2-4 days)", cost: 45 });
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [card, setCard] = useState({ number: "", expiry: "", cvv: "", holder: "" });
  const [notes, setNotes] = useState("");
  const [agree, setAgree] = useState(false);
  const [stockIssues, setStockIssues] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u || null));
    return () => unsub();
  }, []);

  useEffect(() => {
    async function fetchCart() {
      if (!user) {
        setItems([]);
        setLoading(false);
        return;
      }
      const snap = await getDocs(collection(db, "carts", user.uid, "items"));
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setItems(data);
      setLoading(false);
    }
    fetchCart();
  }, [user]);

  const subtotal = useMemo(
    () => items.reduce((s, it) => s + (Number(it.price) || 0) * (Number(it.quantity) || 0), 0),
    [items]
  );
  const shipping = useMemo(() => (items.length > 0 ? Number(delivery.cost) : 0), [items.length, delivery]);
  const total = useMemo(() => subtotal + shipping, [subtotal, shipping]);

  const stepValid = useMemo(() => {
    if (step === 1) {
      return (
        address.firstName.trim() &&
        address.lastName.trim() &&
        (address.email.trim() || user?.email) &&
        address.phone.trim() &&
        address.line1.trim() &&
        address.city.trim() &&
        address.state.trim() &&
        address.zip.trim() &&
        address.country.trim()
      );
    }
    if (step === 2) {
      return Boolean(delivery.code && delivery.label && delivery.cost >= 0);
    }
    if (step === 3) {
      if (paymentMethod === "cod") return true;
      const num = card.number.replace(/\s+/g, "");
      const expOk = /^\d{2}\/\d{2}$/.test(card.expiry);
      const cvvOk = /^\d{3,4}$/.test(card.cvv);
      return num.length >= 15 && expOk && cvvOk && card.holder.trim();
    }
    if (step === 4) {
      return agree;
    }
    return false;
  }, [step, address, delivery, paymentMethod, card, agree, user]);

  function fmtCard(v) {
    return v.replace(/[^\d]/g, "").slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 ").trim();
  }
  function onCardNumber(e) {
    setCard((c) => ({ ...c, number: fmtCard(e.target.value) }));
  }
  function onCardExpiry(e) {
    const raw = e.target.value.replace(/[^\d]/g, "").slice(0, 4);
    const out = raw.length <= 2 ? raw : raw.slice(0, 2) + "/" + raw.slice(2);
    setCard((c) => ({ ...c, expiry: out }));
  }
  function onCardCVV(e) {
    const out = e.target.value.replace(/[^\d]/g, "").slice(0, 4);
    setCard((c) => ({ ...c, cvv: out }));
  }

  async function checkStock() {
    if (!items.length) return [];
    const issues = [];
    for (const it of items) {
      const pid = it.productId || it.id;
      const pref = doc(db, "products", pid);
      const psnap = await getDoc(pref);
      if (!psnap.exists()) {
        issues.push({ id: pid, name: it.name || pid, requested: Number(it.quantity) || 0, available: 0 });
        continue;
      }
      const data = psnap.data();
      const available = Number(data.stock ?? 0);
      const requested = Number(it.quantity) || 0;
      if (requested > available) {
        issues.push({ id: pid, name: it.name || pid, requested, available });
      }
    }
    return issues;
  }

  async function next() {
    if (!stepValid) {
      toast.error("Please complete this step first.");
      return;
    }
    if (step === 3) {
      const issues = await checkStock();
      setStockIssues(issues);
      if (issues.length) {
        const msg = issues
          .map((i) => `${i.name}: available ${i.available}, requested ${i.requested}`)
          .join(" | ");
        toast.error(`Insufficient stock. ${msg}`);
        return;
      }
    }
    setStep((s) => Math.min(4, s + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function prev() {
    setStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function confirmPayment() {
    if (!user) {
      toast.error("Please sign in.");
      return;
    }
    if (!items.length) {
      toast.error("Your cart is empty.");
      return;
    }
    if (step !== 4 || !stepValid) {
      toast.error("Please complete all steps.");
      return;
    }
    const issues = await checkStock();
    setStockIssues(issues);
    if (issues.length) {
      const msg = issues.map((i) => `${i.name}: available ${i.available}, requested ${i.requested}`).join(" | ");
      toast.error(`Insufficient stock. ${msg}`);
      return;
    }
    setPlacing(true);
    try {
      const order = {
        userId: user.uid,
        userName: user.displayName || user.email || "Customer",
        userEmail: address.email || user.email || "",
        items: items.map((it) => ({
          id: it.productId || it.id,
          name: it.name || "",
          image: it.image || "",
          price: Number(it.price) || 0,
          quantity: Number(it.quantity) || 1,
          flavor: it.flavor || "",
          size: it.size || "N/A",
        })),
        subtotal: Number(subtotal.toFixed(2)),
        shipping: Number(shipping.toFixed(2)),
        discount: 0,
        total: Number(total.toFixed(2)),
        promo: "",
        status: "Pending",
        createdAt: serverTimestamp(),
        paymentMethod,
        shippingAddress: address,
        deliveryMethod: { code: delivery.code, label: delivery.label, cost: Number(delivery.cost) },
        notes: notes || "",
      };

      const batch = writeBatch(db);
      for (const it of items) {
        const pId = it.productId || it.id;
        const pref = doc(db, "products", pId);
        const psnap = await getDoc(pref);
        if (psnap.exists()) {
          const data = psnap.data();
          const currentStock = Number(data.stock ?? 0);
          const q = Number(it.quantity) || 1;
          const newStock = Math.max(0, currentStock - q);
          batch.update(pref, { stock: newStock });
        }
      }

      const orderRef = await addDoc(collection(db, "orders"), order);
      const cartSnap = await getDocs(collection(db, "carts", user.uid, "items"));
      cartSnap.docs.forEach((d) => {
        batch.delete(doc(db, "carts", user.uid, "items", d.id));
      });

      await batch.commit();
      toast.success("Order placed successfully.");
      navigate(`/order/${orderRef.id}`);
    } catch (e) {
      toast.error("Failed to place the order.");
    } finally {
      setPlacing(false);
    }
  }

  if (loading) {
    return (
      <div className="checkout-wrap">
        <div className="ck-loader">Loading…</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="checkout-wrap">
        <div className="ck-auth">
          <h2>Please sign in to checkout</h2>
          <Link to="/login" className="ck-btn">Sign In</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-wrap">
      <div className="ck-breadcrumb">
        <Link to="/">Home</Link>
        <span>›</span>
        <Link to="/cart">Cart</Link>
        <span>›</span>
        <span>Checkout</span>
      </div>

      <h1 className="ck-title">Checkout</h1>

      <div className="ck-steps">
        <div className={`ck-step ${step >= 1 ? "on" : ""}`}><span>1</span><p>Shipping</p></div>
        <div className={`ck-line ${step >= 2 ? "on" : ""}`} />
        <div className={`ck-step ${step >= 2 ? "on" : ""}`}><span>2</span><p>Delivery</p></div>
        <div className={`ck-line ${step >= 3 ? "on" : ""}`} />
        <div className={`ck-step ${step >= 3 ? "on" : ""}`}><span>3</span><p>Payment</p></div>
        <div className={`ck-line ${step >= 4 ? "on" : ""}`} />
        <div className={`ck-step ${step >= 4 ? "on" : ""}`}><span>4</span><p>Review</p></div>
      </div>

      <div className="checkout-grid">
        <div className="checkout-left">
          {step === 1 && (
            <div className="ck-card">
              <h2>Shipping Information</h2>
              <div className="ck-row">
                <div className="ck-field">
                  <label>First Name</label>
                  <input value={address.firstName} onChange={(e) => setAddress({ ...address, firstName: e.target.value })} />
                </div>
                <div className="ck-field">
                  <label>Last Name</label>
                  <input value={address.lastName} onChange={(e) => setAddress({ ...address, lastName: e.target.value })} />
                </div>
              </div>
              <div className="ck-field">
                <label>Email</label>
                <input type="email" value={address.email} onChange={(e) => setAddress({ ...address, email: e.target.value })} />
              </div>
              <div className="ck-field">
                <label>Phone</label>
                <input value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} />
              </div>
              <div className="ck-field">
                <label>Address Line 1</label>
                <input value={address.line1} onChange={(e) => setAddress({ ...address, line1: e.target.value })} />
              </div>
              <div className="ck-field">
                <label>Address Line 2</label>
                <input value={address.line2} onChange={(e) => setAddress({ ...address, line2: e.target.value })} />
              </div>
              <div className="ck-row">
                <div className="ck-field">
                  <label>City</label>
                  <input value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} />
                </div>
                <div className="ck-field">
                  <label>State</label>
                  <input value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} />
                </div>
              </div>
              <div className="ck-row">
                <div className="ck-field">
                  <label>ZIP/Postal Code</label>
                  <input value={address.zip} onChange={(e) => setAddress({ ...address, zip: e.target.value })} />
                </div>
                <div className="ck-field">
                  <label>Country</label>
                  <input value={address.country} onChange={(e) => setAddress({ ...address, country: e.target.value })} />
                </div>
              </div>
              <div className="ck-actions">
                <button className="ck-btn ck-next" disabled={!stepValid} onClick={next}>Continue</button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="ck-card">
              <h2>Delivery Method</h2>
              <div className="ck-radio">
                <label className={`ck-radio-item ${delivery.code === "standard" ? "active" : ""}`}>
                  <input
                    type="radio"
                    name="delivery"
                    checked={delivery.code === "standard"}
                    onChange={() => setDelivery({ code: "standard", label: "Standard Delivery (2-4 days)", cost: 45 })}
                  />
                  <div>
                    <strong>Standard Delivery</strong>
                    <span>2-4 business days</span>
                  </div>
                  <b>EGP45</b>
                </label>
                <label className={`ck-radio-item ${delivery.code === "express" ? "active" : ""}`}>
                  <input
                    type="radio"
                    name="delivery"
                    checked={delivery.code === "express"}
                    onChange={() => setDelivery({ code: "express", label: "Express Delivery (1-2 days)", cost: 95 })}
                  />
                  <div>
                    <strong>Express Delivery</strong>
                    <span>1-2 business days</span>
                  </div>
                  <b>EGP95</b>
                </label>
              </div>
              <div className="ck-actions">
                <button className="ck-btn ck-prev" onClick={prev}>Back</button>
                <button className="ck-btn ck-next" disabled={!stepValid} onClick={next}>Continue</button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="ck-card">
              <h2>Payment Method</h2>
              <div className="ck-radio">
                <label className={`ck-radio-item ${paymentMethod === "card" ? "active" : ""}`}>
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === "card"}
                    onChange={() => setPaymentMethod("card")}
                  />
                  <div>
                    <strong>Credit/Debit Card</strong>
                    <span>Visa, MasterCard</span>
                  </div>
                </label>
                <label className={`ck-radio-item ${paymentMethod === "cod" ? "active" : ""}`}>
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === "cod"}
                    onChange={() => setPaymentMethod("cod")}
                  />
                  <div>
                    <strong>Cash on Delivery</strong>
                    <span>Pay with cash upon delivery</span>
                  </div>
                </label>
              </div>

              {paymentMethod === "card" && (
                <div className="card-form">
                  <div className="ck-field">
                    <label>Card Number</label>
                    <input
                      inputMode="numeric"
                      autoComplete="cc-number"
                      placeholder="1234 5678 9012 3456"
                      value={card.number}
                      onChange={onCardNumber}
                    />
                  </div>
                  <div className="ck-row">
                    <div className="ck-field">
                      <label>Expiry (MM/YY)</label>
                      <input
                        inputMode="numeric"
                        autoComplete="cc-exp"
                        placeholder="MM/YY"
                        value={card.expiry}
                        onChange={onCardExpiry}
                      />
                    </div>
                    <div className="ck-field">
                      <label>CVV</label>
                      <input
                        inputMode="numeric"
                        autoComplete="cc-csc"
                        placeholder="123"
                        value={card.cvv}
                        onChange={onCardCVV}
                      />
                    </div>
                  </div>
                  <div className="ck-field">
                    <label>Card Holder</label>
                    <input
                      autoComplete="cc-name"
                      placeholder="Full Name"
                      value={card.holder}
                      onChange={(e) => setCard({ ...card, holder: e.target.value })}
                    />
                  </div>
                </div>
              )}

              {!!stockIssues.length && (
                <div className="ck-stock">
                  {stockIssues.map((i) => (
                    <div key={i.id} className="ck-stock-row">
                      <span>{i.name}</span>
                      <span>Available: {i.available}</span>
                      <span>Requested: {i.requested}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="ck-actions">
                <button className="ck-btn ck-prev" onClick={prev}>Back</button>
                <button className="ck-btn ck-next" disabled={!stepValid} onClick={next}>Continue</button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="ck-card">
              <h2>Review & Confirm</h2>
              <div className="ck-review">
                <div className="ck-review-block">
                  <h3>Shipping Address</h3>
                  <p>
                    {[address.firstName, address.lastName].filter(Boolean).join(" ")}<br />
                    {(address.email || user.email) || ""}<br />
                    {address.phone}<br />
                    {address.line1}{address.line2 ? `, ${address.line2}` : ""}<br />
                    {address.city}, {address.state} {address.zip}<br />
                    {address.country}
                  </p>
                </div>
                <div className="ck-review-block">
                  <h3>Delivery</h3>
                  <p>{delivery.label} — EGP{Number(delivery.cost).toFixed(2)}</p>
                </div>
                <div className="ck-review-block">
                  <h3>Payment</h3>
                  <p>{paymentMethod === "cod" ? "Cash on Delivery" : `Card •••• ${card.number.replace(/\s+/g, "").slice(-4)}`}</p>
                </div>
                <div className="ck-field">
                  <label>Order Notes (optional)</label>
                  <textarea rows="3" value={notes} onChange={(e) => setNotes(e.target.value)} />
                </div>
                <label className="ck-check">
                  <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                  <span>I agree to the Terms & Conditions</span>
                </label>
              </div>

              <div className="ck-actions">
                <button className="ck-btn ck-prev" onClick={prev}>Back</button>
                <button className="ck-btn ck-pay" disabled={!stepValid || placing} onClick={confirmPayment}>
                  {placing ? "Processing…" : "Confirm Payment"}
                </button>
              </div>
            </div>
          )}
        </div>

        <aside className="checkout-right">
          <div className="sum-card">
            <h2>Order Summary</h2>
            <div className="sum-list">
              {items.map((it) => {
                const line = (Number(it.price) || 0) * (Number(it.quantity) || 0);
                return (
                  <div className="sum-row" key={it.id}>
                    <div className="sum-item">
                      <div className="sum-thumb">
                        <img src={getAssetUrl(it.image)} alt={it.name} />
                      </div>
                      <div className="sum-info">
                        <div className="sum-name">{it.name}</div>
                        <div className="sum-meta">
                          {it.size ? <span>Size: {it.size}</span> : null}
                          {it.flavor ? <span> • Flavor: {it.flavor}</span> : null}
                        </div>
                        <div className="sum-qty">Qty: {it.quantity}</div>
                      </div>
                    </div>
                    <div className="sum-line">EGP{line.toFixed(2)}</div>
                  </div>
                );
              })}
            </div>
            <hr className="sum-hr" />
            <div className="sum-row small">
              <span>Subtotal</span>
              <span>EGP{subtotal.toFixed(2)}</span>
            </div>
            <div className="sum-row small">
              <span>Delivery</span>
              <span>EGP{shipping.toFixed(2)}</span>
            </div>
            <div className="sum-total">
              <span>Total</span>
              <span>EGP{total.toFixed(2)}</span>
            </div>
            <div className="sum-help">All taxes included where applicable.</div>
          </div>
        </aside>
      </div>
    </div>
  );
}
