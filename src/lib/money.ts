// All prices are whole rupees. Intl "en-IN" gives the Indian digit grouping: 1,299 / 12,499 / 1,00,000.
const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

export const formatINR = (amount: number): string => `₹${inr.format(Math.round(amount))}`;

/** "−₹200" for money taken off the bill. */
export const formatOff = (amount: number): string => `−${formatINR(amount)}`;

export const discountPercent = (price: number, mrp: number): number =>
  mrp > 0 ? Math.round(((mrp - price) / mrp) * 100) : 0;
