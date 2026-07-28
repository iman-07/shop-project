export function Loader({ label = "Загрузка…" }) {
  return (
    <div className="state-block">
      <span className="spinner" aria-hidden="true" />
      <p>{label}</p>
    </div>
  );
}

export function EmptyState({ title = "Пока пусто", subtitle, action }) {
  return (
    <div className="state-block state-block--empty">
      <div className="state-block__icon">◌</div>
      <h3>{title}</h3>
      {subtitle && <p>{subtitle}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ message = "Не удалось загрузить данные" }) {
  return (
    <div className="state-block state-block--error">
      <div className="state-block__icon">!</div>
      <p>{message}</p>
    </div>
  );
}
