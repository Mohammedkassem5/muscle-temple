import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { collection, getDocs, doc } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { getAssetUrl } from "../../utils/assets";
import "./ProductCard.css";

export default function ProductCard5({ product }) {
  const [avgRating, setAvgRating] = useState(0);
  const [reviewsCount, setReviewsCount] = useState(0);

  useEffect(() => {
    async function fetchReviews() {
      try {
        if (!product?.id) return; // ✅ تأكد أن فيه ID

        const ref = doc(db, "products", product.id);
        const reviewsRef = collection(ref, "reviews");
        const snap = await getDocs(reviewsRef);
        const reviews = snap.docs.map((d) => d.data());

        if (reviews.length > 0) {
          const avg =
            reviews.reduce((sum, r) => sum + (r.rating || 0), 0) /
            reviews.length;
          setAvgRating(avg.toFixed(1));
          setReviewsCount(reviews.length);
        } else {
          setAvgRating(0);
          setReviewsCount(0);
        }
      } catch (err) {
        console.error("Error fetching reviews:", err);
      }
    }

    fetchReviews();
  }, [product?.id]);

  return (
    <Link to={`/product/${product.id}`} className="product-card5">
      <img
        src={getAssetUrl(product.images?.[0])}
        alt={product.name}
      />

      <h4 className="product-name5">{product.name}</h4>
      <p className="desc5">{product.description}</p>

      <div className="rating5">
        {"⭐".repeat(Math.round(avgRating))}
        <span>
          {avgRating > 0 ? `${avgRating} (${reviewsCount})` : "No reviews"}
        </span>
      </div>

      <p className="price5">
        {product.price ? `EGP${product.price}` : "Not Available"}
      </p>
    </Link>
  );
}
