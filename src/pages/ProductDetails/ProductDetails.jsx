import { useParams, Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import {
  doc,
  getDoc,
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  setDoc
} from "firebase/firestore";
import { db, auth } from "../../lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import toast from "react-hot-toast";
import { getAssetUrl } from "../../utils/assets";
import "./ProductDetails.css";

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const [mainImgIdx2, setMainImgIdx2] = useState(0);
  const [qty2, setQty2] = useState(1);
  const [flavor2, setFlavor2] = useState("");
  const [hoverRating2, setHoverRating2] = useState(0);
  const [userRating2, setUserRating2] = useState(0);
  const [comment2, setComment2] = useState("");
  const [reviews, setReviews] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUser({
          uid: user.uid,
          name: user.displayName || user.email || "User",
          role: "Customer",
        });
      } else {
        setCurrentUser(null);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    async function fetchProduct() {
      const ref = doc(db, "products", id);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const data = { id: snap.id, ...snap.data() };
        setProduct(data);
        setFlavor2(data.flavors?.[0] || "");
        setMainImgIdx2(0);

        const reviewsRef = collection(ref, "reviews");
        const reviewsSnap = await getDocs(reviewsRef);
        setReviews(reviewsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } else {
        setProduct(null);
      }
    }

    async function fetchAll() {
      const snap = await getDocs(collection(db, "products"));
      setAllProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    }

    fetchProduct();
    fetchAll();
  }, [id]);

  const related2 = useMemo(() => {
    if (!product) return [];
    const pool = allProducts.filter((p) => p.id !== product.id);
    const sameCat = pool.filter((p) => p.category === product.category);
    return (sameCat.length ? sameCat : pool).slice(0, 5);
  }, [allProducts, product]);

  const totalRatings2 = useMemo(() => {
    if (reviews.length > 0) return reviews.length;
    if (!product?.ratingSnapshot) return product?.reviewsCount || 0;
    return Object.values(product.ratingSnapshot).reduce((a, b) => a + b, 0);
  }, [product, reviews]);

  const avgRating = useMemo(() => {
    if (reviews.length > 0) {
      return (
        reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.length
      ).toFixed(1);
    }
    return product?.rating ?? 0;
  }, [reviews, product]);

  async function submitReview() {
    if (!currentUser) {
      toast.error("❌ لازم تسجل دخول الأول");
      return;
    }
    if (!userRating2 || !comment2.trim()) {
      toast.error("⚠️ لازم تقييم وتعليق");
      return;
    }

    try {
      const ref = doc(db, "products", id);
      const reviewsRef = collection(ref, "reviews");
      const newReview = {
        userId: currentUser.uid,
        userName: currentUser.name,
        rating: userRating2,
        comment: comment2,
        createdAt: new Date().toISOString(),
      };

      const docRef = await addDoc(reviewsRef, newReview);
      setReviews((prev) => [...prev, { id: docRef.id, ...newReview }]);
      setUserRating2(0);
      setComment2("");
      toast.success("✅ Review added successfully");
    } catch (err) {
      console.error("Error adding review:", err);
      toast.error("❌ Failed to add review");
    }
  }

  async function deleteReview(reviewId, reviewUserId) {
    if (!currentUser) return;

    const canDelete =
      currentUser.uid === reviewUserId ||
      ["Admin", "Manager"].includes(currentUser.role);

    if (!canDelete) {
      toast.error("🚫 مش مسموح لك تمسح الريفيو ده");
      return;
    }

    try {
      const ref = doc(db, "products", id, "reviews", reviewId);
      await deleteDoc(ref);
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      toast.success("🗑️ Review deleted");
    } catch (err) {
      console.error("Error deleting review:", err);
      toast.error("❌ Failed to delete review");
    }
  }

  async function handleAddToCart() {
    if (!currentUser) {
      toast.error("❌ لازم تسجل دخول الأول");
      return;
    }
    if (!flavor2) {
      toast.error("⚠️ لازم تختار Flavor الأول");
      return;
    }

    try {
      const cartRef = doc(db, "carts", currentUser.uid, "items", product.id);
      const snap = await getDoc(cartRef);

      if (snap.exists()) {
        const prevQty = snap.data().quantity || 1;
        await setDoc(cartRef, {
          ...snap.data(),
          quantity: prevQty + qty2,
        });
      } else {
        await setDoc(cartRef, {
          productId: product.id,
          name: product.name || "Unnamed",
          price: product.price || 0,
          size: product.size || "N/A",
          flavor: flavor2,
          image: product.images?.[0] || "",
          quantity: qty2,
          addedAt: new Date().toISOString(),
        });
      }

      setShowModal(true);
      toast.success("✅ Added to cart");
    } catch (err) {
      console.error("Error adding to cart:", err);
      toast.error("❌ Failed to add to cart");
    }
  }

  if (!product) return <div style={{ padding: 24 }}>❌ Product not found</div>;

  return (
    <div className="product-page2">
      <nav className="crumbs2">
        <Link to="/" className="crumb-link2">Home</Link>
        <span className="crumb-sep2">›</span>
        <Link to="/products" className="crumb-link2">Products</Link>
        <span className="crumb-sep2">›</span>
        <span className="crumb-current2">{product.name}</span>
      </nav>

      <div className="top-wrap2">
        <div className="images-box2">
          <div className="thumbs2">
            {product.images?.map((src, i) => (
              <button
                key={i}
                className={`thumb2 ${i === mainImgIdx2 ? "active" : ""}`}
                onClick={() => setMainImgIdx2(i)}
              >
                <img src={getAssetUrl(src)} alt={`${product.name} ${i + 1}`} />
              </button>
            ))}
          </div>
          <div className="main-img2">
            <img src={getAssetUrl(product.images?.[mainImgIdx2])} alt={product.name} />
          </div>
        </div>

       <div className="info-box2">
  <h1 className="title2">{product.name}</h1>

  <div className="rating-wrap2">
    <div className="stars-readonly2">
      {"★".repeat(Math.round(avgRating || 0))}
      {"☆".repeat(5 - Math.round(avgRating || 0))}
    </div>
    <span className="rating-num2">
      {avgRating} ({totalRatings2})
    </span>
  </div>

  {/* ✅ Benefits list تحت الاسم والتقييم */}
  {Array.isArray(product.benefits) && product.benefits.length > 0 && (
    <ul className="benefits2">
      {product.benefits.map((b, i) => (
        <li key={i}>✔ {b}</li>
      ))}
    </ul>
  )}

  {Array.isArray(product.flavors) && product.flavors.length > 0 && (
    <div className="flavor-box2">
      <label className="label2">Flavor</label>
      <div className="select-wrap2">
        <select
          value={flavor2}
          onChange={(e) => setFlavor2(e.target.value)}
          className="select2"
        >
          <option value="">-- Choose a flavor --</option>
          {product.flavors.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
        <span className="chev2">▾</span>
      </div>
    </div>
  )}

  <p className="price2">
    From <span>{product.price} EGP</span>
  </p>

  <div className="buy-row2">
    <div className="quantity-box2">
      <button
        className="qbtn2"
        onClick={() => setQty2((q) => Math.max(1, q - 1))}
      >
        –
      </button>
      <div className="qval2">{qty2}</div>
      <button className="qbtn2" onClick={() => setQty2((q) => q + 1)}>
        +
      </button>
    </div>

    <button
      className="add-to-cart2"
      onClick={handleAddToCart}
      disabled={!flavor2}
    >
      ADD TO CART
    </button>
  </div>
</div>

      </div>

 

      {/* ====== Reviews Section ====== */}
      <section className="reviews2">
        <h2>Reviews</h2>

        <div className="reviews-grid2">
          <div className="snapshot2">
            {[5, 4, 3, 2, 1].map((s) => {
              const count =
                reviews.filter((r) => r.rating === s).length ||
                product.ratingSnapshot?.[s] ||
                0;
              const width = totalRatings2 ? (count / totalRatings2) * 100 : 0;
              return (
                <div key={s} className="snap-row2">
                  <span className="snap-label2">{s} stars</span>
                  <div className="bar2">
                    <div className="bar-fill2" style={{ width: `${width}%` }} />
                  </div>
                  <span className="snap-count2">{count}</span>
                </div>
              );
            })}
          </div>

          <div className="overall2">
            <div className="overall-score2">{avgRating}</div>
            <div className="stars-readonly2">
              {"★".repeat(Math.round(avgRating))}
              {"☆".repeat(5 - Math.round(avgRating))}
            </div>
            <p className="overall-sub2">{totalRatings2} Reviews</p>
          </div>

          <div className="leave-review2">
            <p className="lr-title2">Review this Product</p>
            <div className="stars-input2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  onMouseEnter={() => setHoverRating2(n)}
                  onMouseLeave={() => setHoverRating2(0)}
                  onClick={() => setUserRating2(n)}
                >
                  {n <= (hoverRating2 || userRating2) ? "★" : "☆"}
                </button>
              ))}
            </div>
            <textarea
              value={comment2}
              onChange={(e) => setComment2(e.target.value)}
              placeholder="Your Comment.."
            />
            <button onClick={submitReview}>Send</button>
          </div>
        </div>

        <div className="reviews-list2">
          {reviews.map((r) => (
            <div key={r.id} className="review-item2">
              <div className="review-header2">
                <strong>{r.userName || "Anonymous"}</strong>
                <span>⭐ {r.rating}</span>
              </div>
              <p className="review-comment2">{r.comment}</p>
              <div className="review-footer2">
                <small>
                  {new Date(r.createdAt).toLocaleDateString()}
                </small>
                {(currentUser &&
                  (currentUser.uid === r.userId ||
                    ["Admin", "Manager"].includes(currentUser.role))) && (
                  <button
                    className="delete-btnX"
                    onClick={() => deleteReview(r.id, r.userId)}
                  >
                    🗑️
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
      {/* ====== Product Overview / Benefits / Suggested Use / Nutrition ====== */}
<section className="accordion2">
  <details>
    <summary>Product Overview</summary>
    <p>{product.description || "No overview available."}</p>
  </details>

  <details>
    <summary>Benefits</summary>
    <ul>
      {product.benefits?.map((b, i) => (
        <li key={i}>✔ {b}</li>
      ))}
    </ul>
  </details>

  <details>
    <summary>Suggested Use</summary>
    <p>{product.suggestedUse || "No usage instructions provided."}</p>
  </details>

  <details>
    <summary>Nutritional Information</summary>
    {product.nutritionalInfo ? (
      <ul>
        <li>Serving Size: {product.nutritionalInfo.servingSize}</li>
        <li>Protein: {product.nutritionalInfo.protein}g</li>
        <li>Carbs: {product.nutritionalInfo.carbs}g</li>
        <li>Fat: {product.nutritionalInfo.fat}g</li>
        <li>Calories: {product.nutritionalInfo.calories}</li>
      </ul>
    ) : (
      <p>No nutrition info available.</p>
    )}
  </details>
</section>


      {/* ====== Related Products ====== */}
      {related2.length > 0 && (
        <section className="related-box2">
          <h2>You may also like:</h2>
          <div className="related-row2">
            {related2.map((p) => (
              <Link to={`/product/${p.id}`} key={p.id} className="rel-card2">
                <div className="rel-img2">
                  <img src={getAssetUrl(p.images?.[0])} alt={p.name} />
                </div>
                <div className="rel-name2">{p.name}</div>
                <div className="rel-stars2">
                  {"★".repeat(Math.round(p.rating ?? 0))}
                  {"☆".repeat(5 - Math.round(p.rating ?? 0))}
                  <span className="rel-num2">
                    {(p.rating ?? 0).toFixed(1)} ({p.reviewsCount})
                  </span>
                </div>
                <div className="rel-price2">From {p.price} EGP</div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ====== Modal ====== */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-box">
            <button className="close-btn" onClick={() => setShowModal(false)}>✕</button>
            <h2 className="modal-title">✔ Added to your cart</h2>

            <div className="modal-content">
              <img src={getAssetUrl(product.images?.[0])} alt={product.name} className="modal-img" />
              <div>
                <h3 className="modal-product">{product.name}</h3>
                <p>Size: {product.size || "N/A"}</p>
                <p>Flavor: {flavor2}</p>
                <p>Qty: {qty2}</p>
                <p>{product.price} EGP</p>
              </div>
            </div>

            <div className="modal-actions">
              <button className="view-cart" onClick={() => (window.location.href = "/cart")}>
                VIEW CART
              </button>
              <button className="continue-shopping" onClick={() => setShowModal(false)}>
                CONTINUE SHOPPING
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
