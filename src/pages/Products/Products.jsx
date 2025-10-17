import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../lib/firebase";
import ProductCard4 from "../../components/ProductCard/ProductCard";
import FilterSidebar6 from "../../components/FilterSidebar/FilterSidebar";
import Breadcrumbs from "../../components/Breadcrumbs/Breadcrumbs";
import "./Products.css";

export default function Prodcuts() {
  const [sort, setSort] = useState("relevance");
  const [filters, setFilters] = useState({
    type: [],
    category: [],
    flavor: [],
    price: [0, 10000], // بالجنيه المصري
  });
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    async function fetchProducts() {
      const snap = await getDocs(collection(db, "products"));
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setProducts(data);
    }
    fetchProducts();
  }, []);

  const sortedProducts = [...products].sort((a, b) => {
    if (sort === "low") return (a.price ?? 0) - (b.price ?? 0);
    if (sort === "high") return (b.price ?? 0) - (a.price ?? 0);
    if (sort === "rating") return (b.rating ?? 0) - (a.rating ?? 0);
    return 0;
  });

  const filteredProducts = sortedProducts.filter((p) => {
    const price = Number(p.price ?? 0);
    const inPrice = price >= filters.price[0] && price <= filters.price[1];

    const inType = filters.type.length ? filters.type.includes(p.type) : true;

    const inCategory = filters.category.length
      ? filters.category.includes(p.category)
      : true;

    const inFlavor = filters.flavor.length
      ? Array.isArray(p.flavors) && p.flavors.some((f) => filters.flavor.includes(f))
      : true;

    return inPrice && inType && inCategory && inFlavor;
  });

  return (
    <div className="products-wrapper4">
      <Breadcrumbs />

      <div className="products-header4">
        <h1>
          Products <span>({filteredProducts.length})</span>
        </h1>
        <div className="products-actions4">
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="relevance">Relevance</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
            <option value="rating">Rating</option>
          </select>
          <button className="filter-toggle4" onClick={() => setMobileFilterOpen(true)}>
            Filter
          </button>
        </div>
      </div>

      <div className="products-layout4">
        <aside className="sidebar4 desktop-only4">
          <FilterSidebar6 filters={filters} setFilters={setFilters} />
        </aside>

        <main className="products-content4">
          <div className="products-grid4">
            {filteredProducts.map((p) => (
              <ProductCard4 key={p.id} product={p} />
            ))}
          </div>
        </main>
      </div>

      {mobileFilterOpen && (
        <div className="mobile-filter-overlay4">
          <div className="mobile-filter-panel4">
            <button className="close-btn4" onClick={() => setMobileFilterOpen(false)}>
              ✕
            </button>
            <FilterSidebar6 filters={filters} setFilters={setFilters} />
          </div>
        </div>
      )}
    </div>
  );
}
