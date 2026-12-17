export type Category = "Tees" | "Layers" | "Bottoms" | "Headwear" | "Bags" | "Footwear" | "Accessories";
export type ArtKind =
  | "tee" | "hoodie" | "jacket" | "shorts" | "cap" | "beanie" | "tote" | "backpack"
  | "sneaker" | "socks" | "mug" | "shades" | "watch" | "keychain";

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: Category;
  price: number; // selling price in rupees
  mrp: number; // struck-through price
  variantLabel: "Size" | "Colour";
  variants: string[];
  art: ArtKind; // which drawing to render (see ProductArt)
  bg: string; // tile colour
  accent: string; // colour of the garment/object itself
  print?: string; // little text printed on the product
}

export const CATEGORIES: Category[] = ["Tees", "Layers", "Bottoms", "Headwear", "Bags", "Footwear", "Accessories"];

const SIZES = ["S", "M", "L", "XL", "XXL"];
const SHOE_SIZES = ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"];
const COLOURS = ["Chai brown", "Mirchi red", "Haldi yellow", "Ink black"];

// A hand-written catalogue stands in for the "mock API". Edit here, nothing else changes.
export const PRODUCTS: Product[] = [
  { id: "p01", name: "Cutting Chai Tee", brand: "Tapri Originals", category: "Tees", price: 699, mrp: 1299, variantLabel: "Size", variants: SIZES, art: "tee", bg: "#ffb703", accent: "#fff4dc", print: "CUTTING CHAI" },
  { id: "p02", name: "Main Character Boxy Tee", brand: "Nukkad", category: "Tees", price: 899, mrp: 1799, variantLabel: "Size", variants: SIZES, art: "tee", bg: "#ff9ecb", accent: "#141414", print: "MAIN HERO" },
  { id: "p03", name: "Local Train Graphic Tee", brand: "Nukkad", category: "Tees", price: 799, mrp: 1499, variantLabel: "Size", variants: SIZES, art: "tee", bg: "#4cc9f0", accent: "#ff4b2b", print: "9:02 FAST" },
  { id: "p04", name: "Jugaad Pullover Hoodie", brand: "Tapri Originals", category: "Layers", price: 1799, mrp: 3299, variantLabel: "Size", variants: SIZES, art: "hoodie", bg: "#ff4b2b", accent: "#fff4dc", print: "JUGAAD" },
  { id: "p05", name: "Monsoon Windcheater", brand: "Kulhad Club", category: "Layers", price: 2499, mrp: 4499, variantLabel: "Size", variants: SIZES, art: "jacket", bg: "#00a896", accent: "#ffb703" },
  { id: "p06", name: "Bermuda Bhai Cargo Shorts", brand: "Nukkad", category: "Bottoms", price: 1299, mrp: 2299, variantLabel: "Size", variants: ["28", "30", "32", "34", "36"], art: "shorts", bg: "#b8f2a1", accent: "#6b4f2a" },
  { id: "p07", name: "Bhai Cap", brand: "Masala Mill", category: "Headwear", price: 399, mrp: 799, variantLabel: "Colour", variants: COLOURS, art: "cap", bg: "#ffb703", accent: "#ff4b2b", print: "BHAI" },
  { id: "p08", name: "Thandi Rib Beanie", brand: "Kulhad Club", category: "Headwear", price: 449, mrp: 899, variantLabel: "Colour", variants: COLOURS, art: "beanie", bg: "#c8b6ff", accent: "#00a896" },
  { id: "p09", name: "Nukkad Canvas Tote", brand: "Tapri Originals", category: "Bags", price: 349, mrp: 699, variantLabel: "Colour", variants: COLOURS, art: "tote", bg: "#ff9ecb", accent: "#fff4dc", print: "CHAI > CODE" },
  { id: "p10", name: "Dabba Daypack", brand: "Masala Mill", category: "Bags", price: 1699, mrp: 2999, variantLabel: "Colour", variants: COLOURS, art: "backpack", bg: "#4cc9f0", accent: "#ffb703" },
  { id: "p11", name: "Chappal Chic Sneakers", brand: "Kulhad Club", category: "Footwear", price: 2999, mrp: 5499, variantLabel: "Size", variants: SHOE_SIZES, art: "sneaker", bg: "#ffb703", accent: "#fff4dc" },
  { id: "p12", name: "Local Train Socks (3 pack)", brand: "Nukkad", category: "Accessories", price: 299, mrp: 599, variantLabel: "Colour", variants: ["Mixed", "Monochrome"], art: "socks", bg: "#b8f2a1", accent: "#ff4b2b" },
  { id: "p13", name: "Kulhad Mug", brand: "Tapri Originals", category: "Accessories", price: 249, mrp: 499, variantLabel: "Colour", variants: ["Clay", "Glazed black"], art: "mug", bg: "#ff4b2b", accent: "#fff4dc" },
  { id: "p14", name: "Dhoop Shades", brand: "Masala Mill", category: "Accessories", price: 599, mrp: 1299, variantLabel: "Colour", variants: COLOURS, art: "shades", bg: "#c8b6ff", accent: "#141414" },
  { id: "p15", name: "Chai Time Watch", brand: "Kulhad Club", category: "Accessories", price: 1999, mrp: 3999, variantLabel: "Colour", variants: ["Tan strap", "Black strap"], art: "watch", bg: "#00a896", accent: "#fff4dc" },
  { id: "p16", name: "Tapri Tag Keychain", brand: "Tapri Originals", category: "Accessories", price: 149, mrp: 299, variantLabel: "Colour", variants: COLOURS, art: "keychain", bg: "#ffb703", accent: "#ff4b2b", print: "TAPRI" },
];

export const getProduct = (id: string): Product | undefined => PRODUCTS.find((p) => p.id === id);

// The mock API: resolves after a short delay so the loading state is real. Add ?apierror to the URL to see the error state.
let cache: Product[] | null = null;
export function fetchProducts(): Promise<Product[]> {
  if (cache) return Promise.resolve(cache);
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (typeof window !== "undefined" && window.location.search.includes("apierror")) {
        reject(new Error("The catalogue did not respond."));
        return;
      }
      cache = PRODUCTS;
      resolve(PRODUCTS);
    }, 700);
  });
}
