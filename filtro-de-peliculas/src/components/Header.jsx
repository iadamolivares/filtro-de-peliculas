import { useContext } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const BrandIcon = () => (
  <svg className="brand-icon" viewBox="0 0 64 64" aria-hidden="true">
    <rect x="6" y="24" width="52" height="34" rx="5" fill="#e50914" />
    <path d="M6 14.5 54.5 6l1.7 9.6L7.7 24.1z" fill="#f5c518" />
    <path
      d="m14 13.1 6.4 8.4M27 10.8l6.4 8.4M40 8.5l6.4 8.4"
      stroke="#0a0708"
      strokeWidth="4"
      strokeLinecap="round"
    />
    <path d="M26 33v16l13-8z" fill="#fff" />
  </svg>
);

const Header = () => {
  const { token, logoutUser } = useContext(AuthContext);

  const navigate = useNavigate()

  const handleLogout = () => {
    logoutUser()
    navigate("/login")
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to={token ? "/" : "/login"} className="brand" aria-label="Filtro de Películas, inicio">
          <BrandIcon />
          <span className="brand-name">
            Filtro de <span>Películas</span>
          </span>
        </Link>
        <nav>
          <ul>
            {!token && (
              <li>
                <NavLink to={"/login"} className="nav-link">Iniciar sesión</NavLink>
              </li>
            )}
            {token && (
              <>
                <li>
                  <NavLink to={"/"} end className="nav-link">Mi cartelera</NavLink>
                </li>
                <li>
                  <button className="btn btn-ghost" onClick={handleLogout}>Cerrar sesión</button>
                </li>
              </>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
};

export { Header };
