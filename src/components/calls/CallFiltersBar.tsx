"use client";

import { useCallFilters } from "@/stores/callFilters";
import { eligibilityLabels, supportFormLabels, voivodeships } from "@/lib/labels";
import type { CallFilters } from "@/lib/schemas/call";

export default function CallFiltersBar() {
  const { filters, setFilter, reset } = useCallFilters();

  return (
    <div className="mb-4 flex flex-wrap gap-2">
      <input
        className="border p-1"
        placeholder="Szukaj w tytule…"
        value={filters.q}
        onChange={(e) => setFilter("q", e.target.value)}
      />

      <select className="border p-1" value={filters.region}
        onChange={(e) => setFilter("region", e.target.value)}>
        <option value="">Wszystkie regiony</option>
        {voivodeships.map((v) => (
          <option key={v} value={v}>{v}</option>
        ))}
      </select>

      <input
        className="w-36 border p-1"
        placeholder="Branża (PKD), np. 62"
        value={filters.pkd}
        onChange={(e) => setFilter("pkd", e.target.value)}
      />

      <select className="border p-1" value={filters.supportForm}
        onChange={(e) => setFilter("supportForm", e.target.value as CallFilters["supportForm"])}>
        <option value="">Każdy typ</option>
        {Object.entries(supportFormLabels).map(([value, label]) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>

      <select className="border p-1" value={filters.eligibility}
        onChange={(e) => setFilter("eligibility", e.target.value as CallFilters["eligibility"])}>
        <option value="">Każda szansa</option>
        {Object.entries(eligibilityLabels).map(([value, label]) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>

      <button className="border px-2" onClick={reset}>Wyczyść</button>
    </div>
  );
}