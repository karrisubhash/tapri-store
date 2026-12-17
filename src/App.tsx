import { useEffect, useRef } from "react";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Toast } from "./components/Toast";
import { navigate, useRoute, type Path } from "./lib/router";
import { Bag } from "./screens/Bag";
import { Checkout } from "./screens/Checkout";
import { Coupons } from "./screens/Coupons";
import { Listing } from "./screens/Listing";
import { Success } from "./screens/Success";
import { StoreProvider, useStore } from "./state/store";

const TITLES: Record<Path, string> = {
  "/": "Shop", "/bag": "Your bag", "/coupons": "Offers", "/checkout": "Checkout", "/success": "Order confirmed",
};

function Screens() {
  const route = useRoute();
  const { state } = useStore();
  const main = useRef<HTMLElement>(null);

  // Guards: do not show checkout with an empty bag, or the success page without an order.
  const redirect: Path | null =
    route === "/checkout" && state.bag.length === 0 && !state.order ? "/bag" :
    route === "/success" && !state.order ? "/" : null;
  useEffect(() => { if (redirect) navigate(redirect); }, [redirect]);

  // On every screen change: scroll to the top, move focus to the page, update the tab title.
  useEffect(() => {
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
    document.title = `${TITLES[route]} · Tapri Supply Co.`;
  }, [route]);

  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus(); }}>Skip to content</a>
      <Header route={route} />
      <main id="main" tabIndex={-1} ref={main} className={`page page-${route.slice(1) || "home"}`}>
        {redirect ? null : route === "/" ? <Listing /> : route === "/bag" ? <Bag /> : route === "/coupons" ? <Coupons /> : route === "/checkout" ? <Checkout /> : <Success />}
      </main>
      <Toast />
      <Footer />
    </>
  );
}

export function App() {
  return (
    <StoreProvider>
      <Screens />
    </StoreProvider>
  );
}
