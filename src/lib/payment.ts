// Validators for the mocked payment forms. Nothing here talks to a payment gateway and card details are never stored.

export const COD_LIMIT = 5000; // cash on delivery only for orders UNDER this amount

export const isCodAllowed = (payable: number): boolean => payable < COD_LIMIT;

export type CardBrand = "visa" | "mastercard" | "rupay";
export const BRAND_LABEL: Record<CardBrand, string> = { visa: "Visa", mastercard: "Mastercard", rupay: "RuPay" };

export const digitsOnly = (s: string): string => s.replace(/\D/g, "");

/** "4111111111111111" -> "4111 1111 1111 1111" (max 16 digits). */
export const formatCardNumber = (s: string): string => digitsOnly(s).slice(0, 16).replace(/(.{4})/g, "$1 ").trim();

export function detectBrand(number: string): CardBrand | null {
  const n = digitsOnly(number);
  if (/^(60|65|81|82|508|353|356)/.test(n)) return "rupay";
  if (/^4/.test(n)) return "visa";
  if (/^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d\d|27[01]\d|2720)/.test(n)) return "mastercard";
  return null;
}

export function luhnValid(number: string): boolean {
  const n = digitsOnly(number);
  if (n.length < 12) return false;
  let sum = 0;
  for (let i = 0; i < n.length; i++) {
    let d = Number(n[n.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}

export function cardNumberError(value: string): string | null {
  const n = digitsOnly(value);
  if (!n) return "Enter your card number";
  if (!detectBrand(n)) return "We accept Visa, Mastercard and RuPay cards";
  if (n.length < 16) return "A card number has 16 digits";
  if (!luhnValid(n)) return "This card number does not look right. Check each digit";
  return null;
}

/** "1228" or "12/28" -> "12/28" while typing. */
export function formatExpiry(s: string): string {
  const d = digitsOnly(s).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

export function expiryError(value: string, now: Date = new Date()): string | null {
  if (!value) return "Enter the expiry as MM/YY";
  const m = /^(\d{2})\/(\d{2})$/.exec(value);
  if (!m) return "Use the MM/YY format";
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return "The month must be between 01 and 12";
  if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) return "This card has expired";
  return null;
}

export const cvvError = (value: string): string | null =>
  /^\d{3}$/.test(value) ? null : value ? "CVV is 3 digits" : "Enter the 3-digit CVV";

export const cardNameError = (value: string): string | null =>
  /^[A-Za-z][A-Za-z .'-]{1,}$/.test(value.trim()) ? null : value.trim() ? "Use letters only, as printed on the card" : "Enter the name on the card";

// UPI ids look like name@bank: letters, digits, dot, dash or underscore, then @ and the handle.
const UPI_RE = /^[a-zA-Z0-9._-]{2,64}@[a-zA-Z]{2,32}$/;
export const upiIdError = (value: string): string | null =>
  UPI_RE.test(value.trim()) ? null : "Enter a UPI ID like name@okaxis";
export const FAILING_UPI_ID = "fail@upi"; // the demo id that always fails, so the retry path can be tried

export const UPI_APPS = ["Google Pay", "PhonePe", "Paytm"] as const;
export const POPULAR_BANKS = ["State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak Mahindra Bank", "Punjab National Bank"];
export const ALL_BANKS = [
  ...POPULAR_BANKS, "Bank of Baroda", "Canara Bank", "Union Bank of India", "IDBI Bank", "Yes Bank", "IndusInd Bank",
  "Federal Bank", "Indian Bank", "Bank of India", "Central Bank of India", "IDFC First Bank", "South Indian Bank",
].sort((a, b) => a.localeCompare(b));

// Address validators
export const phoneError = (v: string): string | null => (/^[6-9]\d{9}$/.test(v.trim()) ? null : "Enter a 10-digit mobile number");
export const pincodeError = (v: string): string | null => (/^[1-9]\d{5}$/.test(v.trim()) ? null : "Enter a 6-digit pincode");
export const requiredError = (label: string) => (v: string): string | null => (v.trim().length >= 2 ? null : `Enter ${label}`);
