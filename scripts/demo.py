"""Drives the built app (npm run build && npm run preview) to take the README screenshots and record the demo video.

    python scripts/demo.py shots      # screenshots, desktop + mobile  -> docs/screenshots/
    python scripts/demo.py video      # 1280x720 screen recording      -> docs/demo.webm

Needs: pip install playwright  (and Chrome installed). Not part of the app itself.
"""
import os, re, sys, shutil
from playwright.sync_api import sync_playwright

BASE = os.environ.get("BASE", "http://localhost:4173/")
HERE = os.path.dirname(os.path.abspath(__file__))
DOCS = os.path.join(HERE, "..", "docs")
SHOTS = os.path.join(DOCS, "screenshots")


def add(pg, name, variant, pause=0):
    pg.get_by_role("button", name=f"Add to bag, {name}").click()
    pg.wait_for_timeout(pause)
    pg.locator("label.variant").filter(has_text=re.compile(rf"^{re.escape(variant)}$")).click()
    pg.wait_for_timeout(pause)
    pg.get_by_role("button", name=re.compile("Add to bag ·")).click()


def shots(browser):
    os.makedirs(SHOTS, exist_ok=True)
    for tag, (w, h, mobile) in {"desktop": (1440, 1000, False), "mobile": (390, 844, True)}.items():
        pg = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=2 if mobile else 1).new_page()
        shot = lambda n: (pg.wait_for_timeout(600), pg.screenshot(path=os.path.join(SHOTS, f"{tag}-{n}.png")))
        pg.goto(BASE, wait_until="commit"); pg.wait_for_timeout(250); shot("00-loading-skeleton")
        pg.wait_for_selector("ul.grid li.card:not(.skel)"); shot("01-listing")
        pg.get_by_label("Search products").fill("zzz"); shot("01b-empty-search"); pg.get_by_label("Search products").fill("")
        pg.get_by_role("button", name="Add to bag, Cutting Chai Tee").click(); shot("02-variant-sheet"); pg.keyboard.press("Escape")
        add(pg, "Cutting Chai Tee", "M"); add(pg, "Jugaad Pullover Hoodie", "L"); add(pg, "Bhai Cap", "Ink black")
        pg.goto(BASE + "#/bag"); pg.wait_for_selector(".line"); pg.wait_for_timeout(4500); shot("03-bag")
        pg.goto(BASE + "#/coupons"); pg.wait_for_selector(".coupon"); shot("04-coupons")
        pg.get_by_role("button", name="Apply coupon CHAI15").click(); pg.wait_for_selector(".line"); pg.wait_for_timeout(500); shot("03b-bag-with-coupon")
        pg.goto(BASE + "#/checkout"); pg.wait_for_selector("h1:has-text('Checkout')"); shot("05-checkout")
        if mobile: pg.evaluate("window.scrollTo(0, 560)")
        pg.get_by_label("Enter your UPI ID").fill("fail@upi"); pay = pg.locator(".mobile-bar .btn" if mobile else ".desktop-cta .btn"); pay.click()
        pg.wait_for_selector(".pay-fail", timeout=6000); shot("05b-payment-failed")
        pg.locator("label.method").filter(has_text="Card").click()
        pg.get_by_label(re.compile("Card number")).fill("4111111111111111"); pg.get_by_label("Expiry (MM/YY)").fill("1229"); pg.get_by_label("CVV").fill("123"); pg.get_by_label("Name on card").fill("Aarav Mehta")
        shot("05c-card-form")
        pay.click(); pg.wait_for_selector(".success", timeout=8000); pg.wait_for_timeout(1600); shot("06-success")
        pg.goto(BASE + "#/bag"); pg.wait_for_selector("text=emptier than a tapri"); shot("03c-empty-bag")
        pg.context.close()


def video(browser):
    tmp = os.path.join(DOCS, "_video"); shutil.rmtree(tmp, ignore_errors=True)
    ctx = browser.new_context(viewport={"width": 1280, "height": 720}, record_video_dir=tmp, record_video_size={"width": 1280, "height": 720})
    pg = ctx.new_page(); pause = lambda ms=1500: pg.wait_for_timeout(ms)
    # 1. Listing: loading skeleton, sort, filter, search, wishlist
    pg.goto(BASE, wait_until="commit"); pause(900); pg.wait_for_selector("ul.grid li.card:not(.skel)"); pause(2200)
    pg.locator("label.select select").nth(0).select_option("price-asc"); pause(1800)
    pg.locator("label.select select").nth(0).select_option("discount-desc"); pause(1800)
    pg.get_by_role("button", name="Accessories").click(); pause(1800)
    pg.locator("label.select select").nth(1).select_option("under-500"); pause(1800)
    pg.locator("label.select select").nth(1).select_option("all"); pg.get_by_role("button", name="All", exact=True).click(); pg.locator("label.select select").nth(0).select_option("featured"); pause(900)
    pg.get_by_label("Search products").type("kulhad", delay=110); pause(1500); pg.get_by_label("Search products").fill(""); pause(600)
    pg.locator(".wish").nth(1).click(); pg.locator(".wish").nth(3).click(); pause(900)
    pg.get_by_role("button", name=re.compile("Wishlist")).click(); pause(1800); pg.get_by_role("button", name=re.compile("Wishlist")).click(); pause(700)
    # 2. Add to bag through the variant sheet
    pg.get_by_role("button", name="Add to bag, Cutting Chai Tee").click(); pause(1500)
    pg.locator("label.variant").filter(has_text=re.compile("^M$")).click(); pause(1000); pg.get_by_role("button", name=re.compile("Add to bag ·")).click(); pause(1500)
    add(pg, "Jugaad Pullover Hoodie", "L", 1100); pause(1500)
    add(pg, "Bhai Cap", "Ink black", 900); pause(1200)
    # 3. Bag
    pg.get_by_label(re.compile("^Bag,")).click(); pg.wait_for_selector(".line"); pause(2600)
    pg.get_by_role("button", name="Increase quantity of Cutting Chai Tee").click(); pause(1500)
    pg.get_by_label("Size for Jugaad Pullover Hoodie").select_option("XL"); pause(1500)
    pg.get_by_role("button", name="Remove Bhai Cap from bag").click(); pause(2200)
    pg.get_by_role("button", name="Undo").click(); pause(2000)
    # 4. Coupons
    pg.get_by_text("Apply coupon").first.click(); pg.wait_for_selector(".coupon"); pause(2600)
    pg.get_by_role("button", name="Terms").first.click(); pause(1800)
    pg.get_by_label("Have a code?").type("jugaad500", delay=100); pg.get_by_role("button", name="Apply", exact=True).click(); pause(2600)
    pg.get_by_role("button", name=re.compile("^Apply coupon")).first.click(); pg.wait_for_selector(".line"); pause(2600)
    # 5. Checkout: address, failed UPI, retry with card
    pg.get_by_role("button", name=re.compile("Checkout")).first.click(); pg.wait_for_selector("h1:has-text('Checkout')"); pause(2000)
    pg.get_by_role("button", name="Change").click(); pause(1300); pg.get_by_label(re.compile("Work")).check(); pause(1300); pg.get_by_role("button", name="Deliver here").click(); pause(1300)
    pg.get_by_label("Enter your UPI ID").type("fail@upi", delay=100); pause(700)
    pg.locator(".desktop-cta .btn").click(); pause(800); pg.wait_for_selector(".pay-fail", timeout=6000); pause(2400)
    pg.locator("label.method").filter(has_text="Net banking").click(); pause(1300)
    pg.locator("label.method").filter(has_text="Card").click(); pause(1000)
    pg.get_by_label(re.compile("Card number")).type("4111111111111112", delay=70); pg.get_by_label("Expiry (MM/YY)").focus(); pause(1800)
    pg.get_by_label(re.compile("Card number")).fill(""); pg.get_by_label(re.compile("Card number")).type("4111111111111111", delay=70); pg.get_by_label("Expiry (MM/YY)").type("1229", delay=100)
    pg.get_by_label("CVV").type("123", delay=100); pg.get_by_label("Name on card").type("Aarav Mehta", delay=80); pause(1500)
    pg.locator(".desktop-cta .btn").click(); pg.wait_for_selector(".success", timeout=8000); pause(5000)
    pg.get_by_role("button", name="Continue shopping").click(); pause(2000)
    path = pg.video.path(); ctx.close()
    shutil.move(path, os.path.join(DOCS, "demo.webm")); shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome", headless=True)
        {"shots": shots, "video": video}[sys.argv[1]](b)
        b.close()
