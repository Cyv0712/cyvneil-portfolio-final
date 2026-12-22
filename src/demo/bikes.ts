/** Invented bikes for the in-page demo. None of these brands, models or prices are real listings. */
export interface DemoBike {
  id: string;
  brand: string;
  model: string;
  type: string;
  year: number;
  /** km */
  mileage: number;
  /** pesos */
  price: number;
  /** Position in the "newest listed" order, highest is newest */
  listed: number;
  reserved?: boolean;
  color: string;
}

export const bikes: DemoBike[] = [
  { id: "amihan-400r", brand: "Amihan", model: "400R", type: "Sport", year: 2024, mileage: 3200, price: 385000, listed: 8, color: "#4fe0c6" },
  { id: "kidlat-650", brand: "Kidlat", model: "Bolt 650", type: "Naked", year: 2022, mileage: 11800, price: 298000, listed: 7, color: "#ffb347" },
  { id: "tala-tr800", brand: "Tala", model: "TR 800", type: "Adventure", year: 2023, mileage: 7400, price: 520000, listed: 6, reserved: true, color: "#8fb4ff" },
  { id: "habagat-s500", brand: "Habagat", model: "S500", type: "Maxi scooter", year: 2023, mileage: 5100, price: 415000, listed: 5, color: "#ff8f7a" },
  { id: "amihan-900t", brand: "Amihan", model: "900 Trail", type: "Adventure", year: 2021, mileage: 18600, price: 465000, listed: 4, color: "#c9d46a" },
  { id: "kidlat-1000rr", brand: "Kidlat", model: "1000RR", type: "Sport", year: 2020, mileage: 14300, price: 690000, listed: 3, color: "#d99cff" },
  { id: "tala-classic", brand: "Tala", model: "Classic 350", type: "Classic", year: 2019, mileage: 22500, price: 175000, listed: 2, color: "#edebe4" },
  { id: "habagat-n300", brand: "Habagat", model: "N300", type: "Naked", year: 2024, mileage: 1900, price: 210000, listed: 1, color: "#7fd0ff" },
];

export const peso = (amount: number) => `₱${amount.toLocaleString("en-US")}`;
export const bikeName = (bike: DemoBike) => `${bike.year} ${bike.brand} ${bike.model}`;

export const SORTS = [
  { value: "newest", label: "Newest listed" },
  { value: "brand", label: "Brand, A to Z" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
  { value: "year-desc", label: "Year, newest first" },
  { value: "mileage-asc", label: "Mileage, low to high" },
] as const;

export type Sort = (typeof SORTS)[number]["value"];

export interface Filters {
  search: string;
  brand: string;
  type: string;
  min: string;
  max: string;
  sort: Sort;
}

export const NO_FILTERS: Filters = { search: "", brand: "All", type: "All", min: "", max: "", sort: "newest" };

const ORDER: Record<Sort, (a: DemoBike, b: DemoBike) => number> = {
  newest: (a, b) => b.listed - a.listed,
  brand: (a, b) => a.brand.localeCompare(b.brand) || a.model.localeCompare(b.model, undefined, { numeric: true }),
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  "year-desc": (a, b) => b.year - a.year,
  "mileage-asc": (a, b) => a.mileage - b.mileage,
};

/** Same rules as the real inventory page: every search word must match the brand, model or type. */
export function findBikes(filters: Filters) {
  const words = filters.search.toLowerCase().split(/\s+/).filter(Boolean);
  return bikes
    .filter((bike) => {
      const text = [bike.brand, bike.model, bike.type].map((part) => part.toLowerCase());
      return (
        words.every((word) => text.some((part) => part.includes(word))) &&
        (filters.brand === "All" || bike.brand === filters.brand) &&
        (filters.type === "All" || bike.type === filters.type) &&
        (filters.min === "" || bike.price >= Number(filters.min)) &&
        (filters.max === "" || bike.price <= Number(filters.max))
      );
    })
    .sort(ORDER[filters.sort]);
}
