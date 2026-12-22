import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { Order, StockLog } from "@/types/database";
import {
  computeCareOfLeaderboard,
  computeContributorLeaderboard,
  computeImpactStats,
} from "./data";

export type ReportType =
  | "phone"
  | "name"
  | "all_orders"
  | "care_of"
  | "leaderboard"
  | "financial";

function formatCurrency(amount: number): string {
  return `Rs. ${amount.toLocaleString("en-IN")}`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function downloadBlob(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function escapeCsv(val: string | number | null | undefined): string {
  const str = String(val ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function createStyledPdf(title: string, subtitle: string): jsPDF {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  // Olive green header banner
  doc.setFillColor(92, 115, 47);
  doc.rect(0, 0, 210, 30, "F");
  doc.setFillColor(232, 184, 56);
  doc.rect(0, 30, 210, 1.5, "F");

  doc.setTextColor(242, 201, 76);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("NOORUL HIDAYA CHAYAPPODI CHALLENGE 3.0", 14, 11);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.text(title, 14, 20);

  doc.setTextColor(203, 213, 225);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(`${subtitle} • Generated ${new Date().toLocaleString("en-IN")}`, 14, 26);

  return doc;
}

export function exportReportPdf(
  type: ReportType,
  orders: Order[],
  stockLogs: StockLog[]
) {
  const dateStamp = new Date().toISOString().slice(0, 10);

  if (type === "phone") {
    const map = new Map<
      string,
      { phone: string; names: Set<string>; orders: number; kg: number; amount: number }
    >();
    for (const o of orders) {
      const key = o.phone.trim();
      const entry = map.get(key) || {
        phone: key,
        names: new Set<string>(),
        orders: 0,
        kg: 0,
        amount: 0,
      };
      entry.names.add(o.name);
      entry.orders += 1;
      entry.kg += o.total_kg;
      entry.amount += o.total_amount;
      map.set(key, entry);
    }
    const rows = Array.from(map.values()).sort((a, b) =>
      a.phone.localeCompare(b.phone)
    );
    const doc = createStyledPdf(
      "Phone Number-wise Report",
      `Total Unique Numbers: ${rows.length}`
    );
    autoTable(doc, {
      startY: 38,
      head: [["#", "Phone Number", "Donor Name(s)", "Orders", "Total (kg)", "Total Amount"]],
      body: rows.map((r, i) => [
        i + 1,
        r.phone,
        Array.from(r.names).join(", "),
        r.orders,
        `${r.kg} kg`,
        formatCurrency(r.amount),
      ]),
      headStyles: { fillColor: [92, 115, 47], textColor: [255, 255, 255] },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      styles: { fontSize: 9 },
    });
    doc.save(`chayappodi-phone-report-${dateStamp}.pdf`);
    return;
  }

  if (type === "name") {
    const map = new Map<
      string,
      { name: string; phone: string; place: string; qty1: number; qtyHalf: number; kg: number; amount: number }
    >();
    for (const o of orders) {
      const key = `${o.name.trim().toLowerCase()}|${o.phone.trim()}`;
      const entry = map.get(key) || {
        name: o.name.trim(),
        phone: o.phone.trim(),
        place: o.place.trim(),
        qty1: 0,
        qtyHalf: 0,
        kg: 0,
        amount: 0,
      };
      entry.qty1 += o.qty_1kg;
      entry.qtyHalf += o.qty_half_kg;
      entry.kg += o.total_kg;
      entry.amount += o.total_amount;
      map.set(key, entry);
    }
    const rows = Array.from(map.values()).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
    const doc = createStyledPdf(
      "Name-wise Donor Report",
      `Total Contributors: ${rows.length}`
    );
    autoTable(doc, {
      startY: 38,
      head: [["#", "Donor Name", "Phone", "Place", "1kg", "0.5kg", "Total kg", "Amount"]],
      body: rows.map((r, i) => [
        i + 1,
        r.name,
        r.phone,
        r.place,
        r.qty1,
        r.qtyHalf,
        `${r.kg} kg`,
        formatCurrency(r.amount),
      ]),
      headStyles: { fillColor: [92, 115, 47], textColor: [255, 255, 255] },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      styles: { fontSize: 8.5 },
    });
    doc.save(`chayappodi-name-report-${dateStamp}.pdf`);
    return;
  }

  if (type === "all_orders") {
    const doc = createStyledPdf(
      "All Orders Master Report",
      `Total Orders: ${orders.length}`
    );
    autoTable(doc, {
      startY: 38,
      head: [
        ["Order ID", "Date", "Name", "Phone", "C/O", "Qty (kg)", "UTR", "Payment", "Status", "Amount"],
      ],
      body: orders.map((o) => [
        o.order_code,
        formatDate(o.created_at),
        o.name,
        o.phone,
        o.is_care_of && o.care_of_name ? o.care_of_name : "-",
        `${o.total_kg} kg`,
        o.utr_number || "-",
        o.payment_status.toUpperCase(),
        o.order_status.toUpperCase(),
        formatCurrency(o.total_amount),
      ]),
      headStyles: { fillColor: [92, 115, 47], textColor: [255, 255, 255] },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      styles: { fontSize: 7.5 },
    });
    doc.save(`chayappodi-all-orders-${dateStamp}.pdf`);
    return;
  }

  if (type === "care_of") {
    const rows = computeCareOfLeaderboard(orders);
    const doc = createStyledPdf(
      "C/O (Care Of) Leaderboard Report",
      `Total C/O Referrers: ${rows.length}`
    );
    autoTable(doc, {
      startY: 38,
      head: [
        ["Rank", "C/O Name", "Orders", "Total kg", "Verified Amt", "Pending Amt", "Total Amt"],
      ],
      body: rows.map((r, i) => [
        `#${i + 1}`,
        r.careOfName,
        r.ordersCount,
        `${r.totalKg} kg`,
        formatCurrency(r.verifiedAmount),
        formatCurrency(r.pendingAmount),
        formatCurrency(r.totalAmount),
      ]),
      headStyles: { fillColor: [92, 115, 47], textColor: [255, 255, 255] },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      styles: { fontSize: 9 },
    });
    doc.save(`chayappodi-care-of-report-${dateStamp}.pdf`);
    return;
  }

  if (type === "leaderboard") {
    const rows = computeContributorLeaderboard(orders);
    const doc = createStyledPdf(
      "Donor Leaderboard Rank List",
      `Total Ranked Contributors: ${rows.length}`
    );
    autoTable(doc, {
      startY: 38,
      head: [["Rank", "Donor Name", "Place", "Orders", "Total Quantity", "Total Amount"]],
      body: rows.map((r, i) => [
        `#${i + 1}`,
        r.name,
        r.place,
        r.ordersCount,
        `${r.totalKg} kg`,
        formatCurrency(r.totalAmount),
      ]),
      headStyles: { fillColor: [92, 115, 47], textColor: [255, 255, 255] },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      styles: { fontSize: 9 },
    });
    doc.save(`chayappodi-leaderboard-rank-list-${dateStamp}.pdf`);
    return;
  }

  // financial
  const stats = computeImpactStats(orders, stockLogs);
  const doc = createStyledPdf(
    "Total Financial & Stock Report",
    "Programme Financial Summary & Inventory History"
  );
  autoTable(doc, {
    startY: 38,
    head: [["Metric", "Value"]],
    body: [
      ["Total Revenue Collected (Verified)", formatCurrency(stats.totalCollectedAmount)],
      ["Pending Verification Amount", formatCurrency(stats.pendingAmount)],
      ["Total Orders Received", String(stats.totalOrders)],
      ["Total Tea Powder Donated / Sold", `${stats.totalKgDonated} kg`],
      ["Current Stock Available", `${stats.currentStockKg} kg`],
    ],
    headStyles: { fillColor: [92, 115, 47], textColor: [255, 255, 255] },
    styles: { fontSize: 10 },
  });

  const finalY = (doc as unknown as { lastAutoTable?: { finalY: number } })
    .lastAutoTable?.finalY ?? 95;

  doc.setTextColor(11, 31, 58);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Stock & Restock History", 14, finalY + 12);

  autoTable(doc, {
    startY: finalY + 16,
    head: [["Date", "Type", "Change (kg)", "Note"]],
    body: stockLogs.map((l) => [
      formatDate(l.created_at),
      l.type.replace("_", " ").toUpperCase(),
      `${l.change_kg > 0 ? "+" : ""}${l.change_kg} kg`,
      l.note || "-",
    ]),
    headStyles: { fillColor: [92, 115, 47], textColor: [255, 255, 255] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    styles: { fontSize: 8.5 },
  });

  doc.save(`chayappodi-financial-report-${dateStamp}.pdf`);
}

export function exportReportCsv(
  type: ReportType,
  orders: Order[],
  stockLogs: StockLog[]
) {
  const dateStamp = new Date().toISOString().slice(0, 10);
  let headers: string[] = [];
  let rows: (string | number)[][] = [];

  if (type === "phone") {
    const map = new Map<
      string,
      { phone: string; names: Set<string>; orders: number; kg: number; amount: number }
    >();
    for (const o of orders) {
      const key = o.phone.trim();
      const entry = map.get(key) || {
        phone: key,
        names: new Set<string>(),
        orders: 0,
        kg: 0,
        amount: 0,
      };
      entry.names.add(o.name);
      entry.orders += 1;
      entry.kg += o.total_kg;
      entry.amount += o.total_amount;
      map.set(key, entry);
    }
    headers = ["Phone Number", "Donor Names", "Orders", "Total kg", "Total Amount"];
    rows = Array.from(map.values())
      .sort((a, b) => a.phone.localeCompare(b.phone))
      .map((r) => [r.phone, Array.from(r.names).join("; "), r.orders, r.kg, r.amount]);
  } else if (type === "name") {
    headers = ["Donor Name", "Phone", "Place", "1kg Qty", "0.5kg Qty", "Total kg", "Amount"];
    rows = [...orders]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((o) => [o.name, o.phone, o.place, o.qty_1kg, o.qty_half_kg, o.total_kg, o.total_amount]);
  } else if (type === "all_orders") {
    headers = [
      "Order ID",
      "Date",
      "Name",
      "Address",
      "Phone",
      "Place",
      "C/O",
      "1kg Qty",
      "0.5kg Qty",
      "Total kg",
      "Amount",
      "UTR",
      "Payment Status",
      "Order Status",
    ];
    rows = orders.map((o) => [
      o.order_code,
      formatDate(o.created_at),
      o.name,
      o.address,
      o.phone,
      o.place,
      o.is_care_of && o.care_of_name ? o.care_of_name : "",
      o.qty_1kg,
      o.qty_half_kg,
      o.total_kg,
      o.total_amount,
      o.utr_number || "",
      o.payment_status,
      o.order_status,
    ]);
  } else if (type === "care_of") {
    const list = computeCareOfLeaderboard(orders);
    headers = ["Rank", "C/O Name", "Orders", "Total kg", "Verified Amount", "Pending Amount", "Total Amount"];
    rows = list.map((r, i) => [
      i + 1,
      r.careOfName,
      r.ordersCount,
      r.totalKg,
      r.verifiedAmount,
      r.pendingAmount,
      r.totalAmount,
    ]);
  } else if (type === "leaderboard") {
    const list = computeContributorLeaderboard(orders);
    headers = ["Rank", "Donor Name", "Place", "Orders", "Total kg", "Total Amount"];
    rows = list.map((r, i) => [
      i + 1,
      r.name,
      r.place,
      r.ordersCount,
      r.totalKg,
      r.totalAmount,
    ]);
  } else {
    const stats = computeImpactStats(orders, stockLogs);
    headers = ["Metric", "Value"];
    rows = [
      ["Total Revenue Collected (INR)", stats.totalCollectedAmount],
      ["Pending Verification Amount (INR)", stats.pendingAmount],
      ["Total Orders", stats.totalOrders],
      ["Total kg Donated", stats.totalKgDonated],
      ["Current Stock Available (kg)", stats.currentStockKg],
    ];
  }

  const csv = [
    headers.map(escapeCsv).join(","),
    ...rows.map((row) => row.map(escapeCsv).join(",")),
  ].join("\n");

  downloadBlob(csv, `chayappodi-${type}-report-${dateStamp}.csv`, "text/csv;charset=utf-8;");
}
