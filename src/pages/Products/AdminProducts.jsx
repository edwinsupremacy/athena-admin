import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Filtersidebar from "../../components/FiltersSidebar/Filtersidebar";
import ProductCard from "../../components/ProductCard/ProductCard";
import { getItems, deleteItem } from "../../api/adminItems";
import "./AdminProducts.css";

const categories = ["", "Men", "Women", "Kids"];

const AdminProducts = () => {
  const navigate = useNavigate();
  const [category, setCategory] = useState("");
  const [filters, setFilters] = useState({ shoeType: "", color: "", minPrice: "", maxPrice: "" });
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadItems = () => {
    setIsLoading(true);
    setError("");
    getItems({ category, ...filters })
      .then(setItems)
      .catch((requestError) => {
        setItems([]);
        if (requestError.response?.status !== 404) setError(requestError.response?.data || "Unable to load products.");
      })
      .finally(() => setIsLoading(false));
  };

  useEffect(loadItems, [category, filters]);

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.name}"? This can't be undone.`)) return;
    try {
      await deleteItem(item.id);
      setItems((current) => current.filter((existing) => existing.id !== item.id));
    } catch (requestError) {
      alert(requestError.response?.data || "Could not delete product. Try again.");
    }
  };

  return (
    <div className="admin-products">
      <div className="admin-products-header">
        <div>
          <h1 className="page-heading">Products</h1>
          <p className="page-subheading">{items.length} item{items.length === 1 ? "" : "s"}</p>
        </div>
        <button type="button" className="primary-btn" onClick={() => navigate("/products/new")}>
          Add product
        </button>
      </div>

      <div className="category-tabs">
        {categories.map((value) => (
          <button
            key={value || "all"}
            type="button"
            className={`category-tab ${category === value ? "category-tab-active" : ""}`}
            onClick={() => setCategory(value)}
          >
            {value || "All"}
          </button>
        ))}
      </div>

      <div className="admin-products-body">
        <aside className="admin-products-sidebar">
          <Filtersidebar filters={filters} onChange={setFilters} />
        </aside>
        <div className="admin-products-grid">
          {isLoading ? (
            <p className="grid-status">Loading products...</p>
          ) : error ? (
            <p className="grid-status">{error}</p>
          ) : items.length === 0 ? (
            <p className="grid-status">No products match your filters.</p>
          ) : (
            items.map((item) => <ProductCard key={item.id} item={item} onDelete={handleDelete} />)
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminProducts;
