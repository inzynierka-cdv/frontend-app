"use client";

import {
  cloneElement,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
} from "react";

// Space between the trigger and the bubble, and the least distance from the viewport's edge
const GAP = 10;
const EDGE = 8;
// Hovering past a mark on the way elsewhere should not flash its tooltip
const HOVER_DELAY_MS = 120;
const LEAVE_DELAY_MS = 100;
const ARROW_INSET = 12;

type TriggerProps = { "aria-describedby"?: string };

/**
 * A dark, slightly see-through bubble over its trigger, shown on hover, keyboard focus or tap.
 *
 * The bubble is position: fixed, so a card's rounded clip does not cut it, and stays in the DOM while hidden, so the
 * trigger's aria-describedby always points at its text. Escape, leaving the trigger or tapping elsewhere hides it.
 */
export default function Tooltip({
  content,
  delay = HOVER_DELAY_MS,
  children,
}: {
  content: ReactNode;
  delay?: number;
  children: ReactElement<TriggerProps>;
}) {
  const id = useId();
  const anchor = useRef<HTMLSpanElement>(null);
  const bubble = useRef<HTMLSpanElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const pointer = useRef<string | null>(null);
  const [open, setOpen] = useState(false);

  const show = (delay = 0) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(true), delay);
  };
  const hide = (after = 0) => {
    window.clearTimeout(timer.current);
    if (after) timer.current = window.setTimeout(() => setOpen(false), after);
    else setOpen(false);
  };

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Placed before paint, above the trigger when there is room and below it otherwise, kept inside the viewport
  useLayoutEffect(() => {
    const node = bubble.current;
    if (!open || !node || !anchor.current) return;
    const trigger = anchor.current;
    const place = () => {
      const a = trigger.getBoundingClientRect();
      const target = (
        trigger.querySelector("[data-tooltip-anchor]") ?? trigger.firstElementChild ?? trigger
      ).getBoundingClientRect();
      const center = target.left + target.width / 2;
      const b = node.getBoundingClientRect();
      const below = a.top - GAP - b.height < EDGE;
      const left = Math.min(Math.max(center - b.width / 2, EDGE), window.innerWidth - b.width - EDGE);
      node.style.top = `${below ? a.bottom + GAP : a.top - GAP - b.height}px`;
      node.style.left = `${left}px`;
      const arrow = Math.min(Math.max(center - left, ARROW_INSET), b.width - ARROW_INSET);
      node.style.setProperty("--arrow-x", `${arrow}px`);
      node.dataset.side = below ? "below" : "above";
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") hide();
    };
    const onPointerDown = (event: globalThis.PointerEvent) => {
      if (!trigger.contains(event.target as Node)) hide();
    };
    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  // A mouse opens it by hovering; touch has no hover, so a tap (click) toggles it instead
  const onPointerEnter = (event: PointerEvent) => {
    if (event.pointerType === "mouse") show(delay);
  };
  const onPointerLeave = (event: PointerEvent) => {
    if (event.pointerType === "mouse") hide(LEAVE_DELAY_MS);
  };
  const onFocus = () => {
    if (!pointer.current) show();
  };
  const onBlur = () => {
    pointer.current = null;
    hide();
  };
  const onClick = () => {
    const type = pointer.current;
    pointer.current = null;
    if (type === "touch" || type === "pen") setOpen((value) => !value);
    else show();
  };

  return (
    <span
      ref={anchor}
      className="inline-flex"
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onPointerDown={(event) => {
        pointer.current = event.pointerType;
      }}
      onFocus={onFocus}
      onBlur={onBlur}
      onClick={onClick}
    >
      {cloneElement(children, { "aria-describedby": id })}
      <span
        ref={bubble}
        id={id}
        role="tooltip"
        hidden={!open}
        data-side="above"
        className="fixed top-0 left-0 z-50 w-max max-w-64 rounded-control bg-black/80 px-2.5 py-1.5 text-left text-[13px] leading-snug font-normal text-pretty text-white shadow-raised ring-1 ring-white/10 backdrop-blur-sm motion-safe:animate-[tooltip-in_120ms_ease-out]"
      >
        {content}
        <span
          aria-hidden="true"
          className="absolute left-(--arrow-x) size-0 -translate-x-1/2 border-x-[6px] border-x-transparent in-data-[side=above]:top-full in-data-[side=above]:border-t-[6px] in-data-[side=above]:border-t-black/80 in-data-[side=below]:bottom-full in-data-[side=below]:border-b-[6px] in-data-[side=below]:border-b-black/80"
        />
      </span>
    </span>
  );
}
