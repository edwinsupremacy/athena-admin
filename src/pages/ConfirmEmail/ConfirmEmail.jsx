import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { confirmEmail, resendConfirmation } from "../../api/adminAuth";
import { errorMessage } from "../../utils/errorMessage";
import "../Login/AdminLogin.css";

const ConfirmEmail = () => {
  const [params] = useSearchParams();   // reads userId and code from the link
  const [state, setState] = useState({ busy: true, message: "", ok: false });
  const [email, setEmail] = useState("");
  const sent = useRef(false);           // stops a double call during development

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    confirmEmail(params.get("userId") ?? "", params.get("code") ?? "")
      .then((message) => setState({ busy: false, message, ok: true }))
      .catch((err) => setState({ busy: false, message: errorMessage(err, "Could not confirm."), ok: false }));
  }, [params]);

  const resend = async (event) => {
    event.preventDefault();             // stops the page reloading
    try {
      const message = await resendConfirmation(email);
      setState((s) => ({ ...s, message }));
    } catch (err) {
      setState((s) => ({ ...s, message: errorMessage(err, "Could not send.") }));
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <h1 className="admin-login-heading">Email confirmation</h1>
        <p className="admin-login-subheading">{state.busy ? "Confirming..." : state.message}</p>
        {!state.busy && !state.ok && (
          <form onSubmit={resend}>
            <div className="form-group">
              <label htmlFor="resend">Your email</label>
              <input id="resend" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <button type="submit" className="admin-login-btn">Send a new link</button>
          </form>
        )}
        <p className="admin-auth-footer"><Link to="/login">Go to sign in</Link></p>
      </div>
    </div>
  );
};

export default ConfirmEmail;