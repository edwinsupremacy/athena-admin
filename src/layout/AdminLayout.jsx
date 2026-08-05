import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, Package, ClipboardList, BarChart3, UserCircle, LogOut, Menu, X } from "lucide-react";
import { useAdminAuth } from "../context/AdminAuthContext";
import { useFocusTrap } from "../hooks/useFocusTrap";
import logo from "../assets/logo.png";
import "./AdminLayout.css";

const navItems = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/products", label: "Products", icon: Package },
  { to: "/orders", label: "Orders", icon: ClipboardList },
  { to: "/account", label: "Account", icon: UserCircle },
];

const AdminLayout = () => {
  const { admin, logout } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const drawerRef = useRef(null);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  // Close the drawer any time the route changes, so navigating never leaves
  // it open underneath the next page.
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // Lock body scroll while the drawer is open and let Escape close it,
  // matching the pattern used by the storefront's mobile nav.
  useEffect(() => {
    if (!menuOpen) return;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  useFocusTrap(drawerRef, menuOpen);

  return (
    <div className="admin-shell">
      <div className="admin-topbar">
        <div className="admin-topbar-left">
          <button
            type="button"
            className="admin-menu-toggle"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
          <div className="admin-topbar-brand">
            <img src={logo} alt="Athena" className="admin-topbar-logo" />
            <span>Athena admin</span>
          </div>
        </div>
        <div className="admin-topbar-user">
          <span className="admin-topbar-username">{admin?.firstName} {admin?.secondName}</span>
          <button type="button" className="logout-btn" onClick={handleLogout}>
            <LogOut size={16} /> <span className="logout-btn-label">Log out</span>
          </button>
        </div>
      </div>

      <div className="admin-body">
        <nav className="admin-sidebar" aria-label="Main navigation">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `admin-nav-link ${isActive ? "admin-nav-link-active" : ""}`}>
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div
          className={`admin-nav-backdrop ${menuOpen ? "open" : ""}`}
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />

        <nav
          className={`admin-mobile-drawer ${menuOpen ? "open" : ""}`}
          aria-label="Main navigation"
          ref={drawerRef}
          tabIndex={-1}
        >
          <div className="admin-drawer-header">
            <div className="admin-topbar-brand">
              <img src={logo} alt="Athena" className="admin-topbar-logo" />
              <span>Athena admin</span>
            </div>
            <button type="button" className="admin-drawer-close" aria-label="Close menu" onClick={() => setMenuOpen(false)}>
              <X size={20} />
            </button>
          </div>

          <p className="admin-drawer-user">{admin?.firstName} {admin?.secondName}</p>

          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `admin-nav-link ${isActive ? "admin-nav-link-active" : ""}`}>
              <Icon size={18} />
              {label}
            </NavLink>
          ))}

          <button type="button" className="admin-drawer-logout" onClick={handleLogout}>
            <LogOut size={18} /> Log out
          </button>
        </nav>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;