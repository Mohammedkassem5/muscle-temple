import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../lib/firebase";
import ProductCard5 from "../ProductCard/ProductCard";
import "./ProductShowcase.css";

export default function ProductShowcase() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const snap = await getDocs(collection(db, "products"));
        const data = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

        const grouped = {};
        data.forEach((p) => {
          if (!grouped[p.category]) {
            grouped[p.category] = p; 
          }
        });

        setProducts(Object.values(grouped));
      } catch (err) {
        console.error("Error fetching showcase products:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  if (loading) return <p style={{ padding: "20px" }}>Loading showcase...</p>;

  return (
    <section className="product-showcase">
      <h2>Your journey starts here</h2>
      <div className="product-grid">
        {products.length > 0 ? (
          products.map((p) => <ProductCard5 key={p.id} product={p} />)
        ) : (
          <p>No showcase products found</p>
        )}
      </div>
    </section>
  );
}
