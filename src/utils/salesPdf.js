import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";

const money = (n) => `KSh ${Number(n).toLocaleString("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const BROWN = [90, 54, 35];

export function downloadSalesPdf(report) {
  const doc = new jsPDF();                                  // A4 page
  const width = doc.internal.pageSize.getWidth();
  doc.setFillColor(...BROWN).rect(0, 0, width, 30, "F");    // header band
  doc.setTextColor(255).setFontSize(18).text("Athena - Monthly Sales Report", 14, 14);
  doc.setFontSize(10).text(`${report.month} | Generated ${report.generatedAt}`, 14, 22);
  const base = { headStyles: { fillColor: BROWN }, styles: { fontSize: 9 } };

  autoTable(doc, { ...base, startY: 38,                     // summary
    head: [["Revenue", "Paid orders", "Items sold", "Average order"]],
    body: [[money(report.revenue), report.orderCount, report.itemsSold,
      money(report.orderCount ? report.revenue / report.orderCount : 0)]] });
  autoTable(doc, { ...base, startY: doc.lastAutoTable.finalY + 8,   // per product
    head: [["Product", "Quantity", "Revenue"]],
    body: report.products.length ? report.products.map((p) => [p.name, p.quantity, money(p.revenue)]) : [["No sales", "-", "-"]] });
  autoTable(doc, { ...base, startY: doc.lastAutoTable.finalY + 8,   // each order
    head: [["Date", "Order", "Customer", "M-Pesa receipt", "Total"]],
    body: report.orders.map((o) => [o.date, o.orderReference, o.customer, o.receipt, money(o.totalPrice)]),
    foot: [["", "", "", "Total", money(report.revenue)]], showFoot: "lastPage",
    footStyles: { fillColor: [241, 224, 189], textColor: 20 } });

  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i += 1) {                     // page numbers
    doc.setPage(i).setFontSize(8).setTextColor(120);
    doc.text(`Page ${i} of ${pages}`, width - 14, doc.internal.pageSize.getHeight() - 8, { align: "right" });
  }
  doc.save(`athena-sales-${report.monthKey}.pdf`);
}