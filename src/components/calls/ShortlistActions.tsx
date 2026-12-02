"use client";

import { useShortlist, useShortlistChange } from "@/hooks/useShortlist";
import type { ShortlistStatus } from "@/lib/schemas/shortlist";

const button = "border px-2 text-sm";
const active = "bg-gray-200 font-medium";

export default function ShortlistActions({ callId }: { callId: string }) {
  const { data: items = [] } = useShortlist();
  const change = useShortlistChange();
  const item = items.find((i) => i.callId === callId);

  function toggleStatus(status: ShortlistStatus) {
    change.mutate({ callId, update: item?.status === status ? null : { status } });
  }

  function toggleStar() {
    change.mutate({ callId, update: { starred: !item?.starred } });
  }

  return (
    <div className="mt-2 flex gap-2">
      <button
        type="button"
        className={button}
        onClick={toggleStar}
        aria-label={item?.starred ? "Usuń gwiazdkę" : "Oznacz gwiazdką"}
      >
        {item?.starred ? "★" : "☆"}
      </button>
      <button
        type="button"
        className={`${button} ${item?.status === "SAVED" ? active : ""}`}
        onClick={() => toggleStatus("SAVED")}
      >
        {item?.status === "SAVED" ? "Zapisane" : "Zapisz"}
      </button>
      <button
        type="button"
        className={`${button} ${item?.status === "LATER" ? active : ""}`}
        onClick={() => toggleStatus("LATER")}
      >
        Na później
      </button>
    </div>
  );
}