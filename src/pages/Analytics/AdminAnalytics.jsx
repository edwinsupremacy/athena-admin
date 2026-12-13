import { useEffect, useMemo, useState } from "react";
import { Loading, ErrorState } from "../../components/Status/Status";
import { Bar, Doughnut } from "react-chartjs-2";
import { Loading, ErrorState } from "../../components/Status/Status";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import {
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  ShoppingBag,
  CheckCircle2,
  Clock3,
  Download,
} from "lucide-react";
import { getMonthlySales } from "../../api/reports";
import { errorMessage } from "../../utils/errorMessage";
import { getAllOrders } from "../../api/adminOrders";
import {
  buildMonthlyBuckets,
  recentMonthKeys,
  getBucket,
  formatMonthLabel,
  currentMonthKey,
  topProducts,
} from "../../utils/analytics";
import "./AdminAnalytics.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
);

const TREND_MONTHS = 6;
const currency = (value) =>
  `Ksh ${Number(value || 0).toLocaleString("en-KE", { maximumFractionDigits: 0 })}`;

const AdminAnalytics = () => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedMonth, setSelectedMonth] = useState(currentMonthKey());
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");

  useEffect(() => {
    getAllOrders()
      .then(setOrders)
      .catch((requestError) => {
        setOrders([]);
        if (requestError.response?.status !== 404)
          setError(errorMessage(requestError, "text") || "Unable to load analytics.");
      })
      .finally(() => setIsLoading(false));
  }, []);
  const downloadPdf = async () => {
    setExporting(true);
    setExportError("");

    try {
      const report = await getMonthlySales(selectedMonth);
      const { downloadSalesPdf } = await import("../../utils/salesPdf");
      downloadSalesPdf(report);
    } catch (e) {
      setExportError(errorMessage(e, "Could not create the PDF."));
    } finally {
      setExporting(false);
    }
  };
  const buckets = useMemo(() => buildMonthlyBuckets(orders), [orders]);

  const trendKeys = useMemo(
    () => recentMonthKeys(new Date(), TREND_MONTHS),
    [],
  );
  const earliestSelectable = trendKeys[0];
  const latestSelectable = currentMonthKey();

  const canGoPrev = selectedMonth > earliestSelectable;
  const canGoNext = selectedMonth < latestSelectable;

  const goToMonth = (direction) => {
    // Walk to the neighbouring calendar month rather than trusting the
    // trend window's index, so navigation still works if a user somehow
    // lands outside the visible 6-month range.
    const [year, month] = selectedMonth.split("-").map(Number);
    const next = new Date(year, month - 1 + direction, 1);
    const key = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}`;
    if (key < earliestSelectable || key > latestSelectable) return;
    setSelectedMonth(key);
  };

  const selectedBucket = getBucket(buckets, selectedMonth);
  const avgOrderValue =
    selectedBucket.paidCount > 0
      ? selectedBucket.revenue / selectedBucket.paidCount
      : 0;
  const products = topProducts(selectedBucket, 5);
  const maxProductQty = Math.max(
    1,
    ...products.map((product) => product.quantity),
  );

  const trendData = {
    labels: trendKeys.map(formatMonthLabel),
    datasets: [
      {
        label: "Revenue",
        data: trendKeys.map((key) => getBucket(buckets, key).revenue),
        backgroundColor: trendKeys.map((key) =>
          key === selectedMonth ? "#000000" : "#d8d8d8",
        ),
        borderRadius: 4,
        maxBarThickness: 48,
      },
    ],
  };

  const trendOptions = {
    responsive: true,
    maintainAspectRatio: false,
    onClick: (_event, elements) => {
      if (elements.length > 0) setSelectedMonth(trendKeys[elements[0].index]);
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => currency(context.parsed.y),
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { callback: (value) => currency(value) },
        grid: { color: "#f0f0f0" },
      },
      x: { grid: { display: false } },
    },
  };

  const statusData = {
    labels: ["Paid", "Pending", "Failed", "Cancelled"],
    datasets: [
      {
        data: [
          selectedBucket.paidCount,
          selectedBucket.pendingCount,
          selectedBucket.failedCount,
          selectedBucket.cancelledCount,
        ],
        backgroundColor: ["#0a6b34", "#e3a008", "#c00000", "#999999"],
        borderWidth: 0,
      },
    ],
  };

  const statusOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "68%",
    plugins: {
      legend: {
        position: "bottom",
        labels: { boxWidth: 10, font: { size: 12 } },
      },
    },
  };

  const hasStatusData = selectedBucket.orderCount > 0;

  return (
    <div className="admin-analytics">
      <div className="admin-analytics-header">
        <div>
          <h1 className="page-heading">Analytics</h1>
          <p className="page-subheading">
            Revenue and sales performance by month
          </p>
        </div>
        <button
          type="button"
          className="primary-btn"
          onClick={downloadPdf}
          disabled={exporting}
        >
          <Download size={16} />
          {exporting ? "Preparing..." : "Download PDF"}
        </button>
        <div className="analytics-month-nav">
          <button
            type="button"
            onClick={() => goToMonth(-1)}
            disabled={!canGoPrev}
            aria-label="Previous month"
          >
            <ChevronLeft size={18} />
          </button>
          <span>{formatMonthLabel(selectedMonth)}</span>
          <button
            type="button"
            onClick={() => goToMonth(1)}
            disabled={!canGoNext}
            aria-label="Next month"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      {exportError && (
        <p role="alert" style={{ color: "#c00" }}>
          {exportError}
        </p>
      )}
      {isLoading ? (
        <Loading label="Loading ..." />
      ) : error ? (
        <ErrorState message={error} />
      ) : (
        <>
          <div className="analytics-stat-cards">
            <div className="analytics-stat-card">
              <div className="analytics-stat-icon analytics-icon-revenue">
                <TrendingUp size={18} />
              </div>
              <div>
                <p className="stat-label">Revenue</p>
                <p className="stat-value">{currency(selectedBucket.revenue)}</p>
              </div>
            </div>
            <div className="analytics-stat-card">
              <div className="analytics-stat-icon analytics-icon-orders">
                <ShoppingBag size={18} />
              </div>
              <div>
                <p className="stat-label">Orders</p>
                <p className="stat-value">{selectedBucket.orderCount}</p>
              </div>
            </div>
            <div className="analytics-stat-card">
              <div className="analytics-stat-icon analytics-icon-paid">
                <CheckCircle2 size={18} />
              </div>
              <div>
                <p className="stat-label">Paid</p>
                <p className="stat-value">{selectedBucket.paidCount}</p>
              </div>
            </div>
            <div className="analytics-stat-card">
              <div className="analytics-stat-icon analytics-icon-pending">
                <Clock3 size={18} />
              </div>
              <div>
                <p className="stat-label">Avg order value</p>
                <p className="stat-value">{currency(avgOrderValue)}</p>
              </div>
            </div>
          </div>

          <div className="analytics-charts-row">
            <div className="analytics-panel analytics-trend-panel">
              <h2 className="section-heading">
                Revenue trend — last {TREND_MONTHS} months
              </h2>
              <div className="analytics-chart-wrap analytics-chart-tall">
                <Bar data={trendData} options={trendOptions} />
              </div>
            </div>

            <div className="analytics-panel">
              <h2 className="section-heading">
                Orders by status — {formatMonthLabel(selectedMonth)}
              </h2>
              {hasStatusData ? (
                <div className="analytics-chart-wrap analytics-chart-tall">
                  <Doughnut data={statusData} options={statusOptions} />
                </div>
              ) : (
                <p className="grid-status">No orders in this month yet.</p>
              )}
            </div>
          </div>

          <div className="analytics-panel">
            <h2 className="section-heading">
              Top products — {formatMonthLabel(selectedMonth)}
            </h2>
            {products.length === 0 ? (
              <p className="grid-status">No paid orders in this month yet.</p>
            ) : (
              <div className="top-products-list">
                {products.map((product) => (
                  <div className="top-product-row" key={product.name}>
                    <div className="top-product-info">
                      <span className="top-product-name">{product.name}</span>
                      <span className="top-product-meta">
                        {product.quantity} sold · {currency(product.revenue)}
                      </span>
                    </div>
                    <div className="top-product-bar-track">
                      <div
                        className="top-product-bar-fill"
                        style={{
                          width: `${(product.quantity / maxProductQty) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default AdminAnalytics;
