import "./Color.css";
import "../Category/Category.css";

const colors = [
  { label: "All", value: "" },
  { label: "Red", value: "Red" },
  { label: "Blue", value: "Blue" },
  { label: "Green", value: "Green" },
  { label: "Yellow", value: "Yellow" },
  { label: "Black", value: "Black" },
  { label: "White", value: "White" },
  { label: "Gray", value: "Gray" },
  { label: "Orange", value: "Orange" },
  { label: "Purple", value: "Purple" },
  { label: "Pink", value: "Pink" },
  { label: "Brown", value: "Brown" },
];

const Color = ({ value, onChange }) => (
  <div>
    <div className="sidebar-title">Color</div>
    {colors.map((color) => (
      <label className="sidebar-label-container" key={color.label}>
        <input type="radio" name="color" value={color.value} checked={value === color.value} onChange={(event) => onChange(event.target.value)} />
        <span className="checkmark"></span>
        {color.label}
      </label>
    ))}
  </div>
);

export default Color;
