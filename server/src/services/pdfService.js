import PDFDocument from "pdfkit";

const currencyFormatter = (currency) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2
  });

const value = (str) => (str && str.trim() ? str : "-");

const block = (doc, title, party, x, y, width) => {
  doc.font("Helvetica-Bold").fontSize(10).text(title, x, y, { width });
  doc
    .font("Helvetica")
    .fontSize(10)
    .text(value(party.name), x, y + 14, { width })
    .text(value(party.email), x, y + 28, { width })
    .text(value(party.phone), x, y + 42, { width })
    .text(value(party.address), x, y + 56, { width });
};

export const streamInvoicePdf = (res, invoice) => {
  const doc = new PDFDocument({ size: "A4", margin: 48 });
  const currency = currencyFormatter(invoice.currency || "USD");

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename=invoice-${invoice.invoiceNumber || invoice._id}.pdf`
  );

  doc.pipe(res);

  doc.font("Helvetica-Bold").fontSize(24).text("INVOICE");
  doc
    .font("Helvetica")
    .fontSize(10)
    .text(`Invoice #: ${value(invoice.invoiceNumber)}`)
    .text(`Invoice Date: ${value(invoice.invoiceDate)}`)
    .text(`Due Date: ${value(invoice.dueDate)}`);

  const rowTop = 138;
  block(doc, "From", invoice.from || {}, 48, rowTop, 160);
  block(doc, "Bill To", invoice.billTo || {}, 220, rowTop, 160);
  block(doc, "Ship To", invoice.shipTo || {}, 392, rowTop, 160);

  const tableTop = 260;
  doc.rect(48, tableTop, 500, 22).fill("#f3f4f6");
  doc.fill("#111827").font("Helvetica-Bold").fontSize(10);
  doc.text("Description", 56, tableTop + 7, { width: 240 });
  doc.text("Qty", 302, tableTop + 7, { width: 60, align: "right" });
  doc.text("Rate", 366, tableTop + 7, { width: 80, align: "right" });
  doc.text("Amount", 450, tableTop + 7, { width: 90, align: "right" });

  let y = tableTop + 28;
  doc.font("Helvetica").fill("#111827");
  (invoice.items || []).forEach((item) => {
    doc.text(value(item.description), 56, y, { width: 240 });
    doc.text(String(item.quantity || 0), 302, y, { width: 60, align: "right" });
    doc.text(currency.format(item.rate || 0), 366, y, { width: 80, align: "right" });
    doc.text(currency.format(item.amount || 0), 450, y, { width: 90, align: "right" });
    y += 22;
  });

  y += 6;
  doc.moveTo(320, y).lineTo(548, y).stroke("#d1d5db");
  y += 10;

  const totalRow = (label, amount, isStrong = false) => {
    doc.font(isStrong ? "Helvetica-Bold" : "Helvetica").fontSize(isStrong ? 12 : 10);
    doc.text(label, 370, y, { width: 80, align: "right" });
    doc.text(currency.format(amount || 0), 450, y, { width: 90, align: "right" });
    y += isStrong ? 20 : 16;
  };

  totalRow("Subtotal", invoice.computed?.subtotal);
  totalRow("Tax", invoice.computed?.taxAmount);
  totalRow("Discount", -Math.abs(invoice.computed?.discountAmount || 0));
  totalRow("Shipping", invoice.computed?.shippingAmount);
  totalRow("Total", invoice.computed?.total, true);

  y += 14;
  doc.font("Helvetica-Bold").fontSize(10).text("Notes", 48, y);
  doc.font("Helvetica").fontSize(10).text(value(invoice.notes), 48, y + 14, {
    width: 250
  });
  doc.font("Helvetica-Bold").fontSize(10).text("Terms", 320, y);
  doc.font("Helvetica").fontSize(10).text(value(invoice.terms), 320, y + 14, {
    width: 228
  });

  doc.end();
};

