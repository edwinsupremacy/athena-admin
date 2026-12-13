import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllOrders } from "../../api/adminOrders";
import "./AdminOrders.css";
import { Loading, ErrorState } from "../../components/Status/Status";

const STATUSES = ["", "Pending", "Paid", "Failed", "Cancelled"];

const AdminOrders = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setIsLoading(true);
    getAllOrders()
      .then(setOrders)
      .catch((requestError) => {
        setOrders([]);
        if (requestError.response?.status !== 404) setError(errorMessage(requestError, "text") || "Unable to load orders.");
      })
      .finally(() => setIsLoading(false));
  }, []);

  const visibleOrders = useMemo(
    () => (status ? orders.filter((order) => order.status === status) : orders),
    [orders, status],
  );

  return (
    <div className="admin-orders">
      <h1 className="page-heading">Orders</h1>
      <p className="page-subheading">{visibleOrders.length} order{visibleOrders.length === 1 ? "" : "s"}</p>

      <div className="category-tabs">
        {STATUSES.map((value) => (
          <button
            key={value || "all"}
            type="button"
            className={`category-tab ${status === value ? "category-tab-active" : ""}`}
            onClick={() => setStatus(value)}
          >
            {value || "All"}
          </button>
        ))}
      </div>

      {isLoading ? (
        <Loading label="Loading ..." />
      ) : error ? (
        <ErrorState message={error} />
      ) : visibleOrders.length === 0 ? (
        <p className="grid-status">No orders found.</p>
      ) : (
        <div className="orders-table">
          <div className="orders-table-header">
            <span>Reference</span>
            <span>Customer</span>
            <span>Total</span>
            <span>Status</span>
            <span>Date</span>
          </div>
          {visibleOrders.map((order) => (
            <div className="orders-row" key={order.id} onClick={() => navigate(`/orders/${order.id}`)}>
              <span className="order-ref">{order.orderReference}</span>
              <span>{order.firstName} {order.secondName}</span>
              <span>Ksh {Number(order.totalPrice).toLocaleString("en-KE")}</span>
              <span><span className={`status-pill status-${order.status.toLowerCase()}`}>{order.status}</span></span>
              <span>{new Date(order.createdAt).toLocaleDateString("en-KE")}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
