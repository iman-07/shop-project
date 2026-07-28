import { useEffect, useState } from "react";
import api from "../../api/client";
import { Loader, EmptyState } from "../../components/Feedback";

export default function AdminOrders() {
  const [orders, setOrders] = useState(null);

  useEffect(() => {
    api.get("/orders").then((res) => setOrders(res.data.items));
  }, []);

  return (
    <div>
      <div className="admin-toolbar">
        <h2>Заказы</h2>
      </div>

      {orders === null && <Loader label="Загружаем заказы…" />}
      {orders && orders.length === 0 && <EmptyState title="Заказов пока нет" />}
      {orders && orders.length > 0 && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Заказ</th>
                <th>Клиент</th>
                <th>Товаров</th>
                <th>Сумма</th>
                <th>Дата</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>№{o.id.slice(0, 6)}</td>
                  <td>{o.userName} <span style={{ color: "var(--muted)" }}>({o.userEmail})</span></td>
                  <td>{o.items.length}</td>
                  <td className="price-tag">{o.total.toLocaleString("ru-RU")} ₽</td>
                  <td>{new Date(o.createdAt).toLocaleString("ru-RU")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
