const priceFormatter = new Intl.NumberFormat("pl-PL", {
  style: "currency",
  currency: "PLN",
});

const dateFormatter = new Intl.DateTimeFormat("pl-PL", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

export function formatPrice(amount) {
  const price = Number(amount);
  if (Number.isFinite(price)) {
    return priceFormatter.format(price);
  }
  return priceFormatter.format(0);
}

export function formatDate(isoString) {
  if (!isoString) {
    return "";
  }
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return dateFormatter.format(date);
}

export function calculateItemSubtotal(price, quantity) {
  const p = Number(price);
  const q = Number(quantity);
  if (Number.isNaN(p) || p < 0 || Number.isNaN(q) || q < 0) {
    return 0;
  }
  return Number((p * q).toFixed(2));
}

export function calculateCartTotals(items = []) {
  if (!Array.isArray(items)) {
    return { totalItems: 0, totalPrice: 0 };
  }
  let totalItems = 0;
  let totalPrice = 0;
  for (const item of items) {
    const q = Number(item.quantity);
    if (!Number.isNaN(q) && q >= 0) {
      totalItems += q;
    }
    totalPrice += calculateItemSubtotal(item.price, item.quantity);
  }
  return { totalItems, totalPrice: Number(totalPrice.toFixed(2)) };
}
