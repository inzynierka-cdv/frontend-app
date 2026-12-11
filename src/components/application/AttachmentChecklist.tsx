import { Checkbox } from "@/components/ui/choice";
import type { Attachment } from "@/lib/schemas/application";

export default function AttachmentChecklist({
  attachments,
  checked,
  onToggle,
}: {
  attachments: Attachment[];
  checked: Record<string, boolean>;
  onToggle: (id: string, value: boolean) => void;
}) {
  if (attachments.length === 0) {
    return <p className="text-sm text-ink-muted">Ten nabór nie wymaga załączników na tym etapie.</p>;
  }

  return (
    <ul className="flex flex-col divide-y divide-line-soft rounded-control border border-line">
      {attachments.map((attachment) => (
        <li key={attachment.id} className="px-4 py-3">
          <Checkbox
            checked={Boolean(checked[attachment.id])}
            onChange={(event) => onToggle(attachment.id, event.target.checked)}
            label={
              <span className="flex flex-col gap-0.5">
                <span className="font-medium text-pretty break-words">
                  {attachment.name}
                  <span className="font-normal whitespace-nowrap text-ink-subtle">
                    {attachment.required ? " · wymagany" : " · nieobowiązkowy"}
                  </span>
                </span>
                {(attachment.note || attachment.pages) && (
                  <span className="text-[13px] leading-snug text-pretty text-ink-muted">
                    {[attachment.pages && `Maks. ${attachment.pages} stron`, attachment.note].filter(Boolean).join(". ")}
                  </span>
                )}
              </span>
            }
          />
        </li>
      ))}
    </ul>
  );
}
