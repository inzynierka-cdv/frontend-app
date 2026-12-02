import type { ComponentProps, ReactNode } from "react";
import { cx } from "./cx";

export function Card({
  as: Tag = "section",
  className,
  ...props
}: Omit<ComponentProps<"section">, "ref"> & { as?: "section" | "article" | "div" }) {
  return (
    <Tag
      className={cx("min-w-0 rounded-card border border-line bg-surface shadow-card", className)}
      {...props}
    />
  );
}

export function CardHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-4 pt-5 sm:px-6 sm:pt-6">
      <div className="min-w-0">
        <h2 className="text-base font-semibold tracking-tight text-ink sm:text-[17px]">{title}</h2>
        {description && <p className="mt-1 text-sm text-ink-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function CardBody({ className, ...props }: ComponentProps<"div">) {
  return <div className={cx("px-4 py-5 sm:px-6 sm:py-6", className)} {...props} />;
}

export function CardFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cx(
        "flex flex-wrap items-center gap-3 rounded-b-card border-t border-line bg-surface-muted px-4 py-3 sm:px-6",
        className,
      )}
      {...props}
    />
  );
}
