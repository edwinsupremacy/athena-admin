import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Plus, X } from "lucide-react";
import { getItem, createItem, updateItem } from "../../api/adminItems";
import "./ProductForm.css";
import { Loading, ErrorState } from "../../components/Status/Status";

const CATEGORIES = ["Men", "Women", "Kids"];
const PRICE_RANGES = ["Low", "Medium", "High"];
const COLORS = ["Red", "Blue", "Green", "Yellow", "Black", "White", "Gray", "Orange", "Purple", "Pink", "Brown"];
const SHOE_TYPES = ["Sneakers", "Boots", "Sandals", "Loafers", "Heels", "Clogs", "Flats"];

const emptyForm = {
  name: "",
  price: "",
  category: "Men",
  priceRange: "Low",
  color: "Black",
  shoeType: "Sneakers",
  sizes: [{ size: "", stockAvailable: "" }],
};

const ProductForm = () => {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [image, setImage] = useState(null);
  const [existingImageUrl, setExistingImageUrl] = useState("");
  const [loading, setLoading] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEditMode) return;
    getItem(id)
      .then((item) => {
        setForm({
          name: item.name,
          price: item.price,
          category: item.category,
          priceRange: item.priceRange,
          color: item.color,
          shoeType: item.shoeType,
          sizes: item.sizes.length ? item.sizes.map((s) => ({ size: s.size, stockAvailable: s.stockAvailable })) : [{ size: "", stockAvailable: "" }],
        });
        setExistingImageUrl(item.imageUrl);
      })
      .catch(() => setError("Could not load this product."))
      .finally(() => setLoading(false));
  }, [id, isEditMode]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSizeChange = (index, field, value) => {
    setForm((current) => ({
      ...current,
      sizes: current.sizes.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    }));
  };

  const addSizeRow = () => {
    setForm((current) => ({ ...current, sizes: [...current.sizes, { size: "", stockAvailable: "" }] }));
  };

  const removeSizeRow = (index) => {
    setForm((current) => ({ ...current, sizes: current.sizes.filter((_, i) => i !== index) }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const validSizes = form.sizes
      .filter((s) => s.size !== "" && s.stockAvailable !== "")
      .map((s) => ({ size: Number(s.size), stockAvailable: Number(s.stockAvailable) }));

    if (validSizes.length === 0) {
      setError("Add at least one size with stock.");
      return;
    }
    if (!isEditMode && !image) {
      setError("An image is required.");
      return;
    }

    setSaving(true);
    try {
      const payload = { ...form, price: Number(form.price), sizes: validSizes, image };
      if (isEditMode) {
        await updateItem(id, payload);
      } else {
        await createItem(payload);
      }
      navigate("/products");
    } catch (requestError) {
      setError(errorMessage(requestError, "text") || "Could not save this product. Try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="product-form-page"><Loading label="Loading ..." /></div>;

  return (
    <div className="product-form-page">
      <h1 className="page-heading">{isEditMode ? "Edit product" : "Add product"}</h1>
      <p className="page-subheading">{isEditMode ? "Update the details below." : "Fill in the details for the new listing."}</p>

      <form className="product-form" onSubmit={handleSubmit}>
        {error && <div className="admin-form-error">{error}</div>}

        <div className="product-form-layout">
          <div className="product-form-fields">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="name">Name<span className="required">*</span></label>
                <input id="name" name="name" type="text" value={form.name} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label htmlFor="price">Price (Ksh)<span className="required">*</span></label>
                <input id="price" name="price" type="number" min="0" step="1" value={form.price} onChange={handleChange} required />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="category">Category<span className="required">*</span></label>
                <select id="category" name="category" value={form.category} onChange={handleChange}>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="shoeType">Type<span className="required">*</span></label>
                <select id="shoeType" name="shoeType" value={form.shoeType} onChange={handleChange}>
                  {SHOE_TYPES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="color">Color<span className="required">*</span></label>
                <select id="color" name="color" value={form.color} onChange={handleChange}>
                  {COLORS.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="priceRange">Price range<span className="required">*</span></label>
                <select id="priceRange" name="priceRange" value={form.priceRange} onChange={handleChange}>
                  {PRICE_RANGES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Sizes &amp; stock<span className="required">*</span></label>
              {form.sizes.map((row, index) => (
                <div className="size-row" key={index}>
                  <input
                    type="number"
                    placeholder="Size"
                    min="1"
                    value={row.size}
                    onChange={(event) => handleSizeChange(index, "size", event.target.value)}
                  />
                  <input
                    type="number"
                    placeholder="Stock"
                    min="0"
                    value={row.stockAvailable}
                    onChange={(event) => handleSizeChange(index, "stockAvailable", event.target.value)}
                  />
                  <button type="button" className="size-row-remove" onClick={() => removeSizeRow(index)} aria-label="Remove size">
                    <X size={16} />
                  </button>
                </div>
              ))}
              <button type="button" className="size-row-add" onClick={addSizeRow}>
                <Plus size={14} /> Add size
              </button>
            </div>
          </div>

          <div className="product-form-image">
            <label htmlFor="image">Product image{!isEditMode && <span className="required">*</span>}</label>
            <div className="image-preview">
              {image ? (
                <img src={URL.createObjectURL(image)} alt="Preview" />
              ) : existingImageUrl ? (
                <img src={existingImageUrl} alt="Current" />
              ) : (
                <span className="image-placeholder">No image selected</span>
              )}
            </div>
            <input id="image" type="file" accept="image/*" onChange={(event) => setImage(event.target.files[0] ?? null)} />
          </div>
        </div>

        <div className="product-form-actions">
          <button type="button" className="secondary-btn" onClick={() => navigate("/products")}>Cancel</button>
          <button type="submit" className="primary-btn" disabled={saving}>
            {saving ? "Saving..." : isEditMode ? "Save changes" : "Create product"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProductForm;
