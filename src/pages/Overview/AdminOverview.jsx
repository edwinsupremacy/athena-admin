import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllOrders } from "../../api/adminOrders";
import "./AdminOverview.css";
import { Loading, ErrorState } from "../../components/Status/Status";

const AdminOverview = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getAllOrders()
      .then(setOrders)
      .catch((requestError) => {
        setOrders([]);
        if (requestError.response?.status !== 404) setError(errorMessage(requestError, "text") || "Unable to load orders.");
      })
      .finally(() => setIsLoading(false));
  }, []);

  const stats = useMemo(() => {
    const paid = orders.filter((o) => o.status === "Paid");
    const pending = orders.filter((o) => o.status === "Pending");
    const revenue = paid.reduce((sum, o) => sum + Number(o.totalPrice), 0);
    return { total: orders.length, paid: paid.length, pending: pending.length, revenue };
  }, [orders]);

  const recentOrders = useMemo(
    () => [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5),
    [orders],
  );

  return (
    <div className="admin-overview">
      <h1 className="page-heading">Overview</h1>
      <p className="page-subheading">A snapshot of your store</p>

      {isLoading ? (
        <p className="grid-status">Loading...</p>
      ) : error ? (
        <ErrorState message={error} />
      ) : (
        <>
          <div className="stat-cards">
            <div className="stat-card">
              <span className="stat-label">Total orders</span>
              <span className="stat-value">{stats.total}</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Pending</span>
              <span className="stat-value">{stats.pending}</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Paid</span>
              <span className="stat-value">{stats.paid}</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Revenue (paid)</span>
              <span className="stat-value">Ksh {stats.revenue.toLocaleString("en-KE")}</span>
            </div>
          </div>

          <h2 className="section-heading">Recent orders</h2>
          {recentOrders.length === 0 ? (
            <p className="grid-status">No orders yet.</p>
          ) : (
            <div className="orders-table">
              <div className="orders-table-header">
                <span>Reference</span>
                <span>Customer</span>
                <span>Total</span>
                <span>Status</span>
                <span>Date</span>
              </div>
              {recentOrders.map((order) => (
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
        </>
      )}
    </div>
  );
};

export default AdminOverview;
