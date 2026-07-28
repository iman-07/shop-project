import { useEffect, useRef, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api, { apiErrorMessage } from "../api/client";
import { Loader, EmptyState } from "../components/Feedback";

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const fileInputRef = useRef(null);
  const [name, setName] = useState(user?.name || "");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "" });
  const [pwError, setPwError] = useState("");
  const [pwMessage, setPwMessage] = useState("");

  const [orders, setOrders] = useState(null);

  useEffect(() => {
    api.get("/orders/my").then((res) => setOrders(res.data.items));
  }, []);

  async function handleAvatarChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const { data } = await api.post("/upload", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const { data: profileData } = await api.put("/profile", { avatarUrl: data.url });
      updateUser(profileData.user);
      setMessage("Фото профиля обновлено");
    } catch (err) {
      setError(apiErrorMessage(err, "Не удалось загрузить фото"));
    } finally {
      setUploading(false);
    }
  }

  async function handleSaveName(e) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const { data } = await api.put("/profile", { name });
      updateUser(data.user);
      setMessage("Имя обновлено");
    } catch (err) {
      setError(apiErrorMessage(err, "Не удалось сохранить имя"));
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setPwError("");
    setPwMessage("");
    try {
      await api.post("/profile/change-password", pwForm);
      setPwMessage("Пароль изменён");
      setPwForm({ currentPassword: "", newPassword: "" });
    } catch (err) {
      setPwError(apiErrorMessage(err, "Не удалось изменить пароль"));
    }
  }

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="container profile-page">
      <div className="profile-header">
        <div className="profile-avatar">
          {user.avatarUrl ? <img src={user.avatarUrl} alt="" /> : <span>{(user.name || user.email)[0]?.toUpperCase()}</span>}
          <button
            className="profile-avatar__edit"
            onClick={() => fileInputRef.current?.click()}
            aria-label="Изменить фото"
            title="Изменить фото"
            disabled={uploading}
          >
            {uploading ? "…" : "✎"}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={handleAvatarChange}
          />
        </div>
        <div>
          <h2>{user.name}</h2>
          <p style={{ color: "var(--muted)", fontSize: 14 }}>{user.email}</p>
        </div>
      </div>

      {message && <div className="form-success">{message}</div>}
      {error && <div className="form-error">{error}</div>}

      <div className="profile-grid">
        <div className="profile-card">
          <h3>Данные профиля</h3>
          <form onSubmit={handleSaveName}>
            <div className="field">
              <label>Имя</label>
              <input value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <button className="btn btn-primary btn-sm" disabled={saving}>
              {saving ? "Сохраняем…" : "Сохранить имя"}
            </button>
          </form>

          <hr style={{ margin: "22px 0", border: "none", borderTop: "1px solid var(--line)" }} />

          <h3>Сменить пароль</h3>
          {pwError && <div className="form-error">{pwError}</div>}
          {pwMessage && <div className="form-success">{pwMessage}</div>}
          <form onSubmit={handleChangePassword}>
            <div className="field">
              <label>Текущий пароль</label>
              <input
                type="password"
                required
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Новый пароль</label>
              <input
                type="password"
                required
                minLength={6}
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
              />
            </div>
            <button className="btn btn-outline btn-sm">Изменить пароль</button>
          </form>

          <button className="btn btn-danger btn-sm" style={{ marginTop: 20 }} onClick={logout}>
            Выйти из аккаунта
          </button>
        </div>

        <div className="profile-card">
          <h3>История заказов</h3>
          {orders === null && <Loader label="Загружаем заказы…" />}
          {orders && orders.length === 0 && (
            <EmptyState title="Заказов пока нет" subtitle="Оформите первый заказ в каталоге." />
          )}
          {orders && orders.length > 0 && (
            <div>
              {orders.map((o) => (
                <div className="order-row" key={o.id}>
                  <div>
                    <div>Заказ №{o.id.slice(0, 6)}</div>
                    <div style={{ color: "var(--muted)", fontSize: 12.5 }}>
                      {new Date(o.createdAt).toLocaleDateString("ru-RU")} · {o.items.length} товар(ов)
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div className="price-tag">{o.total.toLocaleString("ru-RU")} ₽</div>
                    <span className="order-status">Оплачен</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
