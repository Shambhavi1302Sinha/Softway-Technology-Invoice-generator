import { useMemo, useState } from "react";
import { defaultInvoice, blankItem, currencies } from "./utils/defaultInvoice";
import { downloadInvoicePdf, saveInvoice } from "./services/invoiceApi";

const money = (currency, value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2
  }).format(Number(value || 0));

const toNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

function App() {
  const [invoice, setInvoice] = useState(defaultInvoice);
  const [savedId, setSavedId] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const computed = useMemo(() => {
    const items = invoice.items.map((item) => ({
      ...item,
      quantity: toNumber(item.quantity),
      rate: toNumber(item.rate),
      amount: toNumber(item.quantity) * toNumber(item.rate)
    }));

    const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
    const taxAmount =
      invoice.tax.type === "percent"
        ? (subtotal * toNumber(invoice.tax.value)) / 100
        : invoice.tax.type === "flat"
          ? toNumber(invoice.tax.value)
          : 0;
    const shippingAmount =
      invoice.shipping.type === "flat" ? toNumber(invoice.shipping.value) : 0;
    const discountAmount =
      invoice.discount.type === "percent"
        ? (subtotal * toNumber(invoice.discount.value)) / 100
        : invoice.discount.type === "flat"
          ? toNumber(invoice.discount.value)
          : 0;
    const total = subtotal + taxAmount + shippingAmount - discountAmount;

    return { items, subtotal, taxAmount, shippingAmount, discountAmount, total };
  }, [invoice]);

  const setParty = (section, key, value) => {
    setInvoice((prev) => ({
      ...prev,
      [section]: { ...prev[section], [key]: value }
    }));
  };

  const setInvoiceField = (key, value) =>
    setInvoice((prev) => ({ ...prev, [key]: value }));

  const setCharge = (section, key, value) => {
    setInvoice((prev) => ({
      ...prev,
      [section]: { ...prev[section], [key]: key === "value" ? toNumber(value) : value }
    }));
  };

  const updateItem = (index, key, value) => {
    setInvoice((prev) => {
      const nextItems = prev.items.map((item, i) =>
        i === index ? { ...item, [key]: key === "description" ? value : toNumber(value) } : item
      );
      return { ...prev, items: nextItems };
    });
  };

  const addItem = () =>
    setInvoice((prev) => ({
      ...prev,
      items: [...prev.items, blankItem()]
    }));

  const removeItem = (index) =>
    setInvoice((prev) => ({
      ...prev,
      items: prev.items.length === 1 ? prev.items : prev.items.filter((_, i) => i !== index)
    }));

  const submitInvoice = async () => {
    setBusy(true);
    setMessage("");
    try {
      const payload = {
        ...invoice,
        items: computed.items
      };
      const saved = await saveInvoice(payload, savedId || undefined);
      setSavedId(saved._id);
      setMessage(`Saved invoice ${saved.invoiceNumber || saved._id}`);
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to save invoice");
    } finally {
      setBusy(false);
    }
  };

  const onDownload = async () => {
    if (!savedId) {
      setMessage("Save the invoice before downloading PDF.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      await downloadInvoicePdf(savedId);
      setMessage("PDF downloaded.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to download PDF");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <div className="editor">
        <header className="hero">
          <h1>Free Invoice Template</h1>
          <p>Create professional invoices with one click.</p>
        </header>

        <section className="grid three">
          <div>
            <label>Invoice #</label>
            <input
              value={invoice.invoiceNumber}
              onChange={(e) => setInvoiceField("invoiceNumber", e.target.value)}
            />
          </div>
          <div>
            <label>Invoice Date</label>
            <input
              type="date"
              value={invoice.invoiceDate}
              onChange={(e) => setInvoiceField("invoiceDate", e.target.value)}
            />
          </div>
          <div>
            <label>Due Date</label>
            <input
              type="date"
              value={invoice.dueDate}
              onChange={(e) => setInvoiceField("dueDate", e.target.value)}
            />
          </div>
        </section>

        <section className="grid three parties">
          <PartyForm
            title="From"
            data={invoice.from}
            onChange={(key, value) => setParty("from", key, value)}
          />
          <PartyForm
            title="Bill To"
            data={invoice.billTo}
            onChange={(key, value) => setParty("billTo", key, value)}
          />
          <PartyForm
            title="Ship To"
            data={invoice.shipTo}
            onChange={(key, value) => setParty("shipTo", key, value)}
          />
        </section>

        <section className="table-wrap">
          <div className="table-head">
            <span>Description</span>
            <span>Quantity</span>
            <span>Rate</span>
            <span>Amount</span>
            <span />
          </div>
          {computed.items.map((item, idx) => (
            <div className="table-row" key={idx}>
              <input
                placeholder="Item description"
                value={invoice.items[idx].description}
                onChange={(e) => updateItem(idx, "description", e.target.value)}
              />
              <input
                type="number"
                min="0"
                value={invoice.items[idx].quantity}
                onChange={(e) => updateItem(idx, "quantity", e.target.value)}
              />
              <input
                type="number"
                min="0"
                value={invoice.items[idx].rate}
                onChange={(e) => updateItem(idx, "rate", e.target.value)}
              />
              <div className="amount">{money(invoice.currency, item.amount)}</div>
              <button type="button" className="ghost danger" onClick={() => removeItem(idx)}>
                Remove
              </button>
            </div>
          ))}
          <button type="button" className="ghost" onClick={addItem}>
            + Add Line Item
          </button>
        </section>

        <section className="grid four controls">
          <div>
            <label>Currency</label>
            <select
              value={invoice.currency}
              onChange={(e) => setInvoiceField("currency", e.target.value)}
            >
              {currencies.map((currency) => (
                <option key={currency} value={currency}>
                  {currency}
                </option>
              ))}
            </select>
          </div>
          <ChargeEditor title="Tax" data={invoice.tax} onChange={(k, v) => setCharge("tax", k, v)} />
          <ChargeEditor
            title="Shipping"
            shippingOnly
            data={invoice.shipping}
            onChange={(k, v) => setCharge("shipping", k, v)}
          />
          <ChargeEditor
            title="Discount"
            data={invoice.discount}
            onChange={(k, v) => setCharge("discount", k, v)}
          />
        </section>

        <section className="grid two">
          <div>
            <label>Notes</label>
            <textarea
              rows="4"
              value={invoice.notes}
              onChange={(e) => setInvoiceField("notes", e.target.value)}
            />
          </div>
          <div>
            <label>Terms</label>
            <textarea
              rows="4"
              value={invoice.terms}
              onChange={(e) => setInvoiceField("terms", e.target.value)}
            />
          </div>
        </section>
      </div>

      <aside className="summary">
        <h2>Invoice Summary</h2>
        <PriceRow label="Subtotal" value={money(invoice.currency, computed.subtotal)} />
        <PriceRow label="Tax" value={money(invoice.currency, computed.taxAmount)} />
        <PriceRow label="Shipping" value={money(invoice.currency, computed.shippingAmount)} />
        <PriceRow
          label="Discount"
          value={`- ${money(invoice.currency, computed.discountAmount)}`}
        />
        <PriceRow
          strong
          label="Total"
          value={money(invoice.currency, computed.total)}
        />

        <button type="button" disabled={busy} onClick={submitInvoice}>
          {busy ? "Processing..." : savedId ? "Update Invoice" : "Save Invoice"}
        </button>
        <button type="button" className="secondary" disabled={busy} onClick={onDownload}>
          Download Invoice
        </button>

        {message ? <p className="status">{message}</p> : null}
      </aside>
    </div>
  );
}

function PartyForm({ title, data, onChange }) {
  return (
    <div className="party">
      <h3>{title}</h3>
      <label>Name</label>
      <input value={data.name} onChange={(e) => onChange("name", e.target.value)} />
      <label>Email</label>
      <input value={data.email} onChange={(e) => onChange("email", e.target.value)} />
      <label>Phone</label>
      <input value={data.phone} onChange={(e) => onChange("phone", e.target.value)} />
      <label>Address</label>
      <textarea rows="3" value={data.address} onChange={(e) => onChange("address", e.target.value)} />
    </div>
  );
}

function ChargeEditor({ title, data, onChange, shippingOnly = false }) {
  return (
    <div>
      <label>{title}</label>
      <div className="charge">
        <select value={data.type} onChange={(e) => onChange("type", e.target.value)}>
          {!shippingOnly ? <option value="percent">Percent (%)</option> : null}
          <option value="flat">Flat Amount</option>
          <option value="off">Off</option>
        </select>
        <input
          type="number"
          min="0"
          value={data.value}
          onChange={(e) => onChange("value", e.target.value)}
          disabled={data.type === "off"}
        />
      </div>
    </div>
  );
}

function PriceRow({ label, value, strong = false }) {
  return (
    <div className={`price-row ${strong ? "strong" : ""}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

export default App;

