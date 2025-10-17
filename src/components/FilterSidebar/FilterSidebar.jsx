import { useState } from "react";
import "./FilterSidebar.css";

export default function FilterSidebar6({ filters, setFilters }) {
  const [openSections, setOpenSections] = useState({
    type: true,
    category: true,
    flavor: true,
    price: true,
  });

  const toggleSection = (key) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleArrayFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: prev[key].includes(value)
        ? prev[key].filter((item) => item !== value)
        : [...prev[key], value],
    }));
  };

  return (
    <aside className="filter-sidebar6">
      <h3 className="sidebar-title6">Refine by</h3>

      <div className="filter-group6">
        <h4 onClick={() => toggleSection("type")}>
          Product Type <span>{openSections.type ? "▲" : "▼"}</span>
        </h4>
        {openSections.type && (
          <div className="filter-options6">
            <label>
              <input
                type="checkbox"
                checked={filters.type.includes("Powder")}
                onChange={() => toggleArrayFilter("type", "Powder")}
              />{" "}
              Powder
            </label>
            <label>
              <input
                type="checkbox"
                checked={filters.type.includes("Tablets & Capsules")}
                onChange={() =>
                  toggleArrayFilter("type", "Tablets & Capsules")
                }
              />{" "}
              Tablets & Capsules
            </label>
            <label>
              <input
                type="checkbox"
                checked={filters.type.includes("Drinks")}
                onChange={() => toggleArrayFilter("type", "Drinks")}
              />{" "}
              Drinks
            </label>
          </div>
        )}
      </div>

      <div className="filter-group6">
        <h4 onClick={() => toggleSection("category")}>
          Categories <span>{openSections.category ? "▲" : "▼"}</span>
        </h4>
        {openSections.category && (
          <div className="filter-options6">
            <label>
              <input
                type="checkbox"
                checked={filters.category.includes("Protein")}
                onChange={() => toggleArrayFilter("category", "Protein")}
              />{" "}
              Protein
            </label>
            <label>
              <input
                type="checkbox"
                checked={filters.category.includes("Creatine")}
                onChange={() => toggleArrayFilter("category", "Creatine")}
              />{" "}
              Creatine
            </label>
            <label>
              <input
                type="checkbox"
                checked={filters.category.includes("Pre-Workout")}
                onChange={() =>
                  toggleArrayFilter("category", "Pre-Workout")
                }
              />{" "}
              Pre-Workout
            </label>
          </div>
        )}
      </div>

      <div className="filter-group6">
        <h4 onClick={() => toggleSection("flavor")}>
          Flavor <span>{openSections.flavor ? "▲" : "▼"}</span>
        </h4>
        {openSections.flavor && (
          <div className="filter-options6">
            <label>
              <input
                type="checkbox"
                checked={filters.flavor.includes("Chocolate")}
                onChange={() => toggleArrayFilter("flavor", "Chocolate")}
              />{" "}
              Chocolate
            </label>
            <label>
              <input
                type="checkbox"
                checked={filters.flavor.includes("Fruit Punch")}
                onChange={() => toggleArrayFilter("flavor", "Fruit Punch")}
              />{" "}
              Fruit Punch
            </label>
            <label>
              <input
                type="checkbox"
                checked={filters.flavor.includes("Unflavored")}
                onChange={() => toggleArrayFilter("flavor", "Unflavored")}
              />{" "}
              Unflavored
            </label>
          </div>
        )}
      </div>

      <div className="filter-group6">
        <h4 onClick={() => toggleSection("price")}>
          Price <span>{openSections.price ? "▲" : "▼"}</span>
        </h4>
        {openSections.price && (
          <div className="filter-options6">
            <input
              type="range"
              min="500"
              max="6000"
              value={filters.price[1]}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  price: [500, Number(e.target.value)],
                }))
              }
            />
            <div className="price-range6">
              <span>{filters.price[0]} EGP</span>
              <span>{filters.price[1]} EGP</span>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
