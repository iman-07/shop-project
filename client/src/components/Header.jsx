import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const navLinks = [
  { to: "/catalog", label: "Каталог" },
  { to: "/about", label: "О нас" },
  { to: "/contacts", label: "Контакты" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  function close() {
    setOpen(false);
  }

  function handleLogout() {
    logout();
    close();
    navigate("/");
  }

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link to="/" className="brand" onClick={close}>
          <span className="brand__mark">M</span>
          <span className="brand__word">Маркет</span>
        </Link>

        <nav className="nav-desktop">
          {navLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) => "nav-link" + (isActive ? " nav-link--active" : "")}
            >
              {l.label}
            </NavLink>
          ))}
          {user?.role === "admin" && (
            <NavLink to="/admin" className={({ isActive }) => "nav-link" + (isActive ? " nav-link--active" : "")}>
              Админ-панель
            </NavLink>
          )}
        </nav>

        <div className="header-actions">
          <Link to="/favorites" className="icon-btn" aria-label="Избранное" title="Избранное">
            <HeartIcon />
          </Link>
          <Link to="/cart" className="icon-btn icon-btn--badge" aria-label="Корзина" title="Корзина">
            <CartIcon />
            {count > 0 && <span className="badge">{count}</span>}
          </Link>
          {user ? (
            <Link to="/profile" className="icon-btn avatar-btn" aria-label="Профиль" title="Профиль">
              {user.avatarUrl ? (
                <img src={user.avatarUrl} alt="" />
              ) : (
                <span>{(user.name || user.email)[0]?.toUpperCase()}</span>
              )}
            </Link>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm nav-login">
              Войти
            </Link>
          )}
          <button
            className="burger"
            aria-label="Открыть меню"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      {open && (
        <div className="mobile-menu">
          <nav className="mobile-menu__nav">
            {navLinks.map((l) => (
              <NavLink key={l.to} to={l.to} className="mobile-menu__link" onClick={close}>
                {l.label}
              </NavLink>
            ))}
            {user?.role === "admin" && (
              <NavLink to="/admin" className="mobile-menu__link" onClick={close}>
                Админ-панель
              </NavLink>
            )}
            <NavLink to="/favorites" className="mobile-menu__link" onClick={close}>
              Избранное
            </NavLink>
            <NavLink to="/cart" className="mobile-menu__link" onClick={close}>
              Корзина {count > 0 ? `(${count})` : ""}
            </NavLink>
            {user ? (
              <>
                <NavLink to="/profile" className="mobile-menu__link" onClick={close}>
                  Профиль
                </NavLink>
                <button className="mobile-menu__link mobile-menu__link--btn" onClick={handleLogout}>
                  Выйти
                </button>
              </>
            ) : (
              <NavLink to="/login" className="mobile-menu__link" onClick={close}>
                Войти
              </NavLink>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

function HeartIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 20s-7-4.35-9.5-8.5C.8 8.2 2 4.5 5.6 4.1c2-.2 3.6.9 4.4 2.4.8-1.5 2.4-2.6 4.4-2.4C18 4.5 19.2 8.2 21.5 11.5 19 15.65 12 20 12 20z" />
    </svg>
  );
}
function CartIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 4h2l2.4 12.2a2 2 0 0 0 2 1.6h7.2a2 2 0 0 0 2-1.6L20 8H6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="9.5" cy="21" r="1.4" />
      <circle cx="17.5" cy="21" r="1.4" />
    </svg>
  );
}
