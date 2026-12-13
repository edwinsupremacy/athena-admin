import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { getOrderById, setOrderStage } from "../../api/adminOrders";
import "./OrderDetail.css";
import { Loading, ErrorState } from "../../components/Status/Status";

const OrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    setIsLoading(true);
    getOrderById(id)
      .then(setOrder)
      .catch(() => setError("Could not load this order."))
      .finally(() => setIsLoading(false));
  }, [id]);

  const changeStage = async (stage) => {
    try {
      await setOrderStage(order.id, stage);
      setOrder({ ...order, fulfillmentStage: stage });
      setNote("Saved");
    } catch {
      setNote("Could not save. Log out, sign in and try again.");
    }
  };
  if (isLoading)
    return (
      <div className="order-detail-page">
        <Loading label="Loading ..." />
      </div>
    );
  if (error || !order)
    return (
      <div className="order-detail-page">
        <ErrorState message={error} />
      </div>
    );

  const totalItems = (order.orderItems ?? []).reduce(
    (sum, oi) => sum + oi.quantity,
    0,
  );

  return (
    <div className="order-detail-page">
      <button
        type="button"
        className="back-link"
        onClick={() => navigate("/orders")}
      >
        <ArrowLeft size={16} /> Back to orders
      </button>

      <div className="order-detail-header">
        <div>
          <h1 className="page-heading">{order.orderReference}</h1>
          <p className="page-subheading">
            {new Date(order.createdAt).toLocaleString("en-KE")} &middot;{" "}
            {totalItems} item{totalItems === 1 ? "" : "s"}
          </p>
        </div>
        <span className={`status-pill status-${order.status.toLowerCase()}`}>
          {order.status}
        </span>
      </div>

      <div className="order-detail-layout">
        <div className="order-box">
          <h2 className="section-heading">Items</h2>
          {(order.orderItems ?? []).map((oi) => (
            <div className="order-item-row" key={oi.id}>
              {oi.item?.imageUrl && (
                <img
                  src={oi.item.imageUrl}
                  alt={oi.item?.name}
                  className="order-item-img"
                />
              )}
              <div className="order-item-info">
                <div className="order-item-name">{oi.item?.name ?? "Item"}</div>
                <div className="order-item-meta">
                  Size {oi.size} &middot; Qty {oi.quantity}
                </div>
              </div>
              <div className="order-item-price">
                Ksh {Number(oi.priceAtPurchase).toLocaleString("en-KE")}
              </div>
            </div>
          ))}
          <div className="order-item-row order-total-row">
            <span>Total</span>
            <span>Ksh {Number(order.totalPrice).toLocaleString("en-KE")}</span>
          </div>
        </div>

        <div className="order-box">
          <h2 className="section-heading">Customer</h2>
          <dl className="detail-list">
            <div>
              <dt>Name</dt>
              <dd>
                {order.firstName} {order.secondName}
              </dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>{order.phoneNumber}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{order.email || "—"}</dd>
            </div>
          </dl>

          <h2 className="section-heading">Fulfillment</h2>
          <dl className="detail-list">
            <div>
              <dt>Mode</dt>
              <dd>{order.modeOfCollection}</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{order.deliveryLocation || "—"}</dd>
            </div>
          </dl>

          <h2 className="section-heading">Payment</h2>
          <dl className="detail-list">
            <div>
              <dt>M-Pesa receipt</dt>
              <dd>{order.mpesaReceiptNumber || "—"}</dd>
            </div>
          </dl>
          {order.status === "Paid" && (
            <>
              <h2 className="section-heading">Delivery stage</h2>
              <select
                value={order.fulfillmentStage}
                onChange={(e) => changeStage(e.target.value)}
              >
                <option value="Received">Received</option>
                <option value="Packed">Packed</option>
                <option value="OnTheWay">On the way</option>
                <option value="Delivered">Delivered</option>
              </select>
              <p>{note}</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
