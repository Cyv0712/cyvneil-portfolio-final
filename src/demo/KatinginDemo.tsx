import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, SlidersHorizontal, X } from "lucide-react";
import BikeDrawing from "../components/BikeDrawing";
import { pauseScrolling, resumeScrolling } from "../lib/scroll";
import { bikeName, bikes, findBikes, NO_FILTERS, peso, SORTS, type DemoBike, type Filters, type Sort } from "./bikes";

const BRANDS = [...new Set(bikes.map((bike) => bike.brand))].sort();
const TYPES = [...new Set(bikes.map((bike) => bike.type))].sort();

interface Inquiry {
  name: string;
  email: string;
  phone: string;
  bikeId: string;
  message: string;
}

const EMPTY: Inquiry = { name: "", email: "", phone: "", bikeId: "", message: "" };

function Field({ label, optional, children }: { label: string; optional?: boolean; children: ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5 text-sm font-semibold">
      <span>
        {label}
        {optional && <span className="font-normal text-bone/60"> (optional)</span>}
      </span>
      {children}
    </label>
  );
}

function BikeCard({ bike, onInquire }: { bike: DemoBike; onInquire: () => void }) {
  return (
    <li className="flex flex-col overflow-hidden rounded-lg bg-deep">
      <div className="relative bg-abyss/50 px-6 py-4">
        <BikeDrawing color={bike.color} className="mx-auto h-32 w-full" />
        {bike.reserved && (
          <span className="absolute left-3 top-3 rounded bg-bone px-2 py-1 text-sm font-semibold text-abyss">Reserved</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="display text-xl">
          {bike.brand} {bike.model}
        </h3>
        <p className="text-bone/70">
          {bike.year}, {bike.mileage.toLocaleString("en-US")} km, {bike.type}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <p className="display text-xl text-mango">{peso(bike.price)}</p>
          <button
            type="button"
            onClick={onInquire}
            aria-label={`Inquire about the ${bikeName(bike)}`}
            className="min-h-11 cursor-pointer rounded-md border border-bone/45 px-4 font-semibold hover:border-mango"
          >
            Inquire
          </button>
        </div>
      </div>
    </li>
  );
}

function Listing({
  filters,
  onChange,
  onInquire,
}: {
  filters: Filters;
  onChange: (filters: Filters) => void;
  onInquire: (bike: DemoBike) => void;
}) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const found = findBikes(filters);
  const set = (change: Partial<Filters>) => onChange({ ...filters, ...change });
  const digits = (value: string) => value.replace(/\D/g, "");

  return (
    <div className="grid gap-5 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-8">
      <div className="flex flex-col gap-4">
        <Field label="Search">
          <input
            type="search"
            value={filters.search}
            onChange={(e) => set({ search: e.target.value })}
            placeholder="Brand, model or type"
            className="demo-input"
          />
        </Field>
        <button
          type="button"
          onClick={() => setFiltersOpen(!filtersOpen)}
          aria-expanded={filtersOpen}
          aria-controls="demo-filters"
          className="button-ghost cursor-pointer justify-center gap-2 md:hidden"
        >
          <SlidersHorizontal className="size-5" aria-hidden /> {filtersOpen ? "Hide filters" : "Filters"}
        </button>
        <div id="demo-filters" className={`${filtersOpen ? "flex" : "hidden"} flex-col gap-4 md:flex`}>
          <Field label="Brand">
            <select value={filters.brand} onChange={(e) => set({ brand: e.target.value })} className="demo-input">
              {["All", ...BRANDS].map((brand) => (
                <option key={brand}>{brand}</option>
              ))}
            </select>
          </Field>
          <Field label="Type">
            <select value={filters.type} onChange={(e) => set({ type: e.target.value })} className="demo-input">
              {["All", ...TYPES].map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Lowest ₱">
              <input
                inputMode="numeric"
                value={filters.min}
                onChange={(e) => set({ min: digits(e.target.value) })}
                className="demo-input"
              />
            </Field>
            <Field label="Highest ₱">
              <input
                inputMode="numeric"
                value={filters.max}
                onChange={(e) => set({ max: digits(e.target.value) })}
                className="demo-input"
              />
            </Field>
          </div>
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <p role="status" className="text-bone/80">
            {found.length} of {bikes.length} bikes
          </p>
          <Field label="Sort by">
            <select value={filters.sort} onChange={(e) => set({ sort: e.target.value as Sort })} className="demo-input">
              {SORTS.map((sort) => (
                <option key={sort.value} value={sort.value}>
                  {sort.label}
                </option>
              ))}
            </select>
          </Field>
        </div>
        {found.length > 0 ? (
          <ul className="grid gap-4 sm:grid-cols-2">
            {found.map((bike) => (
              <BikeCard key={bike.id} bike={bike} onInquire={() => onInquire(bike)} />
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-start gap-4 py-10">
            <p className="text-lg">No bikes match those filters.</p>
            <button type="button" onClick={() => onChange(NO_FILTERS)} className="button-ghost cursor-pointer">
              Clear filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function InquiryForm({
  inquiry,
  onChange,
  onSubmit,
}: {
  inquiry: Inquiry;
  onChange: (inquiry: Inquiry) => void;
  onSubmit: () => void;
}) {
  const set = (change: Partial<Inquiry>) => onChange({ ...inquiry, ...change });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form id="demo-inquiry" onSubmit={submit} autoComplete="off" className="mx-auto grid max-w-2xl gap-5 sm:grid-cols-2">
      <p className="text-bone/80 sm:col-span-2">Made-up details are fine. They stay on this screen.</p>
      <div className="sm:col-span-2">
        <Field label="Full name">
          <input required value={inquiry.name} onChange={(e) => set({ name: e.target.value })} className="demo-input" />
        </Field>
      </div>
      <Field label="Email address">
        <input
          required
          type="email"
          value={inquiry.email}
          onChange={(e) => set({ email: e.target.value })}
          className="demo-input"
        />
      </Field>
      <Field label="Contact number">
        <input
          required
          inputMode="tel"
          maxLength={20}
          value={inquiry.phone}
          onChange={(e) => set({ phone: e.target.value })}
          className="demo-input"
        />
      </Field>
      <div className="sm:col-span-2">
        <Field label="Motorcycle">
          <select required value={inquiry.bikeId} onChange={(e) => set({ bikeId: e.target.value })} className="demo-input">
            {bikes.map((bike) => (
              <option key={bike.id} value={bike.id}>
                {bikeName(bike)} ({peso(bike.price)})
              </option>
            ))}
          </select>
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Field label="Message or downpayment options" optional>
          <textarea
            rows={3}
            value={inquiry.message}
            onChange={(e) => set({ message: e.target.value })}
            placeholder="30% downpayment, 36 months"
            className="demo-input py-2.5"
          />
        </Field>
      </div>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 sm:col-span-2">
        <input required type="checkbox" className="size-5 shrink-0 accent-mango" />
        <span>I agree to the shop using my details to answer this inquiry.</span>
      </label>
    </form>
  );
}

function SentEmail({ inquiry }: { inquiry: Inquiry }) {
  const bike = bikes.find((b) => b.id === inquiry.bikeId)!;
  const rows = [
    ["Applicant name", inquiry.name],
    ["Email address", inquiry.email],
    ["Contact number", inquiry.phone],
    ["Unit interested", bikeName(bike)],
    ["Message", inquiry.message || "No message provided"],
  ];

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <p className="text-lg leading-snug">
        On the real site, this email would now be in the shop&rsquo;s inbox. Pressing Reply there writes straight back to the
        buyer.
      </p>
      <div className="overflow-hidden rounded-lg bg-deep">
        <p className="border-b border-bone/15 p-4 font-semibold [overflow-wrap:anywhere]">
          New Financing Inquiry: {bikeName(bike)}, {inquiry.name}
        </p>
        <dl className="divide-y divide-bone/10">
          {rows.map(([label, value]) => (
            <div key={label} className="grid gap-1 p-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
              <dt className="text-bone/60">{label}</dt>
              <dd className="whitespace-pre-wrap [overflow-wrap:anywhere]">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

/** The Katingin Bikes inventory and financing form, rebuilt with sample data. Makes no requests and stores nothing. */
export default function KatinginDemo({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [view, setView] = useState<"list" | "form" | "sent">("list");
  const [filters, setFilters] = useState(NO_FILTERS);
  const [inquiry, setInquiry] = useState(EMPTY);

  useEffect(() => {
    if (!dialog.current!.open) dialog.current!.showModal();
    pauseScrolling();
    return resumeScrolling;
  }, []);

  const show = (next: typeof view) => {
    setView(next);
    body.current!.scrollTop = 0;
    // The pressed button is gone in the next view, so give focus somewhere to land.
    heading.current!.focus();
  };

  const title = { list: "Find a bike", form: "Ask about financing", sent: "What the shop receives" }[view];

  return (
    <dialog
      ref={dialog}
      aria-labelledby="demo-title"
      data-lenis-prevent
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && dialog.current.close()}
      className="m-auto h-dvh max-h-none w-full max-w-none flex-col overflow-hidden bg-abyss text-bone backdrop:bg-black/70 open:flex md:h-[min(88dvh,56rem)] md:w-[calc(100%-4rem)] md:max-w-5xl md:rounded-xl md:border md:border-bone/20"
    >
      <header className="flex shrink-0 items-center gap-2 border-b border-bone/15 px-4 py-3 md:px-6">
        {view !== "list" && (
          <button
            type="button"
            onClick={() => show("list")}
            aria-label="Back to the bikes"
            className="-ml-2 grid size-11 shrink-0 cursor-pointer place-items-center hover:text-mango"
          >
            <ArrowLeft className="size-6" aria-hidden />
          </button>
        )}
        <div className="min-w-0 flex-1">
          <h2 ref={heading} id="demo-title" tabIndex={-1} className="display text-xl leading-tight outline-none md:text-2xl">
            {title}
          </h2>
          <p className="text-sm text-lagoon">Demo with sample data. Nothing is sent.</p>
        </div>
        <button
          type="button"
          onClick={() => dialog.current!.close()}
          aria-label="Close demo"
          className="-mr-2 grid size-11 shrink-0 cursor-pointer place-items-center hover:text-mango"
        >
          <X className="size-6" aria-hidden />
        </button>
      </header>

      <div ref={body} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 md:px-6">
        {view === "list" && (
          <Listing
            filters={filters}
            onChange={setFilters}
            onInquire={(bike) => {
              setInquiry({ ...inquiry, bikeId: bike.id });
              show("form");
            }}
          />
        )}
        {view === "form" && <InquiryForm inquiry={inquiry} onChange={setInquiry} onSubmit={() => show("sent")} />}
        {view === "sent" && <SentEmail inquiry={inquiry} />}
      </div>

      {view !== "list" && (
        <footer className="flex shrink-0 justify-end border-t border-bone/15 px-4 py-3 md:px-6">
          {view === "form" ? (
            <button
              key="send"
              type="submit"
              form="demo-inquiry"
              className="button-primary w-full cursor-pointer justify-center sm:w-auto"
            >
              Send inquiry
            </button>
          ) : (
            <a
              key="where"
              href="#how-it-works"
              // Scrolling has to be back on before the page's own link handler runs.
              onClick={() => {
                resumeScrolling();
                dialog.current!.close();
              }}
              className="button-primary w-full justify-center sm:w-auto"
            >
              See where that went
            </a>
          )}
        </footer>
      )}
    </dialog>
  );
}
