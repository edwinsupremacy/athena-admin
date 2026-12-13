import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, X, MailCheck } from "lucide-react";
import { useAdminAuth } from "../../context/AdminAuthContext";
import logo from "../../assets/logo.png";
import "../Login/AdminLogin.css";
import "./AdminRegister.css";
import { resendConfirmation } from "../../api/adminAuth";
import { errorMessage } from "../../utils/errorMessage";

const emptyForm = {
  firstName: "",
  secondName: "",
  userName: "",
  email: "",
  phoneNumber: "",
  password: "",
  confirmPassword: "",
};

const passwordRules = [
  { label: "At least 6 characters", test: (value) => value.length >= 6 },
  { label: "One uppercase letter", test: (value) => /[A-Z]/.test(value) },
  { label: "One lowercase letter", test: (value) => /[a-z]/.test(value) },
  { label: "One number", test: (value) => /\d/.test(value) },
  { label: "One special character", test: (value) => /[^A-Za-z0-9]/.test(value) },
];

const AdminRegister = () => {
  const { register, loading, error } = useAdminAuth();
  const [form, setForm] = useState(emptyForm);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [done, setDone] = useState(null);
  const [note, setNote] = useState("")
  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const passwordValid = passwordRules.every((rule) => rule.test(form.password));
  const passwordsMatch = form.confirmPassword.length > 0 && form.password === form.confirmPassword;
  const canSubmit = passwordValid && passwordsMatch && !loading;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canSubmit) return;

    const result = await register(form);
    if (result) setDone(result);
  };

   const resend = async () => {
    try { setNote(await resendConfirmation(done.email)); }
    catch (err) { setNote(errorMessage(err, "Could not resend. Try again.")); }
  };

  if (done) {   
    return (
      <div className="admin-login-page">
        <div className="admin-login-card">
          <MailCheck className="auth-icon" size={48} />
          <h1 className="admin-login-heading">Check your email</h1>
          <p className="admin-login-subheading">{done.message} ({done.email})</p>
          {note && <p className="admin-login-subheading">{note}</p>}
          <button type="button" className="admin-login-btn" onClick={resend}>Resend email</button>
          <p className="admin-auth-footer"><Link to="/login">Back to sign in</Link></p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-login-page">
      <form className="admin-login-card admin-register-card" onSubmit={handleSubmit}>
        <img src={logo} alt="Athena" className="admin-login-logo" />
        <h1 className="admin-login-heading">Create admin account</h1>
        <p className="admin-login-subheading">Athena admin is limited to two accounts</p>

        {error && <div className="admin-login-error">{error}</div>}

        <div className="admin-register-row">
          <div className="form-group">
            <label htmlFor="firstName">
              First name<span className="required">*</span>
            </label>
            <input id="firstName" name="firstName" type="text" value={form.firstName} onChange={handleChange} required autoComplete="given-name" />
          </div>
          <div className="form-group">
            <label htmlFor="secondName">
              Second name<span className="required">*</span>
            </label>
            <input id="secondName" name="secondName" type="text" value={form.secondName} onChange={handleChange} required autoComplete="family-name" />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="userName">
            Username<span className="required">*</span>
          </label>
          <input id="userName" name="userName" type="text" value={form.userName} onChange={handleChange} required autoComplete="username" />
        </div>

        <div className="admin-register-row">
          <div className="form-group">
            <label htmlFor="email">
              Email<span className="required">*</span>
            </label>
            <input id="email" name="email" type="email" value={form.email} onChange={handleChange} required autoComplete="email" />
          </div>
          <div className="form-group">
            <label htmlFor="phoneNumber">
              Phone number<span className="required">*</span>
            </label>
            <input id="phoneNumber" name="phoneNumber" type="tel" value={form.phoneNumber} onChange={handleChange} required autoComplete="tel" />
          </div>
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
            onFocus={() => setPasswordTouched(true)}
            required
            autoComplete="new-password"
          />
          {passwordTouched && (
            <ul className="password-checklist">
              {passwordRules.map((rule) => {
                const met = rule.test(form.password);
                return (
                  <li key={rule.label} className={met ? "rule-met" : "rule-unmet"}>
                    {met ? <Check size={13} /> : <X size={13} />}
                    {rule.label}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="confirmPassword">
            Confirm password<span className="required">*</span>
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            value={form.confirmPassword}
            onChange={handleChange}
            required
            autoComplete="new-password"
          />
          {form.confirmPassword.length > 0 && !passwordsMatch && (
            <p className="field-hint field-hint-error">Passwords don't match</p>
          )}
        </div>

        <button type="submit" className="admin-login-btn" disabled={!canSubmit}>
          {loading ? "Creating account..." : "Create account"}
        </button>

        <p className="admin-auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </div>
  );
};

export default AdminRegister;