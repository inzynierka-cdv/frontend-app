import type { Attachment } from "@/lib/schemas/application";
import { plural } from "./plural";

const decimal = (value: number) => value.toLocaleString("pl-PL", { maximumFractionDigits: 1 });

function formatAccept(accept: string[]): string {
  const names = accept.map((ext) => ext.slice(1).toUpperCase());
  return names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} lub ${names[names.length - 1]}`;
}

export function attachmentLimits(attachment: Attachment): string | null {
  const parts = [
    attachment.accept && formatAccept(attachment.accept),
    attachment.maxSizeMb && `do ${decimal(attachment.maxSizeMb)} MB`,
    attachment.pages && `maks. ${attachment.pages} ${plural(attachment.pages, ["strona", "strony", "stron"])}`,
  ].filter(Boolean);
  return parts.length ? parts.join(", ") : null;
}

export function inSystem(system: string): string {
  if (system.startsWith("portal ")) return `portalu ${system.slice("portal ".length)}`;
  if (system.startsWith("system ")) return `systemie ${system.slice("system ".length)}`;
  return system;
}
