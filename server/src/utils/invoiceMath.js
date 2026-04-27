const toNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const round = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

export const normalizeItems = (items = []) =>
  items.map((item) => {
    const quantity = toNumber(item.quantity);
    const rate = toNumber(item.rate);
    return {
      description: item.description || "",
      quantity,
      rate,
      amount: round(quantity * rate)
    };
  });

export const calculateTotals = ({ items = [], tax = {}, shipping = {}, discount = {} }) => {
  const normalizedItems = normalizeItems(items);

  const subtotal = round(
    normalizedItems.reduce((sum, item) => sum + toNumber(item.amount), 0)
  );

  let taxAmount = 0;
  let shippingAmount = 0;
  let discountAmount = 0;

  if (tax.type === "percent") {
    taxAmount = round((subtotal * toNumber(tax.value)) / 100);
  } else if (tax.type === "flat") {
    taxAmount = round(toNumber(tax.value));
  }

  if (shipping.type === "flat") {
    shippingAmount = round(toNumber(shipping.value));
  }

  if (discount.type === "percent") {
    discountAmount = round((subtotal * toNumber(discount.value)) / 100);
  } else if (discount.type === "flat") {
    discountAmount = round(toNumber(discount.value));
  }

  const total = round(subtotal + taxAmount + shippingAmount - discountAmount);

  return {
    items: normalizedItems,
    subtotal,
    taxAmount,
    shippingAmount,
    discountAmount,
    total
  };
};

