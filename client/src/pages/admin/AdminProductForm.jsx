import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api, { apiErrorMessage } from "../../api/client";
import { Loader } from "../../components/Feedback";

const emptyForm = {
  title: "",
  description: "",
  price: "",
  oldPrice: "",
  categoryId: "",
  stock: "",
  images: [],
};

export default function AdminProductForm() {
  const { id } = useParams();
  const isNew = id === "new";
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState(emptyForm);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/categories").then((res) => setCategories(res.data.items));
  }, []);

  useEffect(() => {
    if (isNew) return;
    api.get(`/products/${id}`).then((res) => {
      const p = res.data.product;
      setForm({
        title: p.title,
        description: p.description,
        price: p.price,
        oldPrice: p.oldPrice ?? "",
        categoryId: p.categoryId || "",
        stock: p.stock,
        images: p.images,
      });
      setLoading(false);
    });
  }, [id, isNew]);

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const data = new FormData();
      data.append("file", file);
      const { data: res } = await api.post("/upload", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setForm((f) => ({ ...f, images: [...f.images, res.url] }));
    } catch (err) {
      setError(apiErrorMessage(err, "Не удалось загрузить изображение"));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function removeImage(idx) {
    setForm((f) => ({ ...f, images: f.images.filter((_, i) => i !== idx) }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const payload = {
      title: form.title,
      description: form.description,
      price: Number(form.price),
      oldPrice: form.oldPrice === "" ? null : Number(form.oldPrice),
      categoryId: form.categoryId || null,
      stock: Number(form.stock) || 0,
      images: form.images,
    };
    try {
      if (isNew) await api.post("/products", payload);
      else await api.put(`/products/${id}`, payload);
      navigate("/admin");
    } catch (err) {
      setError(apiErrorMessage(err, "Не удалось сохранить товар"));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loader label="Загружаем товар…" />;

  return (
    <div>
      <div className="admin-toolbar">
        <h2>{isNew ? "Новый товар" : "Редактирование товара"}</h2>
      </div>

      <form className="admin-form-card" onSubmit={handleSubmit}>
        {error && <div className="form-error">{error}</div>}

        <div className="field">
          <label>Название</label>
          <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </div>

        <div className="field">
          <label>Описание</label>
          <textarea
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div className="admin-form-grid">
          <div className="field">
            <label>Цена, ₽</label>
            <input
              type="number"
              required
              min="0"
              step="0.01"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Старая цена, ₽ (для скидки)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.oldPrice}
              onChange={(e) => setForm({ ...form, oldPrice: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Категория</label>
            <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
              <option value="">Без категории</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Остаток на складе</label>
            <input
              type="number"
              min="0"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
            />
          </div>
        </div>

        <div className="field">
          <label>Фотографии</label>
          <div className="admin-image-list">
            {form.images.map((img, i) => (
              <div className="admin-image-list__item" key={img + i}>
                <img src={img} alt="" />
                <button type="button" className="admin-image-list__remove" onClick={() => removeImage(i)}>✕</button>
              </div>
            ))}
            <button
              type="button"
              className="admin-upload-btn"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? "…" : "+"}
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handleUpload} />
          </div>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn btn-primary" disabled={saving}>
            {saving ? "Сохраняем…" : "Сохранить товар"}
          </button>
          <button type="button" className="btn btn-outline" onClick={() => navigate("/admin")}>
            Отмена
          </button>
        </div>
      </form>
    </div>
  );
}
