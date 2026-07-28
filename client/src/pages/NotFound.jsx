import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="container static-page" style={{ textAlign: "center" }}>
      <h1 style={{ fontSize: 64 }}>404</h1>
      <p style={{ margin: "0 auto 20px" }}>Такой страницы не существует, но каталог точно на месте.</p>
      <Link to="/" className="btn btn-primary btn-sm">На главную</Link>
    </div>
  );
}
