# Thought process

## The idea

The brief asks for the last five screens before "order placed", for a store of my own. I picked **Tapri Supply Co.**: streetwear for chai breaks. A tapri is the roadside tea stall every Indian college has next to it, so the store can be loud, a bit funny and very local, and it doesn't look like another template with the logo swapped.

## Design direction

* **Poster-bold, not dashboard-grey.** Thick ink borders, hard offset shadows, flat colour blocks (marigold, mirchi red, teal, pink, sky), a heavy grotesque for headings (Bricolage Grotesque) and a mono face for codes and small labels (DM Mono). Buttons physically press down.
* **No stock photos.** Every product is an SVG I drew in code: one shape for the hard shadow, one for the colour, a few detail strokes and a tiny print on it. Reasons: it gives the store its own look, loads instantly, never breaks because a photo host is down, and every product is a single data row (`art`, `bg`, `accent`, `print`).
* **The footer is part of the layout, not an afterthought.** "Made with ❤ by Subhash Karri" is fixed to the bottom of every screen, so the content area, the toast position and the mobile checkout bar are all offset by its height.
* **Checkout is the calm screen.** Same visual language, but fewer colours, plain labels, a visible "demo only" note, the amount always in view, and error messages that say what to do next.

## Key decisions

1. **Pure functions for the money, tested first.** `pricing.ts` and `payment.ts` have no React in them. That is where "totals add up on every screen" is guaranteed: the bag, checkout and success screens all render the same `Totals` object. 44 tests cover the delivery threshold edges (₹999 / ₹1,000), coupon caps and rounding, minimum orders, expiry, COD limit, card brand detection and the Luhn check.
2. **One reducer owns the bag rules.** Merging the same product + variant, clamping quantity to 1–10, undo, and re-checking the coupon after *every* bag change all live in one place, so no screen can forget to do it.
3. **Integers, not floats.** Prices are whole rupees. Percentage coupons round down. Nothing is ever `toFixed`-ed.
4. **Hash routing.** `#/bag` works on any static host with no server rewrites, and the router is 20 lines instead of a dependency. Guards stop you landing on checkout with an empty bag or on the success page without an order.
5. **Persist what a shopper would expect, nothing else.** Bag, coupon, wishlist, addresses and the last payment method survive a refresh (checked and repaired on load). Card details are never stored: the order keeps only "Visa ending 1111".
6. **Errors say what to do.** "Add ₹240 more to unlock", "TAPRI250 was removed because your bag is now below ₹1,499", "Payment failed. You have not been charged. Try again, or pick another way to pay."
7. **Accessibility from the start.** Real `<label>`s, `aria-live` for the item count and toasts, a focus-trapped dialog for the variant sheet, thick focus rings, 44px tap targets, reduced-motion support. An axe-core scan of every screen and state reports 0 violations.

## Trade-offs

* **Illustrations instead of photos.** Less realistic, more original. A real store would want photos and an image swipe; I put the time into the must-haves instead.
* **No delivery-slot picker or saved cards** (both nice-to-haves). Saved cards in particular would need a real tokenised vault; faking it would teach the wrong habit.
* **Client-only everything.** The "API" is a promise with a delay so loading and error states are real, but there is no server, so the coupons and prices can be tampered with in the browser. That is fine for a mock and would be the first thing to move server-side.
* **Delivery fee is judged before the coupon.** A coupon can therefore never push a bag under the free-delivery line. The alternative (judging after) is also defensible; I chose the one that never surprises the shopper, and wrote the rule down in the README.
* **Coupon expiry dates are fixed** (30 Jun 2027, plus one expired on purpose). In a real app they would come from the server clock.

## What testing found (and I fixed)

* The toolbar overflowed on a 360px phone (grid children with `min-width: auto`).
* Pressing Undo after a remove restored the item but not the coupon that was dropped with it.
* The variant sheet focused the Close button first, let Tab walk out into the page behind it, and ignored Esc once focus had left it. It now focuses the first size, traps focus, and closes on Esc from anywhere.
* Several buttons had `aria-label`s that did not contain their visible text (a WCAG 2.5.3 failure), and the "Best offer" ribbon had low contrast.

## What I would do with more time

* Real product photos with an image swipe on touch and a gallery on the card.
* Delivery slot picker and a mocked "saved cards" list.
* Playwright end-to-end tests in CI (the script in `scripts/demo.py` is already most of one) plus a visual-regression check at 360 / 768 / 1440.
* Move prices, coupons and totals to a tiny server so the numbers cannot be edited in devtools, and re-check the coupon on the server at pay time.
* Translations (Hindi, Telugu) and a dark mode.
