import { Link, useLocation } from "react-router-dom";
import "./Breadcrumbs.css";

export default function Breadcrumbs({ productName }) {
  const location = useLocation();
  const paths = location.pathname.split("/").filter(Boolean);

  return (
    <nav className="breadcrumbs">
      <Link to="/">Home</Link>
      {paths.includes("products") && (
        <>
          {" > "}
          <Link to="/products">Products</Link>
        </>
      )}
      {productName && (
        <>
          {" > "}
          <span>{productName}</span>
        </>
      )}
    </nav>
  );
}
