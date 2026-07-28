import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/client";
import { Loader, EmptyState } from "../../components/Feedback";

export default function AdminProducts() {
  const [products, setProducts] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  async function load() {
    const { data } = await api.get("/products", { params: { limit: 60 } });
    setProducts(data.items);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDelete(id) {
    await api.delete(`/products/${id}`);
    setConfirmId(null);
    load();
  }

  return (
    <div>
      <div className="admin-toolbar">
        <h2>Товары</h2>
        <Link to="/admin/products/new" className="btn btn-primary btn-sm">+ Добавить товар</Link>
      </div>

      {products === null && <Loader label="Загружаем товары…" />}
      {products && products.length === 0 && (
        <EmptyState title="Ещё нет товаров" subtitle="Добавьте первый товар, чтобы он появился в каталоге." />
      )}
      {products && products.length > 0 && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Товар</th>
                <th>Категория</th>
                <th>Цена</th>
                <th>Остаток</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <img className="admin-thumb" src={p.images[0] || ""} alt="" />
                    <span>{p.title}</span>
                  </td>
                  <td>{p.categoryName || "—"}</td>
                  <td className="price-tag">{p.price.toLocaleString("ru-RU")} ₽</td>
                  <td>{p.stock}</td>
                  <td>
                    <div className="admin-actions">
                      <Link to={`/admin/products/${p.id}`} className="btn btn-outline btn-sm">Изменить</Link>
                      <button className="btn btn-danger btn-sm" onClick={() => setConfirmId(p.id)}>Удалить</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {confirmId && (
        <div className="modal-backdrop" onClick={() => setConfirmId(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginBottom: 10 }}>Удалить товар?</h3>
            <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 20 }}>
              Это действие нельзя отменить.
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button className="btn btn-outline btn-sm" onClick={() => setConfirmId(null)}>Отмена</button>
              <button className="btn btn-danger btn-sm" onClick={() => handleDelete(confirmId)}>Удалить</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
