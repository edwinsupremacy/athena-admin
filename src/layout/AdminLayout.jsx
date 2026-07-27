import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, Package, ClipboardList, UserCircle, LogOut } from "lucide-react";
import { useAdminAuth } from "../context/AdminAuthContext";
import logo from "../assets/logo.png";
import "./AdminLayout.css";

const navItems = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/products", label: "Products", icon: Package },
  { to: "/orders", label: "Orders", icon: ClipboardList },
  { to: "/account", label: "Account", icon: UserCircle },
];

const AdminLayout = () => {
  const { admin, logout } = useAdminAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="admin-shell">
      <div className="admin-topbar">
        <div className="admin-topbar-brand">
          <img src={logo} alt="Athena" className="admin-topbar-logo" />
          <span>Athena admin</span>
        </div>
        <div className="admin-topbar-user">
          <span>{admin?.firstName} {admin?.secondName}</span>
          <button type="button" className="logout-btn" onClick={handleLogout}>
            <LogOut size={16} /> Log out
          </button>
        </div>
      </div>

      <div className="admin-body">
        <nav className="admin-sidebar">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `admin-nav-link ${isActive ? "admin-nav-link-active" : ""}`}>
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
