export default function Contacts() {
  return (
    <div className="container static-page">
      <h1>Контакты</h1>
      <p>Свяжитесь с нами любым удобным способом — ответим в течение рабочего дня.</p>

      <div className="contact-grid">
        <div className="contact-item">
          <div className="contact-item__icon">✉</div>
          <div>
            <h4>Почта</h4>
            <p>support@market-shop.example</p>
          </div>
        </div>
        <div className="contact-item">
          <div className="contact-item__icon">☎</div>
          <div>
            <h4>Телефон</h4>
            <p>+7 (700) 123-45-67</p>
          </div>
        </div>
        <div className="contact-item">
          <div className="contact-item__icon">⌂</div>
          <div>
            <h4>Адрес</h4>
            <p>Бишкек, ул. Примерная, 12</p>
          </div>
        </div>
        <div className="contact-item">
          <div className="contact-item__icon">◷</div>
          <div>
            <h4>Часы работы</h4>
            <p>Пн–Сб, 9:00–19:00</p>
          </div>
        </div>
      </div>
    </div>
  );
}
