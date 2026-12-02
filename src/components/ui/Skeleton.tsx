import { cx } from "./cx";

export default function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cx("animate-pulse rounded-control bg-surface-muted motion-reduce:animate-none", className)}
    />
  );
}
