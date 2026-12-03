import Icon, { type IconName } from "@/components/ui/Icon";
import { cx } from "@/components/ui/cx";
import { eligibilityLabels } from "@/lib/labels";
import type { Eligibility } from "@/lib/schemas/call";

const marks: Record<Eligibility, { icon: IconName; color: string }> = {
  ELIGIBLE: { icon: "check-circle", color: "text-success" },
  MAYBE: { icon: "alert", color: "text-warning" },
  NOT_ELIGIBLE: { icon: "x-circle", color: "text-danger" },
};

export default function EligibilityBadge({ value }: { value: Eligibility }) {
  const mark = marks[value];
  return (
    <span className="inline-flex max-w-full flex-none items-center gap-1.5 rounded-full bg-surface-muted py-0.5 pr-2.5 pl-1.5 text-[13px] leading-5 font-medium whitespace-nowrap text-ink ring-1 ring-line ring-inset">
      <Icon name={mark.icon} className={cx("size-4", mark.color)} />
      {eligibilityLabels[value]}
    </span>
  );
}
