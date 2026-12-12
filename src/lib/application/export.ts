import type { ApplicationDefinition, ApplicationDraft, ApplicationField } from "@/lib/schemas/application";
import { attachmentLimits, inSystem } from "./attachments";
import { limitLabel, measure } from "./count";
import { formatDeadlineDate } from "./deadline";

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const pad = (n: number) => String(n).padStart(2, "0");
const stamp = (d: Date) =>
  `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;

function displayValue(field: ApplicationField, value: string): string {
  if (field.type === "yesno") return value === "YES" ? "Tak" : value === "NO" ? "Nie" : value;
  if (field.type === "select") return field.options?.find((o) => o.value === value)?.label ?? value;
  if (field.type === "number" && field.unit) return `${value} ${field.unit}`;
  return value;
}

function fieldHtml(field: ApplicationField, draft: ApplicationDraft): string {
  if (field.type === "document") {
    const pages = field.pages ? `, maks. ${field.pages} stron` : "";
    return `<div class="field"><h3>${escape(field.label)}</h3><p class="note">Osobny dokument${pages} – na liście załączników.</p></div>`;
  }
  const value = draft.answers[field.id] ?? "";
  const counter = field.limit ? `<p class="note">${escape(limitLabel(measure(value, field.limit)))}</p>` : "";
  const body = value.trim()
    ? `<p>${escape(displayValue(field, value)).replace(/\r?\n/g, "<br>")}</p>`
    : `<p class="empty">— brak —</p>`;
  return `<div class="field"><h3>${escape(field.label)}${field.required ? "" : " <span class=\"note\">(nieobowiązkowe)</span>"}</h3>${body}${counter}</div>`;
}

const styles = `
body{font:15px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif;color:#1c1915;max-width:760px;margin:40px auto;padding:0 24px}
h1,h2{font-family:Georgia,"Times New Roman",serif;font-weight:500;letter-spacing:-0.01em}
h1{font-size:28px;margin:0 0 4px}h2{font-size:21px;margin:32px 0 8px;border-top:1px solid #d4cec2;padding-top:20px}
h3{font-size:14px;margin:16px 0 2px}p{margin:0}.note{color:#5c564c;font-size:13px;font-weight:400}
.empty{color:#7a7368;font-style:italic}.meta{color:#5c564c;margin-bottom:8px}ul{padding-left:0;list-style:none}
@media print{body{margin:0}h2{break-after:avoid}.field{break-inside:avoid}}`;

export function draftToHtml(def: ApplicationDefinition, draft: ApplicationDraft, now: Date): string {
  const deadline = draft.call.deadline ? formatDeadlineDate(draft.call.deadline) : "termin nieokreślony";
  const sections = def.sections
    .map((s) => `<h2>${escape(s.title)}</h2>${s.fields.map((f) => fieldHtml(f, draft)).join("")}`)
    .join("");
  const attachments = def.attachments.length
    ? `<h2>Do przygotowania</h2><ul>${def.attachments
        .map((a) =>
          [escape(a.name), a.required ? "wymagany" : "nieobowiązkowy", attachmentLimits(a), a.note && escape(a.note)]
            .filter(Boolean)
            .join(" · "),
        )
        .map((line) => `<li>${line}</li>`)
        .join("")}</ul><p class="note">Pliki dodajesz w ${escape(inSystem(def.submission.system))} przy składaniu wniosku.</p>`
    : "";

  return `<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><title>${escape(draft.call.title)} – szkic wniosku</title><style>${styles}</style></head><body>
<h1>${escape(draft.call.title)}</h1>
<p class="meta">${escape(draft.call.institution)} · termin: ${escape(deadline)}</p>
<p class="note">Szkic wniosku z Grantoo, eksport ${stamp(now)}. Nic z tego nie zostało wysłane do instytucji.</p>
${sections}${attachments}
</body></html>`;
}
