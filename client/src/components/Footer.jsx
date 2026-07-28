import { Link } from "react-router-dom";

const socials = [
  { name: "Telegram", href: "https://t.me/", icon: "TG" },
  { name: "Instagram", href: "https://instagram.com/", icon: "IG" },
  { name: "VKontakte", href: "https://vk.com/", icon: "VK" },
  { name: "WhatsApp", href: "https://wa.me/", icon: "WA" },
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div className="site-footer__col">
          <div className="brand">
            <span className="brand__mark">M</span>
            <span className="brand__word">Маркет</span>
          </div>
          <p className="site-footer__tagline">
            Товары, которые заслуживают внимания. Быстрая доставка, честные цены.
          </p>
        </div>

        <div className="site-footer__col">
          <h4>Навигация</h4>
          <ul>
            <li><Link to="/catalog">Каталог</Link></li>
            <li><Link to="/about">О нас</Link></li>
            <li><Link to="/contacts">Контакты</Link></li>
          </ul>
        </div>

        <div className="site-footer__col">
          <h4>Аккаунт</h4>
          <ul>
            <li><Link to="/profile">Профиль</Link></li>
            <li><Link to="/favorites">Избранное</Link></li>
            <li><Link to="/cart">Корзина</Link></li>
          </ul>
        </div>

        <div className="site-footer__col">
          <h4>Мы в соцсетях</h4>
          <div className="social-row">
            {socials.map((s) => (
              <a
                key={s.name}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="social-chip"
                aria-label={s.name}
                title={s.name}
              >
                {s.icon}
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="site-footer__bottom container">
        <span>© {new Date().getFullYear()} Маркет. Все права защищены.</span>
      </div>
    </footer>
  );
}
