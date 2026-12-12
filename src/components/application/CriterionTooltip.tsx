import Icon from "@/components/ui/Icon";
import Tooltip from "@/components/ui/Tooltip";
import { WHY_DELAY_MS } from "@/components/form/WhyWeAsk";
import type { Criterion } from "@/lib/schemas/application";

export default function CriterionTooltip({ criterion, source }: { criterion: Criterion; source: string | null }) {
  return (
    <Tooltip
      delay={WHY_DELAY_MS}
      content={
        <>
          <span className="block font-semibold">{criterion.name}</span>
          <span className="block text-white/75">{criterion.scoring}</span>
          <span className="mt-1.5 block">{criterion.description}</span>
          {source && <span className="mt-1.5 block text-white/75">{source}</span>}
        </>
      }
    >
      <button
        type="button"
        className="inline-flex cursor-help items-center gap-1.5 rounded-control text-[13px] font-medium text-ink-muted underline-offset-4 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <span data-tooltip-anchor className="inline-grid">
          <Icon name="info" className="size-3.5" />
        </span>
        Co ocenia komisja
      </button>
    </Tooltip>
  );
}
