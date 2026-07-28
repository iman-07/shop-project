import { useEffect, useRef, useState } from "react";
import api, { apiErrorMessage } from "../../api/client";
import { Loader, EmptyState } from "../../components/Feedback";

const placements = [
  { value: "home_top", label: "Главная — верх" },
  { value: "home_side", label: "Главная — боковая колонка" },
  { value: "catalog_top", label: "Каталог — верх" },
  { value: "product_bottom", label: "Страница товара — низ" },
];

const emptyForm = { title: "", subtitle: "", imageUrl: "", linkUrl: "", placement: "home_top", isActive: true };

export default function AdminBanners() {
  const [banners, setBanners] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  async function load() {
    const { data } = await api.get("/banners", { params: { all: 1 } });
    setBanners(data.items);
  }

  useEffect(() => {
    load();
  }, []);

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
      setForm((f) => ({ ...f, imageUrl: res.url }));
    } catch (err) {
      setError(apiErrorMessage(err, "Не удалось загрузить изображение"));
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!form.imageUrl) {
      setError("Загрузите изображение для рекламного блока");
      return;
    }
    try {
      if (editingId) await api.put(`/banners/${editingId}`, form);
      else await api.post("/banners", form);
      setForm(emptyForm);
      setEditingId(null);
      load();
    } catch (err) {
      setError(apiErrorMessage(err, "Не удалось сохранить рекламный блок"));
    }
  }

  function startEdit(b) {
    setEditingId(b.id);
    setForm({
      title: b.title,
      subtitle: b.subtitle || "",
      imageUrl: b.imageUrl,
      linkUrl: b.linkUrl || "",
      placement: b.placement,
      isActive: !!b.isActive,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function toggleActive(b) {
    await api.put(`/banners/${b.id}`, { isActive: !b.isActive });
    load();
  }

  async function remove(id) {
    await api.delete(`/banners/${id}`);
    load();
  }

  return (
    <div>
      <div className="admin-toolbar">
        <h2>Рекламные места</h2>
      </div>

      <form className="admin-form-card" onSubmit={handleSubmit} style={{ marginBottom: 28 }}>
        <h3 style={{ marginBottom: 14, fontSize: 15 }}>
          {editingId ? "Редактирование баннера" : "Новый рекламный баннер"}
        </h3>
        {error && <div className="form-error">{error}</div>}

        <div className="admin-form-grid">
          <div className="field">
            <label>Заголовок</label>
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="field">
            <label>Подзаголовок</label>
            <input value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} />
          </div>
          <div className="field">
            <label>Место размещения</label>
            <select value={form.placement} onChange={(e) => setForm({ ...form, placement: e.target.value })}>
              {placements.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Ссылка при клике</label>
            <input
              placeholder="/catalog?category=Электроника"
              value={form.linkUrl}
              onChange={(e) => setForm({ ...form, linkUrl: e.target.value })}
            />
          </div>
        </div>

        <div className="field">
          <label>Изображение</label>
          <div className="admin-image-list">
            {form.imageUrl && (
              <div className="admin-image-list__item">
                <img src={form.imageUrl} alt="" />
                <button type="button" className="admin-image-list__remove" onClick={() => setForm({ ...form, imageUrl: "" })}>✕</button>
              </div>
            )}
            {!form.imageUrl && (
              <button type="button" className="admin-upload-btn" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
                {uploading ? "…" : "+"}
              </button>
            )}
            <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handleUpload} />
          </div>
        </div>

        <label style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, fontSize: 14 }}>
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
          />
          Показывать на сайте
        </label>

        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn btn-primary">{editingId ? "Сохранить" : "Добавить баннер"}</button>
          {editingId && (
            <button type="button" className="btn btn-outline" onClick={() => { setEditingId(null); setForm(emptyForm); }}>
              Отмена
            </button>
          )}
        </div>
      </form>

      {banners === null && <Loader label="Загружаем баннеры…" />}
      {banners && banners.length === 0 && <EmptyState title="Пока нет рекламных блоков" />}
      {banners && banners.length > 0 && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Баннер</th>
                <th>Место</th>
                <th>Статус</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {banners.map((b) => (
                <tr key={b.id}>
                  <td style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <img className="admin-thumb" src={b.imageUrl} alt="" />
                    <span>{b.title}</span>
                  </td>
                  <td>{placements.find((p) => p.value === b.placement)?.label || b.placement}</td>
                  <td>
                    <span className={"status-pill " + (b.isActive ? "status-pill--on" : "status-pill--off")}>
                      {b.isActive ? "Активен" : "Скрыт"}
                    </span>
                  </td>
                  <td>
                    <div className="admin-actions">
                      <button className="btn btn-outline btn-sm" onClick={() => toggleActive(b)}>
                        {b.isActive ? "Скрыть" : "Показать"}
                      </button>
                      <button className="btn btn-outline btn-sm" onClick={() => startEdit(b)}>Изменить</button>
                      <button className="btn btn-danger btn-sm" onClick={() => remove(b.id)}>Удалить</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
