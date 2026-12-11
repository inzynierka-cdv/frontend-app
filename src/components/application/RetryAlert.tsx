import type { ReactNode } from "react";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";

export default function RetryAlert({
  tone,
  title,
  children,
  retrying,
  onRetry,
}: {
  tone: "info" | "warning" | "danger";
  title?: ReactNode;
  children?: ReactNode;
  retrying: boolean;
  onRetry: () => void;
}) {
  return (
    <Alert
      tone={tone}
      title={title}
      action={
        <Button variant="secondary" size="sm" disabled={retrying} onClick={onRetry}>
          {retrying ? "Łączenie…" : "Spróbuj ponownie"}
        </Button>
      }
    >
      {children}
    </Alert>
  );
}
