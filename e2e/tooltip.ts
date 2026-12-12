import { expect, type Locator, type Page } from "@playwright/test";

type Watched = HTMLElement & { hiddenChanges?: number };

export async function tooltipOf(trigger: Locator) {
  const id = await trigger.getAttribute("aria-describedby");
  expect(id).toBeTruthy();
  const bubble = trigger.page().locator(`[id="${id}"]`);
  await expect(bubble).toHaveAttribute("role", "tooltip");
  return bubble;
}

export async function watchHidden(bubble: Locator) {
  await bubble.evaluate((el: Watched) => {
    el.hiddenChanges = 0;
    new MutationObserver(() => {
      el.hiddenChanges = (el.hiddenChanges ?? 0) + 1;
    }).observe(el, { attributes: true, attributeFilter: ["hidden"] });
  });
  return () => bubble.evaluate((el: Watched) => el.hiddenChanges ?? 0);
}

export async function center(locator: Locator) {
  const box = (await locator.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

export async function horizontal(locator: Locator) {
  return locator.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { left: r.left, right: r.right, center: r.left + r.width / 2 };
  });
}

export async function expectArrowOver(bubble: Locator, icon: Locator) {
  const arrow = await horizontal(bubble.locator("[aria-hidden=true]"));
  const target = await horizontal(icon);
  const box = await horizontal(bubble);
  expect(Math.abs(arrow.center - target.center)).toBeLessThanOrEqual(1);
  expect(arrow.center - box.left).toBeGreaterThanOrEqual(12);
  expect(box.right - arrow.center).toBeGreaterThanOrEqual(12);
}

export async function moveFromTriggerOntoTooltip(page: Page, trigger: Locator, bubble: Locator) {
  const from = await center(trigger);
  const to = await center(bubble);
  await page.mouse.move(from.x, from.y);
  await page.mouse.move(to.x, to.y, { steps: 12 });
}

export async function expectOnScreenAndOnTop(page: Page, bubble: Locator) {
  const viewport = page.viewportSize()!;
  const box = (await bubble.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
  expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
  const arrow = (await bubble.locator("[aria-hidden=true]").boundingBox())!;
  expect(arrow.x).toBeGreaterThanOrEqual(box.x);
  expect(arrow.x + arrow.width).toBeLessThanOrEqual(box.x + box.width);
  const corners = [
    [box.x + 6, box.y + 6],
    [box.x + box.width - 6, box.y + 6],
    [box.x + 6, box.y + box.height - 6],
    [box.x + box.width - 6, box.y + box.height - 6],
  ];
  const onTop = await bubble.evaluate(
    (el, points) => points.every(([x, y]) => el.contains(document.elementFromPoint(x, y))),
    corners,
  );
  expect(onTop).toBe(true);
}
