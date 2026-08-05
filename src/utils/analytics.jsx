// Aggregation helpers for the Analytics tab. Everything here is derived
// client-side from the same order list the Orders page already fetches via
// getAllOrders() — there's no separate analytics endpoint on the backend.

const monthKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

const monthLabel = (key) => {
  const [year, month] = key.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString("en-KE", { month: "short", year: "numeric" });
};

/** Builds an empty per-month bucket. */
const emptyBucket = () => ({
  revenue: 0,
  orderCount: 0,
  paidCount: 0,
  pendingCount: 0,
  failedCount: 0,
  cancelledCount: 0,
  productTotals: new Map(), // name -> { quantity, revenue }
});

/**
 * Groups raw orders into per-month buckets keyed by "YYYY-MM".
 * Revenue and product totals only count Paid orders, since Pending/Failed/
 * Cancelled orders never actually converted to a completed sale.
 */
export function buildMonthlyBuckets(orders) {
  const buckets = new Map();

  for (const order of orders) {
    const created = new Date(order.createdAt);
    if (Number.isNaN(created.getTime())) continue;

    const key = monthKey(created);
    if (!buckets.has(key)) buckets.set(key, emptyBucket());
    const bucket = buckets.get(key);

    bucket.orderCount += 1;

    const status = (order.status || "").toLowerCase();
    if (status === "paid") bucket.paidCount += 1;
    else if (status === "pending") bucket.pendingCount += 1;
    else if (status === "failed") bucket.failedCount += 1;
    else if (status === "cancelled") bucket.cancelledCount += 1;

    if (status === "paid") {
      bucket.revenue += Number(order.totalPrice) || 0;

      for (const orderItem of order.orderItems || []) {
        const name = orderItem.item?.name || "Unknown item";
        const quantity = Number(orderItem.quantity) || 0;
        const revenue = (Number(orderItem.priceAtPurchase) || 0) * quantity;
        const existing = bucket.productTotals.get(name) || { quantity: 0, revenue: 0 };
        existing.quantity += quantity;
        existing.revenue += revenue;
        bucket.productTotals.set(name, existing);
      }
    }
  }

  return buckets;
}

/** Returns the last `count` month keys ending at (and including) `today`, oldest first. */
export function recentMonthKeys(today, count) {
  const keys = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
    keys.push(monthKey(date));
  }
  return keys;
}

export function getBucket(buckets, key) {
  return buckets.get(key) || emptyBucket();
}

export function formatMonthLabel(key) {
  return monthLabel(key);
}

export function currentMonthKey(today = new Date()) {
  return monthKey(today);
}

/** Top N products by quantity sold within a single bucket. */
export function topProducts(bucket, limit = 5) {
  return Array.from(bucket.productTotals.entries())
    .map(([name, totals]) => ({ name, ...totals }))
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, limit);
}