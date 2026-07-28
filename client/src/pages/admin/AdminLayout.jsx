import { NavLink, Outlet } from "react-router-dom";

const links = [
  { to: "/admin", label: "Товары", end: true },
  { to: "/admin/banners", label: "Реклама" },
  { to: "/admin/clients", label: "Клиенты" },
  { to: "/admin/orders", label: "Заказы" },
];

export default function AdminLayout() {
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.end}
            className={({ isActive }) => "admin-sidebar__link" + (isActive ? " admin-sidebar__link--active" : "")}
          >
            {l.label}
          </NavLink>
        ))}
      </aside>
      <div className="admin-content">
        <Outlet />
      </div>
    </div>
  );
}
