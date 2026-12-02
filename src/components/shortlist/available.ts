import type { ShortlistItem } from "@/lib/schemas/shortlist";

export function splitByAvailability(items: ShortlistItem[], callIds: Set<string>) {
  return {
    available: items.filter((item) => callIds.has(item.callId)),
    missing: items.filter((item) => !callIds.has(item.callId)),
  };
}

const plural = new Intl.PluralRules("pl-PL");

const messages: Record<string, string> = {
  one: "zapisany nabór nie jest już dostępny",
  few: "zapisane nabory nie są już dostępne",
  many: "zapisanych naborów nie jest już dostępnych",
};

export function unavailableMessage(count: number): string {
  return `${count} ${messages[plural.select(count)] ?? messages.many}`;
}
