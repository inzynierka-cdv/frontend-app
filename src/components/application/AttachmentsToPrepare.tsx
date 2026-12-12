import type { Attachment } from "@/lib/schemas/application";
import { attachmentLimits, inSystem } from "@/lib/application/attachments";

export default function AttachmentsToPrepare({ attachments, system }: { attachments: Attachment[]; system: string }) {
  return (
    <div className="flex flex-col gap-3">
      <ul aria-label="Załączniki do przygotowania" className="flex flex-col divide-y divide-line-soft rounded-control border border-line">
        {attachments.map((attachment) => {
          const limits = attachmentLimits(attachment);
          return (
            <li key={attachment.id} className="px-4 py-3">
              <p className="text-sm font-medium text-pretty break-words text-ink">
                {attachment.name}
                <span className="font-normal whitespace-nowrap text-ink-subtle">
                  {attachment.required ? " · wymagany" : " · nieobowiązkowy"}
                </span>
              </p>
              {limits && (
                <p className="mt-0.5 text-[13px] text-ink-muted tabular-nums">
                  {limits.charAt(0).toUpperCase() + limits.slice(1)}
                </p>
              )}
              {attachment.note && (
                <p className="mt-0.5 text-[13px] leading-snug text-pretty text-ink-muted">{attachment.note}</p>
              )}
            </li>
          );
        })}
      </ul>
      <p className="text-sm text-ink-muted">Pliki dodajesz w {inSystem(system)} przy składaniu wniosku.</p>
    </div>
  );
}
