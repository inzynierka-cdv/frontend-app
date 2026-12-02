import type { Call } from "@/lib/schemas/call";
import { eligibilityLabels, supportFormLabels } from "@/lib/labels";
import ShortlistActions from "@/components/calls/ShortlistActions";

function formatAmount(call: Call): string {
  if (call.amountMax === null) return "kwota nieokreślona";
  const fmt = new Intl.NumberFormat("pl-PL");
  const max = `${fmt.format(call.amountMax)} ${call.currency}`;
  return call.amountMin ? `${fmt.format(call.amountMin)} – ${max}` : `do ${max}`;
}

export default function CallCard({ call }: { call: Call }) {
  return (
    <div className="rounded border p-4" data-testid="call-card">
      <h2 className="font-semibold">{call.title}</h2>
      <p className="text-sm">{call.institution} · {supportFormLabels[call.supportForm]}</p>
      <p>Kwota: {formatAmount(call)}</p>
      <p>Termin: {call.deadline}</p>
      <p>Region: {call.regions ? call.regions.join(", ") : "cała Polska"}</p>
      <p>Branże (PKD): {call.pkd ? call.pkd.join(", ") : "wszystkie"}</p>
      <p className="font-medium">{eligibilityLabels[call.eligibility]}</p>
      <a href={call.url} target="_blank" rel="noreferrer" className="text-blue-600 underline">
        Źródło
      </a>
      <ShortlistActions callId={call.id} />
    </div>
  );
}