
import { useState } from "react";
import {
  Navigate,
  Outlet,
  NavLink,
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  Gem,
  LayoutDashboard,
  Package,
  ShoppingBag,
  LogOut,
  Menu,
  X,
  Moon,
  Sun,
  UserRound,
  ArrowRight,
  ChevronRight,
  Sparkles,
} from "lucide-react";

import "./AdminLayout.css";

const menuItems = [
  { name: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Products", path: "/admin/products", icon: Package },
  { name: "Orders", path: "/admin/orders", icon: ShoppingBag },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const token =
    sessionStorage.getItem("jc_admin_token") ||
    localStorage.getItem("jc_admin_token");

  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }

  const activePage =
    menuItems.find((item) => location.pathname.startsWith(item.path))?.name ||
    "Dashboard";

  function logout() {
    sessionStorage.removeItem("jc_admin_token");
    localStorage.removeItem("jc_admin_token");
    sessionStorage.removeItem("jc_admin");
    navigate("/admin/login", { replace: true });
  }

  return (
    <div className={`jc-admin-layout ${darkMode ? "jc-admin-dark" : ""}`}>

      {sidebarOpen && (
        <button
          className="jc-admin-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        />
      )}

      <aside
        className={`jc-admin-sidebar ${
          sidebarOpen ? "jc-admin-sidebar-open" : ""
        }`}
      >
        <div className="jc-admin-brand">
          <div className="jc-admin-brand-icon">
            <Gem size={25} strokeWidth={1.5} />
          </div>

          <div className="jc-admin-brand-text">
            <strong>MITHI FASHION</strong>
            <span>MANAGEMENT STUDIO</span>
          </div>

          <button
            className="jc-admin-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="jc-admin-sidebar-divider" />

        <div className="jc-admin-menu-label">WORKSPACE</div>

        <nav className="jc-admin-navigation">
          {menuItems.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `jc-admin-nav-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} strokeWidth={1.7} />
              <span>{name}</span>
              <ChevronRight className="jc-admin-nav-arrow" size={15} />
            </NavLink>
          ))}
        </nav>

        <div className="jc-admin-sidebar-promo">
          <Sparkles size={19} />
          <strong>Luxury Fashion</strong>
          <p>Manage your fashion business with elegance.</p>
        </div>

        <div className="jc-admin-sidebar-bottom">
          <button
            className="jc-admin-theme"
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            <span>{darkMode ? "Light Appearance" : "Dark Appearance"}</span>
          </button>

          <div className="jc-admin-profile">
            <div className="jc-admin-avatar">
              <UserRound size={20} />
            </div>

            <div className="jc-admin-profile-info">
              <strong>Administrator</strong>
              <span>Admin Account</span>
            </div>

            <span className="jc-admin-online-dot" />
          </div>

          <button className="jc-admin-logout" onClick={logout}>
            <LogOut size={18} />
            <span>Sign Out</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </aside>

      <main className="jc-admin-main">

        <header className="jc-admin-topbar">
          <div className="jc-admin-topbar-left">
            <button
              className="jc-admin-menu-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <div className="jc-admin-breadcrumb">
                ADMINISTRATION <ChevronRight size={13} /> {activePage.toUpperCase()}
              </div>
              <h2>{activePage}</h2>
            </div>
          </div>

          <div className="jc-admin-topbar-right">
            <div className="jc-admin-date-label">
              <span className="jc-admin-status-dot" />
              Store Management
            </div>

            <div className="jc-admin-topbar-avatar">
              <UserRound size={19} />
            </div>
          </div>
        </header>

        <div className="jc-admin-page-content">
          <Outlet />
        </div>

        <footer className="jc-admin-footer">
          <span>© {new Date().getFullYear()} Mithi Fashion</span>
          <span>Crafted with elegance <Gem size={13} /></span>
        </footer>

      </main>
    </div>
  );
}
