"use client";

import { useSyncExternalStore } from "react";

const MINUTE_MS = 60_000;

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, MINUTE_MS);
  return () => window.clearInterval(timer);
}

function currentMinute() {
  return Math.floor(Date.now() / MINUTE_MS) * MINUTE_MS;
}

function noTimeOnServer() {
  return null;
}

export function useNow(): number | null {
  return useSyncExternalStore(subscribe, currentMinute, noTimeOnServer);
}
