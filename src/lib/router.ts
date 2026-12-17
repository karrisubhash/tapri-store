import { useEffect, useState } from "react";

// A tiny hash router: "#/bag" -> "/bag". Hash routes work on any static host with no server rewrites.
export type Path = "/" | "/bag" | "/coupons" | "/checkout" | "/success";
const PATHS: Path[] = ["/", "/bag", "/coupons", "/checkout", "/success"];

const read = (): Path => {
  const p = (window.location.hash.replace(/^#/, "").split("?")[0] || "/") as Path;
  return PATHS.includes(p) ? p : "/";
};

export const navigate = (path: Path) => {
  window.location.hash = path;
};

export function useRoute(): Path {
  const [path, setPath] = useState<Path>(read);
  useEffect(() => {
    const on = () => setPath(read());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return path;
}
