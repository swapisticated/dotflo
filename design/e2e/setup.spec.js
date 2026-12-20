// the first-run journey in design/setup.html, start to home, the way a person taps through it
const { test, expect } = require("@playwright/test");
const path = require("path");

const URL = "file://" + path.resolve(__dirname, "../setup.html");

async function open(page) {
  await page.route(/^https?:/, (r) => r.abort());
  await page.goto(URL);
}
const head = (page) => page.locator(".p > .hd");
const next = (page) => page.locator(".ft .pr");
const sys = (page, name) => page.locator(".sys").getByRole("button", { name, exact: false }).first();

async function toStep(page, id) {
  await page.evaluate((i) => T.go(T.steps.indexOf(i)), id);
  await page.waitForTimeout(300);
}

test("everything allowed, new accent, four apps, ends on home", async ({ page }) => {
  await open(page);
  await expect(head(page)).toContainText("Hello.");
  await next(page).click();

  // make it home: only picking dotflo moves on
  await expect(head(page)).toContainText("Make it home");
  await next(page).click();
  await expect(page.locator(".sys")).toBeVisible();
  await expect(sys(page, "always")).toBeDisabled();
  await page.getByLabel("Launcher").check();
  await sys(page, "always").click();
  await expect(page.locator(".bd p").first()).toContainText("kept your old home screen");
  await next(page).click();
  await page.getByLabel("dotflo").check();
  await sys(page, "always").click();

  // notification access: the switch, android's confirm, back
  await expect(head(page)).toContainText("Messages");
  await next(page).click();
  await page.getByRole("checkbox").click();
  await sys(page, "allow").click();
  await expect(page.getByRole("checkbox")).toBeChecked();
  await sys(page, "back").click();

  await expect(head(page)).toContainText("People");
  await next(page).click();
  await sys(page, "Allow").click();

  await expect(head(page)).toContainText("Weather");
  await next(page).click();
  await expect(page.getByLabel("Approximate")).toBeChecked();
  await sys(page, "While using").click();

  // look
  await expect(head(page)).toContainText("The accent");
  await page.getByLabel("accent #6aa9ff").click();
  expect(await page.locator(".p").evaluate((e) => e.style.getPropertyValue("--acc"))).toBe("#6aa9ff");
  await next(page).click();

  // display
  // the headline here follows the display, so the step is told by the counter
  await expect(page.locator(".p > .tag span")).toHaveText("7/9");
  await expect(page.locator(".pri .off")).toHaveCount(0);
  await next(page).click();

  // apps: needs exactly four
  await expect(head(page)).toContainText("Pick four apps");
  // four are suggested; clearing them leaves the button off until four are picked again
  for (const k of ["whatsapp", "chrome", "gmail", "maps"]) await page.getByLabel(k).click();
  await expect(next(page)).toBeDisabled();
  await page.getByLabel("whatsapp").click();
  await page.getByLabel("chrome").click();
  await page.getByLabel("gmail").click();
  await expect(next(page)).toContainText("pick 1 more");
  await page.getByLabel("maps").click();
  await page.getByLabel("spotify").click(); // a fifth is ignored
  await expect(page.locator(".og [aria-pressed=true]")).toHaveCount(4);
  await next(page).click();

  // recap
  await expect(head(page)).toContainText("All set");
  await expect(page.locator(".rc")).toContainText("messages and music");
  await expect(page.locator(".rc .no")).toHaveCount(0);
  await expect(page.locator(".rc")).toContainText("whatsapp · chrome · gmail · maps");
  await next(page).click();

  // home
  await expect(page.locator(".p")).toHaveClass(/gh/);
  await expect(page.locator(".home .tray .a")).toHaveCount(4);
  const tag = page.locator(".home .tag span");
  await expect(tag).toHaveText("time 1/3");
  await page.locator(".home .fld").click();
  await expect(tag).toHaveText("day 2/3");
});

test("every permission can be refused and the recap says so", async ({ page }) => {
  await open(page);
  await toStep(page, "notif");
  await page.getByRole("button", { name: "not now" }).click();
  await expect(head(page)).toContainText("People");
  await next(page).click();
  await sys(page, "Don't allow").click();
  await expect(head(page)).toContainText("Weather");
  await next(page).click();
  await sys(page, "Don't allow").click();

  await expect(head(page)).toContainText("The accent");
  await next(page).click();
  // without notification access the display says why it stays on the time
  await expect(page.locator(".pri .off")).toHaveCount(2);
  await expect(page.locator(".bd .nt").last()).toContainText("stays on the time");
  await page.getByRole("button", { name: "off", exact: true }).click();
  await next(page).click();
  await toStep(page, "done");
  await expect(page.locator(".rc .no")).toHaveCount(4); // home app was never set, plus three refusals
  await expect(page.locator(".rc")).toContainText("off, allow in settings");
});

test("notification access can be denied at android's confirm", async ({ page }) => {
  await open(page);
  await toStep(page, "notif");
  await next(page).click();
  await page.getByRole("checkbox").click();
  await sys(page, "deny").click();
  await expect(page.getByRole("checkbox")).not.toBeChecked();
  await sys(page, "back").click();
  await expect(head(page)).toContainText("People");
  await toStep(page, "done");
  await expect(page.locator(".rc")).toContainText("messages and music");
  expect(await page.evaluate(() => T.S.notif)).toBe(false);
});

test("back button and escape go back a step", async ({ page }) => {
  await open(page);
  await expect(page.locator(".bk")).toBeHidden();
  await next(page).click();
  await expect(page.locator(".bk")).toBeVisible();
  await page.locator(".bk").click();
  await expect(head(page)).toContainText("Hello.");
  await next(page).click();
  await page.keyboard.press("Escape");
  await expect(head(page)).toContainText("Hello.");
});

test("start again forgets every choice", async ({ page }) => {
  await open(page);
  await toStep(page, "look");
  await page.getByLabel("accent #6aa9ff").click();
  await page.locator(".rs").click();
  await expect(head(page)).toContainText("Hello.");
  expect(await page.evaluate(() => T.S.acc)).toBe("#ff5a1f");
});

test("dark only: no light fill on any button, and no theme switch", async ({ page }) => {
  await open(page);
  await expect(page.getByText("light / dark")).toHaveCount(0);
  const light = (c) => {
    const m = c.match(/\d+/g).map(Number);
    return (m[0] + m[1] + m[2]) / 3 > 140 && (m[3] ?? 1) !== 0;
  };
  for (const id of T_STEPS) {
    await page.evaluate((i) => T.go(T.steps.indexOf(i)), id);
    await page.waitForTimeout(260);
    const bad = await page.evaluate(() =>
      [...document.querySelectorAll(".p button, .p .a")]
        .filter((b) => b.offsetParent)
        .filter((b) => !b.style.background)
        .map((b) => getComputedStyle(b).backgroundColor)
        .filter((c) => {
          const m = c.match(/[\d.]+/g).map(Number);
          return m.length < 4 || m[3] > 0 ? (m[0] + m[1] + m[2]) / 3 > 120 : false;
        }),
    );
    expect(bad, id).toEqual([]);
  }
});
const T_STEPS = ["hello", "home", "notif", "contacts", "loc", "look", "auto", "apps", "done"];
