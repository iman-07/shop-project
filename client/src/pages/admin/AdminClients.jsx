import { useEffect, useState } from "react";
import api, { apiErrorMessage } from "../../api/client";
import { Loader, EmptyState } from "../../components/Feedback";

const emptyForm = { name: "", email: "", password: "" };

export default function AdminClients() {
  const [clients, setClients] = useState(null);
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [resetInfo, setResetInfo] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [editing, setEditing] = useState(null);

  async function load(q) {
    const { data } = await api.get("/admin/users", { params: q ? { search: q } : {} });
    setClients(data.items);
  }

  useEffect(() => {
    load();
  }, []);

  function handleSearchSubmit(e) {
    e.preventDefault();
    load(search);
  }

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    try {
      await api.post("/admin/users", form);
      setForm(emptyForm);
      setShowCreate(false);
      load(search);
    } catch (err) {
      setError(apiErrorMessage(err, "Не удалось создать клиента"));
    }
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    setError("");
    try {
      await api.put(`/admin/users/${editing.id}`, { name: editing.name, email: editing.email });
      setEditing(null);
      load(search);
    } catch (err) {
      setError(apiErrorMessage(err, "Не удалось сохранить изменения"));
    }
  }

  async function handleResetPassword(id) {
    const { data } = await api.post(`/admin/users/${id}/reset-password`);
    setResetInfo({ id, password: data.temporaryPassword });
  }

  async function handleDelete(id) {
    await api.delete(`/admin/users/${id}`);
    setConfirmDeleteId(null);
    load(search);
  }

  return (
    <div>
      <div className="admin-toolbar">
        <h2>Клиенты</h2>
        <button className="btn btn-primary btn-sm" onClick={() => setShowCreate(true)}>+ Добавить клиента</button>
      </div>

      <form onSubmit={handleSearchSubmit} style={{ marginBottom: 18 }}>
        <input
          className="filters-bar__search"
          placeholder="Поиск по имени или email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ maxWidth: 340 }}
        />
      </form>

      {clients === null && <Loader label="Загружаем клиентов…" />}
      {clients && clients.length === 0 && <EmptyState title="Клиенты не найдены" />}
      {clients && clients.length > 0 && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Клиент</th>
                <th>Email</th>
                <th>Регистрация</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {clients.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td>{c.email}</td>
                  <td>{new Date(c.createdAt).toLocaleDateString("ru-RU")}</td>
                  <td>
                    <div className="admin-actions">
                      <button className="btn btn-outline btn-sm" onClick={() => setEditing({ ...c })}>Изменить</button>
                      <button className="btn btn-outline btn-sm" onClick={() => handleResetPassword(c.id)}>
                        Сбросить пароль
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => setConfirmDeleteId(c.id)}>Удалить</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showCreate && (
        <div className="modal-backdrop" onClick={() => setShowCreate(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginBottom: 16 }}>Новый клиент</h3>
            {error && <div className="form-error">{error}</div>}
            <form onSubmit={handleCreate}>
              <div className="field">
                <label>Имя</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="field">
                <label>Email</label>
                <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="field">
                <label>Пароль</label>
                <input type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              </div>
              <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowCreate(false)}>Отмена</button>
                <button className="btn btn-primary btn-sm">Создать</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editing && (
        <div className="modal-backdrop" onClick={() => setEditing(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginBottom: 16 }}>Редактирование клиента</h3>
            {error && <div className="form-error">{error}</div>}
            <form onSubmit={handleSaveEdit}>
              <div className="field">
                <label>Имя</label>
                <input required value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              </div>
              <div className="field">
                <label>Email</label>
                <input type="email" required value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} />
              </div>
              <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditing(null)}>Отмена</button>
                <button className="btn btn-primary btn-sm">Сохранить</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {resetInfo && (
        <div className="modal-backdrop" onClick={() => setResetInfo(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginBottom: 10 }}>Новый временный пароль</h3>
            <p style={{ fontSize: 13.5, color: "var(--muted)", marginBottom: 12 }}>
              Пароли не хранятся в открытом виде, поэтому старый пароль показать нельзя — вместо этого
              выпущен новый. Передайте его клиенту лично, он больше нигде не сохраняется.
            </p>
            <div className="price-tag" style={{ background: "var(--accent-soft)", color: "var(--accent)", padding: "10px 14px", borderRadius: 8, fontSize: 16, marginBottom: 18 }}>
              {resetInfo.password}
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => setResetInfo(null)}>Понятно</button>
          </div>
        </div>
      )}

      {confirmDeleteId && (
        <div className="modal-backdrop" onClick={() => setConfirmDeleteId(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginBottom: 10 }}>Удалить клиента?</h3>
            <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 20 }}>
              Аккаунт, корзина, избранное и заказы клиента будут удалены безвозвратно.
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button className="btn btn-outline btn-sm" onClick={() => setConfirmDeleteId(null)}>Отмена</button>
              <button className="btn btn-danger btn-sm" onClick={() => handleDelete(confirmDeleteId)}>Удалить</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
