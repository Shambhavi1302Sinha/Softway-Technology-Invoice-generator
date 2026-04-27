import { getDb } from "../config/db.js";

const blankParty = () => ({
  name: "",
  email: "",
  phone: "",
  address: ""
});

const blankCharge = (type = "off") => ({
  type,
  value: 0
});

const blankComputed = () => ({
  subtotal: 0,
  taxAmount: 0,
  shippingAmount: 0,
  discountAmount: 0,
  total: 0
});

const normalizeInvoice = (invoice = {}) => ({
  invoiceNumber: invoice.invoiceNumber || "",
  invoiceDate: invoice.invoiceDate || "",
  dueDate: invoice.dueDate || "",
  currency: invoice.currency || "USD",
  from: { ...blankParty(), ...(invoice.from || {}) },
  billTo: { ...blankParty(), ...(invoice.billTo || {}) },
  shipTo: { ...blankParty(), ...(invoice.shipTo || {}) },
  items: Array.isArray(invoice.items) ? invoice.items : [],
  tax: { ...blankCharge("off"), ...(invoice.tax || {}) },
  shipping: { ...blankCharge("off"), ...(invoice.shipping || {}) },
  discount: { ...blankCharge("off"), ...(invoice.discount || {}) },
  notes: invoice.notes || "",
  terms: invoice.terms || "",
  computed: { ...blankComputed(), ...(invoice.computed || {}) }
});

const serializeInvoice = (invoice) => {
  const normalized = normalizeInvoice(invoice);

  return {
    invoiceNumber: normalized.invoiceNumber,
    invoiceDate: normalized.invoiceDate,
    dueDate: normalized.dueDate,
    currency: normalized.currency,
    payload: JSON.stringify(normalized)
  };
};

const parsePayload = (payload) => {
  if (!payload) {
    return normalizeInvoice();
  }

  if (typeof payload === "string") {
    return normalizeInvoice(JSON.parse(payload));
  }

  return normalizeInvoice(payload);
};

const toIsoString = (value) => {
  if (!value) {
    return null;
  }

  return value instanceof Date ? value.toISOString() : value;
};

const mapInvoice = (row) => {
  const payload = parsePayload(row.payload);

  return {
    _id: String(row.id),
    ...payload,
    invoiceNumber: row.invoice_number ?? payload.invoiceNumber,
    invoiceDate: row.invoice_date ?? payload.invoiceDate,
    dueDate: row.due_date ?? payload.dueDate,
    currency: row.currency ?? payload.currency,
    createdAt: toIsoString(row.created_at),
    updatedAt: toIsoString(row.updated_at)
  };
};

const parseId = (value) => {
  const id = Number(value);

  if (!Number.isInteger(id) || id < 1) {
    throw new Error("Invalid invoice id");
  }

  return id;
};

export const createInvoice = async (invoice) => {
  const db = getDb();
  const serialized = serializeInvoice(invoice);

  const [result] = await db.execute(
    `INSERT INTO invoices (
      invoice_number,
      invoice_date,
      due_date,
      currency,
      payload
    ) VALUES (?, ?, ?, ?, ?)`,
    [
      serialized.invoiceNumber,
      serialized.invoiceDate,
      serialized.dueDate,
      serialized.currency,
      serialized.payload
    ]
  );

  return getInvoiceById(result.insertId);
};

export const listInvoices = async () => {
  const db = getDb();
  const [rows] = await db.query(
    `SELECT id, invoice_number, invoice_date, due_date, currency, payload, created_at, updated_at
     FROM invoices
     ORDER BY created_at DESC
     LIMIT 100`
  );

  return rows.map(mapInvoice);
};

export const getInvoiceById = async (id) => {
  const db = getDb();
  const invoiceId = parseId(id);
  const [rows] = await db.execute(
    `SELECT id, invoice_number, invoice_date, due_date, currency, payload, created_at, updated_at
     FROM invoices
     WHERE id = ?`,
    [invoiceId]
  );

  return rows[0] ? mapInvoice(rows[0]) : null;
};

export const updateInvoice = async (id, invoice) => {
  const db = getDb();
  const invoiceId = parseId(id);
  const serialized = serializeInvoice(invoice);

  const [result] = await db.execute(
    `UPDATE invoices
     SET invoice_number = ?, invoice_date = ?, due_date = ?, currency = ?, payload = ?
     WHERE id = ?`,
    [
      serialized.invoiceNumber,
      serialized.invoiceDate,
      serialized.dueDate,
      serialized.currency,
      serialized.payload,
      invoiceId
    ]
  );

  if (result.affectedRows === 0) {
    return null;
  }

  return getInvoiceById(invoiceId);
};

export const deleteInvoiceById = async (id) => {
  const db = getDb();
  const invoiceId = parseId(id);
  const [result] = await db.execute("DELETE FROM invoices WHERE id = ?", [invoiceId]);

  return result.affectedRows > 0;
};
