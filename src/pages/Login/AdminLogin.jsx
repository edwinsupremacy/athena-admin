import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAdminAuth } from "../../context/AdminAuthContext";
import logo from "../../assets/logo.png";
import "./AdminLogin.css";

const AdminLogin = () => {
  const { login, loading, error } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({
    userNameOrEmailorPhone: "",
    password: "",
  });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const success = await login(form);

    if (success) {
      navigate(location.state?.from?.pathname ?? "/", { replace: true });
    }
  };
  return (
    <div className="admin-login-page">
      <form className="admin-login-card" onSubmit={handleSubmit}>
        <img src={logo} alt="Athena" className="admin-login-logo" />
        <h1 className="admin-login-heading">Admin sign in</h1>
        <p className="admin-login-subheading">Manage products and orders</p>

        {error && <div className="admin-login-error">{error}</div>}
        {error.includes?.("confirm your email") && (
          <p className="admin-auth-footer">
            <Link to="/confirm-email">Send me a new confirmation link</Link>
          </p>
        )}
        <div className="form-group">
          <label htmlFor="userNameOrEmailorPhone">
            Username, email or phone<span className="required">*</span>
          </label>
          <input
            id="userNameOrEmailorPhone"
            name="userNameOrEmailorPhone"
            type="text"
            value={form.userNameOrEmailorPhone}
            onChange={handleChange}
            required
            autoComplete="username"
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">
            Password<span className="required">*</span>
          </label>
          <input
            id="password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            required
            autoComplete="current-password"
          />
        </div>

        <button type="submit" className="admin-login-btn" disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
        </button>

        <p className="admin-auth-footer">
          Need an account? <Link to="/register">Register</Link>
        </p>
      </form>
    </div>
  );
};

export default AdminLogin;
