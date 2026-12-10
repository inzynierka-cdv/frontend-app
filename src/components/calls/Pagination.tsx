import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";

type Props = {
  page: number;
  lastPage: number;
  onChange: (page: number) => void;
  disabled?: boolean;
};

export default function Pagination({ page, lastPage, onChange, disabled = false }: Props) {
  if (lastPage <= 1) return null;
  return (
    <nav aria-label="Strony naborów" className="mt-6 flex items-center justify-center gap-3">
      <Button variant="secondary" size="sm" onClick={() => onChange(page - 1)} disabled={disabled || page <= 1}>
        <Icon name="chevron-down" className="rotate-90" />
        Poprzednia
      </Button>
      <p aria-live="polite" className="text-sm text-ink-muted tabular-nums">
        Strona <span className="font-medium text-ink">{page}</span> z {lastPage}
      </p>
      <Button variant="secondary" size="sm" onClick={() => onChange(page + 1)} disabled={disabled || page >= lastPage}>
        Następna
        <Icon name="chevron-down" className="-rotate-90" />
      </Button>
    </nav>
  );
}
