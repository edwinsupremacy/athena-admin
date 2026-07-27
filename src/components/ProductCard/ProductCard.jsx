import { useNavigate } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";
import "./ProductCard.css";

const ProductCard = ({ item, onDelete }) => {
  const navigate = useNavigate();
  const totalStock = (item.sizes ?? []).reduce((sum, size) => sum + (size.stockAvailable ?? 0), 0);

  return (
    <section className="card">
      <img src={item.imageUrl} alt={item.name} className="card-img" />
      <div className="card-details">
        <h3 className="card-title">{item.name}</h3>
        <span className={`stock-badge ${totalStock === 0 ? "stock-out" : ""}`}>
          {totalStock === 0 ? "Out of stock" : `${totalStock} in stock`}
        </span>
      </div>
      <section className="card-price">
        <div className="current-price">Ksh {Number(item.price).toLocaleString("en-KE")}</div>
      </section>
      <div className="card-actions">
        <button type="button" className="card-action-btn" onClick={() => navigate(`/products/${item.id}/edit`)}>
          <Pencil size={15} /> Edit
        </button>
        <button type="button" className="card-action-btn card-action-danger" onClick={() => onDelete(item)}>
          <Trash2 size={15} /> Delete
        </button>
      </div>
    </section>
  );
};

export default ProductCard;
