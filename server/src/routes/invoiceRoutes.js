import { Router } from "express";
import {
  createInvoice,
  deleteInvoice,
  downloadInvoicePdf,
  getInvoiceById,
  getInvoices,
  updateInvoice
} from "../controllers/invoiceController.js";

const router = Router();

router.route("/").get(getInvoices).post(createInvoice);
router.route("/:id").get(getInvoiceById).put(updateInvoice).delete(deleteInvoice);
router.get("/:id/pdf", downloadInvoicePdf);

export default router;

