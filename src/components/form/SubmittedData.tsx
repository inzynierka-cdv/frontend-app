export default function SubmittedData({ data }: { data: unknown }) {
  return (
    <details className="group mt-1">
      <summary className="cursor-pointer text-sm font-medium text-ink-muted select-none hover:text-ink">
        Wysłane dane
      </summary>
      <pre className="mt-2 max-h-72 overflow-auto rounded-control bg-surface p-3 font-mono text-xs leading-relaxed text-ink ring-1 ring-line">
        {JSON.stringify(data, null, 2)}
      </pre>
    </details>
  );
}
