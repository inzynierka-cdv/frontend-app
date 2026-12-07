"use client";

import { useShortlist, useShortlistChange } from "@/hooks/useShortlist";
import type { ShortlistStatus } from "@/lib/schemas/shortlist";
import Button, { ButtonLink } from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";

const pressed =
  "aria-pressed:border-accent/40 aria-pressed:bg-accent-soft aria-pressed:text-accent aria-pressed:hover:border-accent/60 aria-pressed:hover:bg-accent-soft";

function useShortlistItem(callId: string) {
  const { data: items = [] } = useShortlist();
  const change = useShortlistChange();
  return { item: items.find((i) => i.callId === callId), change };
}

export function ShortlistStar({ callId }: { callId: string }) {
  const { item, change } = useShortlistItem(callId);
  const starred = Boolean(item?.starred);

  function toggleStar() {
    if (starred) {
      if (item?.status && item.status !== "SAVED") {
        change.mutate({ callId, update: { starred: false, status: item.status } });
      } else {
        change.mutate({ callId, update: null });
      }
      return;
    }
    change.mutate({ callId, update: { starred: true, status: item?.status ?? "SAVED" } });
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      className="w-8 px-0 aria-pressed:text-accent"
      onClick={toggleStar}
      aria-pressed={starred}
      aria-label={starred ? "Usuń gwiazdkę" : "Oznacz gwiazdką"}
    >
      <Icon name={starred ? "star-filled" : "star"} className="size-[18px]" />
    </Button>
  );
}

export default function ShortlistActions({ callId }: { callId: string }) {
  const { item, change } = useShortlistItem(callId);
  const later = item?.status === "LATER";

  function toggleStatus(status: ShortlistStatus) {
    change.mutate({ callId, update: item?.status === status ? null : { status } });
  }

  return (
    <div className="flex items-center gap-2">
      <ButtonLink href={`/calls/${callId}/apply`} className="h-11 px-5 text-[15px] font-bold! tracking-tight">
        Złóż wniosek
      </ButtonLink>
      <Button variant="secondary" size="sm" className={pressed} onClick={() => toggleStatus("LATER")} aria-pressed={later}>
        {later && <Icon name="check" />}
        Na później
      </Button>
    </div>
  );
}
