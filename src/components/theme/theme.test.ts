import { describe, expect, it } from "vitest";
import { applyTheme, applyThemeColor, parseTheme, storeTheme, themeScript } from "./theme";

function fakeStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  };
}

function fakeRoot(attrs: Record<string, string> = {}) {
  const data = new Map(Object.entries(attrs));
  return {
    data,
    setAttribute: (name: string, value: string) => void data.set(name, value),
    removeAttribute: (name: string) => void data.delete(name),
  };
}

function themeMetas() {
  return [
    fakeRoot({ name: "theme-color", media: "(prefers-color-scheme: light)", content: "#f7f4ee" }),
    fakeRoot({ name: "theme-color", media: "(prefers-color-scheme: dark)", content: "#1c1915" }),
  ].map((meta) => ({ ...meta, getAttribute: (name: string) => meta.data.get(name) ?? null }));
}

function runScriptWithMetas(storage: unknown) {
  const root = fakeRoot();
  const metas = themeMetas();
  const document = {
    documentElement: root,
    querySelectorAll: (selector: string) => (selector === 'meta[name="theme-color"]' ? metas : []),
  };
  new Function("document", "localStorage", themeScript)(document, storage);
  return { theme: root.data.get("data-theme"), metas };
}

function runScript(storage: unknown) {
  return runScriptWithMetas(storage).theme;
}

describe("parseTheme", () => {
  it("przyjmuje zapisany jasny lub ciemny motyw", () => {
    expect(parseTheme("light")).toBe("light");
    expect(parseTheme("dark")).toBe("dark");
  });
  it("bez zapisu albo z nieznaną wartością wraca do ustawienia systemu", () => {
    expect(parseTheme(null)).toBe("system");
    expect(parseTheme("blue")).toBe("system");
    expect(parseTheme("system")).toBe("system");
  });
});

describe("storeTheme", () => {
  it("zapamiętuje jasny i ciemny wybór", () => {
    const storage = fakeStorage();
    storeTheme(storage, "dark");
    expect(storage.data.get("theme")).toBe("dark");
  });
  it("wybór systemu usuwa zapamiętany motyw", () => {
    const storage = fakeStorage({ theme: "dark" });
    storeTheme(storage, "system");
    expect(storage.data.has("theme")).toBe(false);
  });
});

describe("applyTheme", () => {
  it("ustawia motyw na elemencie html", () => {
    const root = fakeRoot();
    applyTheme(root, "light");
    expect(root.data.get("data-theme")).toBe("light");
  });
  it("dla systemu zdejmuje wymuszony motyw", () => {
    const root = fakeRoot({ "data-theme": "dark" });
    applyTheme(root, "system");
    expect(root.data.has("data-theme")).toBe(false);
  });
});

function snapshot(metas: ReturnType<typeof themeMetas>) {
  return metas.map((meta) => [meta.data.get("content"), meta.data.get("media")]);
}

const systemMetas = [
  ["#f7f4ee", "(prefers-color-scheme: light)"],
  ["#1c1915", "(prefers-color-scheme: dark)"],
];

describe("applyThemeColor", () => {
  it("wymuszony motyw włącza tylko kolor paska tego motywu, bez zmiany content", () => {
    const metas = themeMetas();
    applyThemeColor(metas, "dark");
    expect(snapshot(metas)).toEqual([
      ["#f7f4ee", "not all"],
      ["#1c1915", "all"],
    ]);
  });
  it("system przywraca zapytania o motyw systemu", () => {
    const metas = themeMetas();
    applyThemeColor(metas, "light");
    applyThemeColor(metas, "system");
    expect(snapshot(metas)).toEqual(systemMetas);
  });
});

describe("themeScript", () => {
  it("ustawia kolor paska przeglądarki według zapamiętanego motywu", () => {
    expect(snapshot(runScriptWithMetas(fakeStorage({ theme: "light" })).metas)).toEqual([
      ["#f7f4ee", "all"],
      ["#1c1915", "not all"],
    ]);
    expect(snapshot(runScriptWithMetas(fakeStorage()).metas)).toEqual(systemMetas);
  });
  it("ustawia zapamiętany motyw przed pierwszym malowaniem", () => {
    expect(runScript(fakeStorage({ theme: "dark" }))).toBe("dark");
  });
  it("pomija brak zapisu i nieznane wartości", () => {
    expect(runScript(fakeStorage())).toBeUndefined();
    expect(runScript(fakeStorage({ theme: "blue" }))).toBeUndefined();
  });
  it("nie przerywa strony, gdy localStorage jest niedostępny", () => {
    const blocked = {
      getItem: () => {
        throw new Error("SecurityError");
      },
    };
    expect(() => runScript(blocked)).not.toThrow();
  });
});
