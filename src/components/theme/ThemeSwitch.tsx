"use client";

import { useId, useLayoutEffect, useSyncExternalStore } from "react";
import Icon, { type IconName } from "@/components/ui/Icon";
import { cx } from "@/components/ui/cx";
import { readTheme, setTheme, showTheme, subscribeTheme, type Theme } from "./theme";

const options: { value: Theme; label: string; icon: IconName }[] = [
  { value: "system", label: "System", icon: "monitor" },
  { value: "light", label: "Jasny", icon: "sun" },
  { value: "dark", label: "Ciemny", icon: "moon" },
];

const serverTheme = (): Theme => "system";

export default function ThemeSwitch() {
  const labelId = useId();
  const theme = useSyncExternalStore(subscribeTheme, readTheme, serverTheme);

  useLayoutEffect(() => {
    showTheme(readTheme());
  }, []);

  return (
    <div className="flex items-center justify-between gap-3 px-2">
      <span id={labelId} className="text-[13px] text-ink-muted">
        Motyw
      </span>
      <div
        role="group"
        aria-labelledby={labelId}
        className="inline-flex rounded-control border border-line bg-surface-muted p-0.5"
      >
        {options.map((option) => {
          const active = theme === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              aria-label={option.label}
              title={option.label}
              onClick={() => setTheme(option.value)}
              className={cx(
                "grid size-9 place-items-center rounded-[6px] transition-colors duration-150 ease-out lg:size-7",
                active ? "bg-surface text-ink shadow-card ring-1 ring-line" : "text-ink-subtle hover:text-ink",
              )}
            >
              <Icon name={option.icon} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
