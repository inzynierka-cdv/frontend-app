export type Theme = "system" | "light" | "dark";

const KEY = "theme";
const META = 'meta[name="theme-color"]';

export const themeColors = { light: "#f7f4ee", dark: "#1c1915" } as const;

type Root = Pick<Element, "setAttribute" | "removeAttribute">;
type Meta = Pick<Element, "getAttribute" | "setAttribute">;
type ThemeStorage = Pick<Storage, "setItem" | "removeItem">;

export function parseTheme(value: string | null): Theme {
  return value === "light" || value === "dark" ? value : "system";
}

export function storeTheme(storage: ThemeStorage, theme: Theme) {
  if (theme === "system") storage.removeItem(KEY);
  else storage.setItem(KEY, theme);
}

export function applyTheme(root: Root, theme: Theme) {
  if (theme === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", theme);
}

export function applyThemeColor(metas: Iterable<Meta>, theme: Theme) {
  for (const meta of metas) {
    const own = meta.getAttribute("content") === themeColors.dark ? "dark" : "light";
    const media = theme === "system" ? `(prefers-color-scheme: ${own})` : own === theme ? "all" : "not all";
    meta.setAttribute("media", media);
  }
}

export const themeScript = `try{var t=localStorage.getItem("${KEY}");if(t==="light"||t==="dark"){document.documentElement.setAttribute("data-theme",t);document.querySelectorAll('${META}').forEach(function(m){m.setAttribute("media",(m.getAttribute("content")==="${themeColors.dark}"?"dark":"light")===t?"all":"not all")})}}catch(e){}`;

export function showTheme(theme: Theme) {
  applyTheme(document.documentElement, theme);
  applyThemeColor(document.querySelectorAll(META), theme);
}

const listeners = new Set<() => void>();

export function readTheme(): Theme {
  try {
    return parseTheme(localStorage.getItem(KEY));
  } catch {
    return "system";
  }
}

export function setTheme(theme: Theme) {
  try {
    storeTheme(localStorage, theme);
  } catch {}
  showTheme(theme);
  listeners.forEach((listener) => listener());
}

export function subscribeTheme(listener: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key !== KEY && event.key !== null) return;
    showTheme(readTheme());
    listener();
  }
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}
