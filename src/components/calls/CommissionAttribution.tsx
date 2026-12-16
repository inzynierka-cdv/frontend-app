import { CC_BY_4_URL } from "./attribution";

/** Credit for text taken from the European Commission's Funding & Tenders portal (CC BY 4.0). */
export default function CommissionAttribution() {
  return (
    <p data-testid="commission-attribution" className="max-w-[75ch] text-xs leading-relaxed text-ink-subtle">
      Źródło: Komisja Europejska, portal Funding &amp; Tenders. © Unia Europejska, licencja{" "}
      <a
        href={CC_BY_4_URL}
        target="_blank"
        rel="noreferrer license"
        className="underline underline-offset-2 hover:text-ink"
      >
        CC BY 4.0
        <span className="sr-only"> (otwiera się w nowej karcie)</span>
      </a>
      . Treść skrócona i przetworzona automatycznie.
    </p>
  );
}
