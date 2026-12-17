# Tapri Supply Co.

A mocked five-screen shopping flow: **product listing → bag → coupons → checkout & payment → order success**. It was built as the engineering assignment for Quickeee's Software Development Intern role.

The store sells streetwear for chai breaks: loud tees, hoodies, a very serious kulhad mug.

| | |
|---|---|
| **Live app** | https://karrisubhash.github.io/tapri-store/ |
| **Demo video (1m 24s)** | [docs/demo.webm](docs/demo.webm) |
| **Thought process** | [docs/THOUGHT_PROCESS.md](docs/THOUGHT_PROCESS.md) |
| **Screenshots** | [docs/screenshots/](docs/screenshots) (desktop and mobile, every screen and the main edge states) |

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # 44 unit tests (pricing, coupons, payment rules, bag state, filters)
npm run build      # type-checks, then builds to dist/
npm run preview    # serves the production build at http://localhost:4173
```

Stack: **Vite + React 18 + TypeScript**, plain CSS. No backend, no UI library, no state library, no router library. The only runtime dependencies are `react` and `react-dom`.

## Things worth trying

* Add to bag opens a **size / colour sheet**. The button stays disabled until you pick one.
* In the bag, change a size, change a quantity, **remove an item and press Undo**. The coupon that was dropped with it comes back too.
* Coupons: type `JUGAAD500` with a small bag ("Add ₹X more"), `DIWALI25` (expired), or `nope` (unknown). The best offer is highlighted.
* Checkout: UPI id **`fail@upi`** always fails, so you can see the failed state and the retry. Demo card: `4111 1111 1111 1111`, any future expiry, any 3 digits.
* Cash on delivery switches off when the amount payable reaches ₹5,000.
* Refresh on any screen. The bag, coupon, wishlist, addresses and last used payment method are still there.
* Add `?apierror` to the URL to see the catalogue error state with a retry button.

## What is in each screen

| Screen | Must-haves | Extras |
|---|---|---|
| **1 Listing** | 16 products, each with image, brand, name, price, struck MRP and discount %. Sort by price (both ways) and by discount. Filters: category and price band. Add to bag through a variant sheet. Header bag icon with a live count. Loading, empty and error states. | Search, wishlist, skeleton loaders, hover animation, "in bag" tag |
| **2 Bag** | Image, name, variant (changeable), price, quantity stepper, remove. Price breakdown: total MRP, discount, coupon discount, delivery fee, amount payable. Free delivery above ₹999, otherwise ₹49, with "Add ₹X more for free delivery". Link to coupons, applied coupon shown with remove. Empty state. | Undo after remove, move to wishlist, "You're saving ₹X" |
| **3 Coupons** | 6 coupons with code, title, description, minimum order and expiry. Split into Available and Unavailable with the reason ("Add ₹240 more to unlock", "Expired on 15 Nov 2026"). Flat and percentage (with cap) coupons. One at a time. Applying returns to the bag. Manual code entry with clear errors. | Best offer ribbon, expandable terms, copy code |
| **4 Checkout** | Saved address with change and add-new (validated). Order summary always in view: side panel on desktop, sticky bar on mobile. UPI (apps + UPI id validation), card (grouped in fours, MM/YY, CVV, name, Visa/Mastercard/RuPay detection), net banking (quick picks + full list), COD under ₹5,000. Pay button shows the exact amount and stays disabled until valid. Processing state, double taps blocked. | Remember last method, mock failure with retry |
| **5 Success** | Animated confirmation, order id, amount paid, method, date and time, items, estimated delivery. Continue shopping clears the bag and returns to the listing. | Download receipt, failure path |

Across the app: totals are computed in one place and shown identically on the bag, checkout and success screens. The bag survives a refresh. Layouts work from a 360px phone to a 1440px desktop. The footer "Made with ❤ by Subhash Karri" is fixed to the bottom of every screen.

## Code tour

```
src/
  data/       products.ts (16 products + the mock "API"), coupons.ts
  lib/        money.ts      Indian-format rupees
              pricing.ts    totals, delivery fee, coupon rules   (pure, tested)
              payment.ts    UPI / card / bank / COD validation   (pure, tested)
              catalog.ts    search, filter, sort                 (pure, tested)
              receipt.ts    plain-text receipt
              router.ts     ~20-line hash router
  state/      types.ts, reducer.ts (all bag rules, tested), store.tsx (context + localStorage)
  components/ ProductArt (SVG drawings), ProductCard, VariantSheet, CouponCard, PaymentForm, AddressPicker, ...
  screens/    Listing, Bag, Coupons, Checkout, Success
scripts/demo.py   Playwright script that takes the screenshots and records the video
```

Data, state and UI are kept apart on purpose: the money rules live in `lib/` as plain functions with unit tests, the reducer applies them, and the components only render.

## Rules I had to decide (the brief left them open)

* **Money** is whole rupees everywhere, so there are no floating-point surprises. Formatting is `Intl` with `en-IN`: ₹1,299, ₹12,499, ₹1,00,000.
* **"Subtotal"** means selling prices × quantities (after product discounts, before coupon and delivery). The coupon minimum order and the free-delivery rule both use it, so applying a coupon can never make delivery suddenly cost ₹49.
* **"Free delivery above ₹999"** is read strictly: ₹999 pays ₹49, ₹1,000 is free.
* **Percentage coupons** round down to whole rupees and respect their cap. No coupon can take off more than the subtotal.
* **A coupon that stops qualifying** (you reduce the bag below its minimum) is removed automatically with a message, and restored if you press Undo.
* **Card details are never stored.** They live in component state while the form is open. The order keeps only the brand and last four digits.
* **Placing an order empties the bag** straight away, and "Continue shopping" clears the confirmation and goes back to the listing.

## Accessibility

Every control has a visible label or an accessible name that contains its visible text. Focus rings are thick and always visible. Tap targets are at least 44px. The variant sheet traps focus, closes on Esc and returns focus to the button that opened it. Toasts and the item count are announced politely. Validation errors are tied to their fields. The variant sheet can be used with the keyboard alone. Moving between screens moves focus to the page and updates the tab title. `prefers-reduced-motion` switches animations off. An axe-core scan (WCAG 2.1 A/AA) of every screen and state found 0 violations.

## How it was built

Built with AI assistance (Claude Code) and reviewed by me, as the assignment allows. The commit history shows the order of work: scaffold, pure logic with tests, state, screens, then fixes found by testing at 360px, with an axe-core scan, and by driving the variant sheet with the keyboard only.
