import { test, expect } from "@playwright/test";

test("smoke: renders 3D landing + palette switcher", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const canvas = page.locator("canvas");
  await expect(canvas).toBeVisible();
  const box = await canvas.boundingBox();
  expect(box && box.width > 0 && box.height > 0).toBeTruthy();
  await expect(page.getByRole("contentinfo")).toBeVisible();
  const before = await page.evaluate(() => document.documentElement.dataset.theme);
  await page.getByRole("button", { name: /retro 4-color/i }).click();
  const after = await page.evaluate(() => document.documentElement.dataset.theme);
  expect(after).not.toBe(before);
  expect(after).toBe("retro-4");
  expect(errors).toEqual([]);
});

test("sections + footer present", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#hero")).toBeVisible();
  await expect(page.locator("#features")).toBeVisible();
  await expect(page.locator("#how")).toBeVisible();
  await expect(page.locator("#pricing")).toBeVisible();
  await expect(page.locator("#contact")).toBeVisible();
  await expect(page.getByRole("navigation", { name: /primary/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /skip to content/i })).toBeAttached();
  await expect(page.getByRole("contentinfo")).toBeVisible();
});

test("all four palettes switchable", async ({ page }) => {
  await page.goto("/");
  for (const name of [/paper & terracotta/i, /1-bit paper & ink/i, /retro 4-color/i, /cool mono \+ blue/i]) {
    await page.getByRole("button", { name }).click();
  }
  const theme = await page.evaluate(() => document.documentElement.dataset.theme);
  expect(theme).toBe("cool-mono");
});

test("reduced motion: no canvas animation requirement", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("canvas")).toBeVisible();
});

test("responsive mobile + desktop", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});
