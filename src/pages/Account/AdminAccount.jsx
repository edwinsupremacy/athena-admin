import { useState } from "react";
import { useAdminAuth } from "../../context/AdminAuthContext";
import { deleteAdminAccount } from "../../api/adminAuth";
import "./AdminAccount.css";
import { Loading, ErrorState } from "../../components/Status/Status";

const AdminAccount = () => {
  const { admin, logout } = useAdminAuth();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async (event) => {
    event.preventDefault();
    setError("");
    setDeleting(true);
    try {
      await deleteAdminAccount(password);
      logout();
    } catch (requestError) {
      setError(errorMessage(requestError, "text") || "Could not delete account. Check your password.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="admin-account">
      <h1 className="page-heading">Account</h1>
      <p className="page-subheading">Your admin profile</p>

      <div className="order-box account-box">
        <dl className="detail-list">
          <div><dt>Name</dt><dd>{admin?.firstName} {admin?.secondName}</dd></div>
          <div><dt>Username</dt><dd>{admin?.userName}</dd></div>
          <div><dt>Email</dt><dd>{admin?.email}</dd></div>
          <div><dt>Phone</dt><dd>{admin?.phoneNumber}</dd></div>
          <div><dt>Role</dt><dd>{admin?.role || "Admin"}</dd></div>
        </dl>
      </div>

      <div className="order-box danger-zone">
        <h2 className="section-heading">Danger zone</h2>
        <p className="page-subheading">Deleting your account is permanent and cannot be undone.</p>

        {!confirmOpen ? (
          <button type="button" className="danger-btn" onClick={() => setConfirmOpen(true)}>
            Delete account
          </button>
        ) : (
          <form className="delete-confirm-form" onSubmit={handleDelete}>
            {error && <div className="admin-form-error">{error}</div>}
            <div className="form-group">
              <label htmlFor="confirm-password">Confirm your password<span className="required">*</span></label>
              <input
                id="confirm-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>
            <div className="delete-confirm-actions">
              <button type="button" className="secondary-btn" onClick={() => setConfirmOpen(false)}>Cancel</button>
              <button type="submit" className="danger-btn" disabled={deleting}>
                {deleting ? "Deleting..." : "Confirm delete"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default AdminAccount;
