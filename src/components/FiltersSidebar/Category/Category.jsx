import CategoryTypes from "./CategoryTypes/CategoryTypes";
import "./Category.css";

const ShoeType = ({ value, onChange }) => {
  return (
    <div>
      <div className="sidebar-title">Type</div>
      <CategoryTypes label="All" name="shoeType" value="" checked={value === ""} onChange={onChange} />
      <CategoryTypes label="Sneakers" name="shoeType" value="Sneakers" checked={value === "Sneakers"} onChange={onChange} />
      <CategoryTypes label="Boots" name="shoeType" value="Boots" checked={value === "Boots"} onChange={onChange} />
      <CategoryTypes label="Sandals" name="shoeType" value="Sandals" checked={value === "Sandals"} onChange={onChange} />
      <CategoryTypes label="Loafers" name="shoeType" value="Loafers" checked={value === "Loafers"} onChange={onChange} />
      <CategoryTypes label="Heels" name="shoeType" value="Heels" checked={value === "Heels"} onChange={onChange} />
      <CategoryTypes label="Clogs" name="shoeType" value="Clogs" checked={value === "Clogs"} onChange={onChange} />
      <CategoryTypes label="Flats" name="shoeType" value="Flats" checked={value === "Flats"} onChange={onChange} />
    </div>
  );
};

export default ShoeType;
