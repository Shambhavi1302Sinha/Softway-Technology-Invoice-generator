import { calculateTotals } from "../utils/invoiceMath.js";
import { streamInvoicePdf } from "../services/pdfService.js";
import {
  createInvoice as createInvoiceRecord,
  deleteInvoiceById,
  getInvoiceById as getInvoiceRecordById,
  listInvoices,
  updateInvoice as updateInvoiceRecord
} from "../repositories/invoiceRepository.js";

const withComputedTotals = (payload) => {
  const computed = calculateTotals({
    items: payload.items || [],
    tax: payload.tax || {},
    shipping: payload.shipping || {},
    discount: payload.discount || {}
  });

  return {
    ...payload,
    items: computed.items,
    computed
  };
};

export const createInvoice = async (req, res) => {
  try {
    const invoice = await createInvoiceRecord(withComputedTotals(req.body));
    res.status(201).json(invoice);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getInvoices = async (_req, res) => {
  try {
    const invoices = await listInvoices();
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getInvoiceById = async (req, res) => {
  try {
    const invoice = await getInvoiceRecordById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }
    res.json(invoice);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateInvoice = async (req, res) => {
  try {
    const updated = await updateInvoiceRecord(req.params.id, withComputedTotals(req.body));

    if (!updated) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteInvoice = async (req, res) => {
  try {
    const deleted = await deleteInvoiceById(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    res.json({ message: "Invoice deleted" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const downloadInvoicePdf = async (req, res) => {
  try {
    const invoice = await getInvoiceRecordById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }
    streamInvoicePdf(res, invoice);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
