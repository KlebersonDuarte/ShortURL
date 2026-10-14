import "./style.css";

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="logo">
        <span className="logo-icon">↗</span>
        ShortURL
      </div>

      <div className="nav-links">
        <a href="#inicio">Início</a>
      </div>
    </nav>
  );
}