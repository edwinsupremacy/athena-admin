import { TriangleAlert, Loader2 } from "lucide-react";
import "./Status.css";
export const Loading = ({ label = "Loading..." }) => (
  <div className="ui-loading" role="status"><Loader2 className="ui-spin" size={30} /><p>{label}</p></div>
);
export const ErrorState = ({ message }) => (
  <div className="ui-error" role="alert">
    <TriangleAlert size={28} /><h2>Something went wrong</h2><p>{message}</p>
    <button type="button" className="secondary-btn" onClick={() => window.location.reload()}>Try again</button>
  </div>
);