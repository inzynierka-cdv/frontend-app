"use client";

import { useCallFilters } from "@/stores/callFilters";
import { eligibilityLabels, supportFormLabels, voivodeships } from "@/lib/labels";
import type { CallFilters } from "@/lib/schemas/call";
import Icon from "@/components/ui/Icon";
import { Input, Select } from "@/components/ui/controls";

export default function CallFiltersBar() {
  const { filters, setFilter } = useCallFilters();

  return (
    <search className="grid grid-cols-2 gap-3 rounded-card border border-line bg-surface-muted p-3 xl:grid-cols-4">
      <div className="relative col-span-full">
        <Icon
          name="search"
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-subtle"
        />
        <Input
          aria-label="Szukaj w tytule"
          className="pl-9"
          placeholder="Szukaj w tytule…"
          value={filters.q}
          onChange={(e) => setFilter("q", e.target.value)}
        />
      </div>

      <div className="col-span-2 sm:col-span-1">
        <Select aria-label="Region" value={filters.region} onChange={(e) => setFilter("region", e.target.value)}>
          <option value="">Wszystkie regiony</option>
          {voivodeships.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </Select>
      </div>

      <Input
        aria-label="Branża PKD"
        className="col-span-2 sm:col-span-1"
        placeholder="Branża (PKD), np. 62"
        value={filters.pkd}
        onChange={(e) => setFilter("pkd", e.target.value)}
      />

      <Select
        aria-label="Forma wsparcia"
        value={filters.supportForm}
        onChange={(e) => setFilter("supportForm", e.target.value as CallFilters["supportForm"])}
      >
        <option value="">Każdy typ</option>
        {Object.entries(supportFormLabels).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>

      <Select
        aria-label="Szansa"
        value={filters.eligibility}
        onChange={(e) => setFilter("eligibility", e.target.value as CallFilters["eligibility"])}
      >
        <option value="">Każda szansa</option>
        {Object.entries(eligibilityLabels).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>
    </search>
  );
}
