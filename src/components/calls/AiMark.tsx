import Tooltip from "@/components/ui/Tooltip";
import type { AiField, AiKind, Call } from "@/lib/schemas/call";

const messages: Record<AiKind, string> = {
  document:
    "Tę informację AI odczytała z regulaminu albo kryteriów naboru i zacytowała zdanie, z którego wynika. Sprawdź ją w dokumencie, zanim złożysz wniosek.",
  llm: "Tę informację wyodrębniła AI z treści naboru. Sprawdź ją w źródle, zanim złożysz wniosek.",
  inferred:
    "Tę informację oszacowała AI na podstawie opisu naboru, bo nabór nie podaje jej wprost. Sprawdź ją w źródle, zanim złożysz wniosek.",
};

/** How AI produced the call's value of `field`, or undefined when it came from the source itself. */
export function aiKind(call: Pick<Call, "aiFields">, field: AiField): AiKind | undefined {
  return call.aiFields?.[field];
}

/** An asterisk after a value AI extracted from the call's text; its tooltip says so. Renders nothing otherwise. */
export default function AiMark({ kind }: { kind: AiKind | undefined }) {
  if (!kind) return null;
  return (
    <Tooltip content={messages[kind]}>
      <button
        type="button"
        data-testid="ai-mark"
        aria-label="Informacja wyodrębniona przez AI"
        className="-my-1 ml-0.5 inline-flex h-5 min-w-4 -translate-y-1 cursor-help items-center justify-center rounded-sm align-baseline text-lg leading-none font-bold text-warning transition-colors duration-150 ease-out hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
      >
        *
      </button>
    </Tooltip>
  );
}
