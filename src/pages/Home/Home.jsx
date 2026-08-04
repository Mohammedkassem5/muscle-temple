import "./Home.css";
import ProductShowcase from "../../components/ProductShowcase/ProductShowcase";
import PromoCards from "../../components/PromoCards/PromoCards";
import PromoBanner from "../../components/PromoBanner/PromoBanner";


import { getAssetUrl } from "../../utils/assets";

export default function Home() {
  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <img
          className="hero-image"
          src={getAssetUrl("/images/hero-banner.jpg")}
          alt="Supplements Banner"
        />

        <div className="hero-content">
          <h2>September Sale:</h2>
          <h3>50% Off Select Bundles*</h3>
          <p>
            Applied automatically. Valid through 09/30/25.
            <br />
            *50% off individual items’ regular retail price.
          </p>
          <button className="shop-btn">SHOP NOW</button>
        </div>
      </section>

      <ProductShowcase />
         <PromoCards />
               <PromoBanner />

    </div>
  );
}
