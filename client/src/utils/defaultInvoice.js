const today = new Date();
const dueDate = new Date();
dueDate.setDate(today.getDate() + 15);

const iso = (date) => date.toISOString().slice(0, 10);

export const currencies = [
  "USD",
  "EUR",
  "GBP",
  "INR",
  "CAD",
  "AUD",
  "JPY",
  "CNY",
  "SGD",
  "AED",
  "ZAR",
  "NZD"
];

export const blankItem = () => ({
  description: "",
  quantity: 1,
  rate: 0,
  amount: 0
});

export const defaultInvoice = {
  invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
  invoiceDate: iso(today),
  dueDate: iso(dueDate),
  currency: "USD",
  from: { name: "", email: "", phone: "", address: "" },
  billTo: { name: "", email: "", phone: "", address: "" },
  shipTo: { name: "", email: "", phone: "", address: "" },
  items: [blankItem()],
  tax: { type: "off", value: 0 },
  shipping: { type: "off", value: 0 },
  discount: { type: "off", value: 0 },
  notes: "",
  terms: ""
};

