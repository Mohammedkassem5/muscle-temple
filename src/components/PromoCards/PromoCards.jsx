import { Link } from "react-router-dom";
import { getAssetUrl } from "../../utils/assets";
import "./PromoCards.css";

export default function PromoCards() {
  return (
    <section className="promo-cards">
      {/* Creatine Card */}
      <Link to="/creatine" className="promo-card">
        <img
          src={getAssetUrl("/images/creatine-plus.png")}
          alt="Creatine Promo"
          className="promo-bg"
        />
      </Link>

      <Link to="/protein-calculator" className="promo-card">
        <img
          src={getAssetUrl("/images/protein-calculator.png")}
          alt="Protein Calculator Promo"
          className="promo-bg"
        />
      </Link>
    </section>
  );
}
