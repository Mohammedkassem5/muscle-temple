import { useNavigate } from "react-router-dom";
import { getAssetUrl } from "../../utils/assets";
import "./PromoBanner.css";

export default function PromoBanner() {
  const navigate = useNavigate();

  return (
    <section className="promo-banner">
      <div className="promo-image">
        <img src={getAssetUrl("/images/promo-banner.jpg")} alt="Supplements Promo" />
      </div>

      <div className="promo-content">
        <h2>Buy More Save More</h2>
        <p>
          <strong>15% Off</strong> Orders $100 or More <br />
          <strong>20% Off</strong> Orders $150 or More
        </p>
        <p className="promo-code">
          Use Code <span>SAVEMORE</span> at checkout.
        </p>
        <button
          className="shop-btn"
          onClick={() => navigate("/products")}
        >
          SHOP NOW
        </button>
      </div>
    </section>
  );
}
