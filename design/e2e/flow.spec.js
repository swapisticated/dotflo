// end-to-end flows through the prototype, the way a person uses it:
// mouse down, hold and drag stand in for a finger
const { test, expect } = require("@playwright/test");
const path = require("path");

const URL = "file://" + path.resolve(__dirname, "../braun-app.html");
const KEY = "dotflo.v1";

async function go(page) {
  // icon fonts come from the web; behaviour does not depend on them
  await page.route(/^https?:/, (r) => r.abort());
  await page.goto(URL);
}

// someone who finished the setup before. seeds storage once per tab, so a
// reload reads back what the page itself saved
async function returning(page, state = { v: 1 }) {
  await page.addInitScript(
    ([k, v]) => {
      if (sessionStorage.getItem("seeded")) return;
      sessionStorage.setItem("seeded", "1");
      localStorage.setItem(k, v);
    },
    [KEY, typeof state === "string" ? state : JSON.stringify(state)],
  );
  await go(page);
}

async function centre(loc) {
  const b = await loc.boundingBox();
  return [b.x + b.width / 2, b.y + b.height / 2];
}

async function hold(page, loc, ms = 700) {
  const [x, y] = await centre(loc);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.waitForTimeout(ms);
  await page.mouse.up();
}

async function swipeUp(page, loc) {
  const [x, y] = await centre(loc);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y - 90, { steps: 6 });
  await page.mouse.up();
}

// a spot on home with nothing on it: under the song title, above the dock
async function holdEmptySpot(page) {
  const b = await page.locator(".p").boundingBox();
  await page.mouse.move(b.x + 180, b.y + 640);
  await page.mouse.down();
  await page.waitForTimeout(700);
  await page.mouse.up();
}

async function search(page, q) {
  await page.locator(".pill").click();
  await page.keyboard.type(q);
  await page.keyboard.press("Enter");
}

const phone = (page) => page.locator(".p");
const appTitle = (page) => page.locator(".app h2");
const tray = (page) =>
  page
    .locator(".tray [data-slot]")
    .evaluateAll((bs) => bs.map((b) => b.dataset.a));

test.describe("first run", () => {
  test("a new user sets dotflo up and lands on a home that stays", async ({
    page,
  }) => {
    await go(page);
    await expect(page.locator(".ob h2")).toContainText("Hello.");
    await page.locator(".ob [data-x=next]").click();

    await expect(page.locator(".ob h2")).toContainText("Make it home");
    await page.locator(".ob [data-x=next]").click();
    const sys = page.locator(".sys");
    await expect(sys).toBeVisible();
    await expect(sys.locator("[data-y=always]")).toBeDisabled();
    await sys.locator("input[value=dotflo]").check();
    await sys.locator("[data-y=always]").click();

    await expect(page.locator(".ob h2")).toContainText("Pick four apps");
    for (const k of ["whatsapp", "chrome", "youtube", "notes"])
      await page.locator(`.ob [data-o=${k}]`).click();
    await page.locator(".ob [data-x=next]").click();

    await expect(page.locator(".ob h2")).toContainText("Messages and music");
    await page.locator(".ob [data-x=next]").click();
    await sys.locator("input[name=na]").check();
    await sys.locator("[data-y=back]").click();

    await expect(phone(page)).not.toHaveClass(/obn/);
    expect(await tray(page)).toEqual(["gmail", "maps", "youtube", "notes"]);
    await expect(page.locator(".hd")).toContainText("maya");

    await page.reload();
    await expect(phone(page)).not.toHaveClass(/obn/);
    expect(await tray(page)).toEqual(["gmail", "maps", "youtube", "notes"]);
  });

  test("picking the other launcher keeps you on that step", async ({
    page,
  }) => {
    await go(page);
    await page.locator(".ob [data-x=next]").click();
    await page.locator(".ob [data-x=next]").click();
    await page.locator(".sys input[value=other]").check();
    await page.locator(".sys [data-y=once]").click();
    await expect(page.locator(".sys")).toBeHidden();
    await expect(page.locator(".ob h2")).toContainText("Make it home");
    await expect(page.locator(".ob p")).toContainText("pick dotflo");
  });

  test("without notification access the display skips messages", async ({
    page,
  }) => {
    await go(page);
    await page.locator(".ob [data-x=next]").click();
    await page.locator(".ob [data-x=next]").click();
    await page.locator(".sys input[value=dotflo]").check();
    await page.locator(".sys [data-y=always]").click();
    await page.locator(".ob [data-x=next]").click();
    await page.locator(".ob [data-x=skip]").click();
    await expect(phone(page)).not.toHaveClass(/obn/);
    await expect(page.locator(".tag")).toContainText("time");
  });

  test("leaving half way through starts the setup again", async ({ page }) => {
    await go(page);
    await page.locator(".ob [data-x=next]").click();
    await page.reload();
    await expect(page.locator(".ob h2")).toContainText("Hello.");
  });
});

test.describe("home", () => {
  test("search opens an app; the home bar and Esc bring you back", async ({
    page,
  }) => {
    await returning(page);
    await search(page, "ma");
    await expect(phone(page)).toHaveClass(/inapp/);
    await expect(appTitle(page)).toContainText(/maps/i);

    await swipeUp(page, page.locator(".app .hb"));
    await expect(phone(page)).not.toHaveClass(/inapp/);

    await page.locator(".tray [data-a=chrome]").click();
    await expect(appTitle(page)).toContainText("Browser");
    await page.keyboard.press("Escape");
    await expect(phone(page)).not.toHaveClass(/inapp/);
  });

  test("a reply from the display shows up in the chat", async ({ page }) => {
    await returning(page);
    await expect(page.locator(".tag")).toContainText("message");
    await page.locator(".fld").click();
    await expect(page.locator(".st h2")).toContainText("maya");
    await page.locator(".st input").fill("on my way");
    await page.keyboard.press("Enter");
    await expect(page.locator(".hd")).toContainText("Sent");

    await page.locator(".tray [data-a=whatsapp]").click();
    await page.locator('.app [data-do="open:maya"]').click();
    const th = page.locator(".app .th");
    await expect(th.locator("p").first()).toHaveText("see you tomorrow?");
    await expect(th.locator("p.me").last()).toHaveText("on my way");

    await page.locator(".app input").fill("see you");
    await page.keyboard.press("Enter");
    await expect(th.locator("p.me").last()).toHaveText("see you");
  });

  test("calls a person found in search, then hangs up", async ({ page }) => {
    await returning(page);
    await search(page, "maya");
    await expect(appTitle(page)).toContainText("maya");
    await expect(appTitle(page)).toContainText("phone");
    await expect(page.locator(".app .tm")).toHaveText(/^0:0\d$/, {
      timeout: 5000,
    });
    await page.locator(".app .end").click();
    await expect(phone(page)).not.toHaveClass(/inapp/);
  });

  test("a dock shortcut calls a person", async ({ page }) => {
    await returning(page);
    await hold(page, page.locator(".dock [data-a=phone]"));
    await page.locator(".pop [data-s=maya]").click();
    await expect(appTitle(page)).toContainText("maya");
    await expect(appTitle(page)).toContainText("phone");
  });

  test("a sum from search shows its answer", async ({ page }) => {
    await returning(page);
    await search(page, "12*4");
    await expect(appTitle(page)).toContainText("= 48");
    await expect(appTitle(page)).toContainText("12*4");
  });

  test("app info hides an app from the list", async ({ page }) => {
    await returning(page);
    await hold(page, page.locator(".tray [data-a=chrome]"));
    await page.locator('.pop [data-m="info:chrome"]').click();
    await expect(appTitle(page)).toContainText("app info");
    await page.locator('.app [data-p="hide:chrome"]').click();
    await expect(phone(page)).not.toHaveClass(/inapp/);

    await swipeUp(page, page.locator(".cap"));
    await expect(phone(page)).toHaveClass(/open/);
    await expect(page.locator(".dg [data-k=chrome]")).toHaveCount(0);
    await expect(page.locator(".dg [data-h]")).toContainText("hidden · 1");

    await page.reload();
    await page.locator(".pill").click();
    await expect(page.locator(".dg [data-k=chrome]")).toHaveCount(0);
  });

  test("theme and accent survive a reload", async ({ page }) => {
    await returning(page);
    await holdEmptySpot(page);
    await expect(page.locator(".st h2")).toContainText("Settings");
    await page.locator("[data-set=light]").click();
    await page.locator('[data-set="acc:#6aa9ff"]').click();
    await expect(phone(page)).not.toHaveClass(/dark/);

    await page.reload();
    await expect(phone(page)).not.toHaveClass(/dark/);
    expect(
      await phone(page).evaluate((p) => p.style.getPropertyValue("--acc")),
    ).toBe("#6aa9ff");
  });

  test("tasks are added, ticked, removed and kept", async ({ page }) => {
    await returning(page);
    const openTasks = async () => {
      await page.locator('.md [data-m="4"]').click();
      await hold(page, page.locator(".fld"));
      await expect(page.locator(".st h2")).toContainText("Tasks");
    };
    await openTasks();
    await expect(page.locator(".st input")).toHaveCount(0);
    await page.locator('[aria-label="remove gym"]').click();
    await page.locator(".st input").fill("call the bank");
    await page.keyboard.press("Enter");
    await page.locator('[aria-label="done: call the bank"]').click();
    await expect(
      page.locator('[aria-label="done: call the bank"]'),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".st h2")).toContainText("3 of 5 done");

    await page.reload();
    await openTasks();
    const rows = page.locator(".st .tk > span");
    await expect(rows).toHaveText([
      "read 20 pages",
      "water the plants",
      "fix the bike",
      "reply to maya",
      "call the bank",
    ]);
    await page.keyboard.press("Escape");
    await expect(page.locator(".hd")).toContainText("3 of 5 done");
  });

  test("first run forgets everything", async ({ page }) => {
    await returning(page, { v: 1, dark: false });
    await expect(phone(page)).not.toHaveClass(/dark/);
    await page.locator(".fr").click();
    await expect(page.locator(".ob h2")).toContainText("Hello.");
  });
});

test.describe("saved state", () => {
  test("unreadable storage starts the setup", async ({ page }) => {
    await returning(page, "{not json");
    await expect(page.locator(".ob h2")).toContainText("Hello.");
  });

  test("bad pieces are dropped, good ones kept", async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e));
    await returning(page, {
      v: 1,
      dark: false,
      tray: ["<img src=x onerror=alert(1)>", "chrome", "gmail", "maps"],
      dock: ["camera", "phone"],
      names: { chrome: "<b>web</b>", gmail: "mail" },
      tasks: [[123, true]],
      use: { maps: -4 },
    });
    await expect(phone(page)).not.toHaveClass(/obn/);
    await expect(phone(page)).not.toHaveClass(/dark/);
    expect(await tray(page)).toEqual(["whatsapp", "chrome", "gmail", "maps"]);
    expect(
      await page
        .locator(".dock [data-slot]")
        .evaluateAll((bs) => bs.map((b) => b.dataset.a)),
    ).toEqual(["camera", "phone"]);
    await page.locator(".pill").click();
    await expect(page.locator(".dg [data-k=chrome]").first()).toContainText(
      "chrome",
    );
    await expect(page.locator(".dg [data-k=gmail]").first()).toContainText(
      "mail",
    );
    await page.locator('.md [data-m="4"]').click();
    await expect(page.locator(".hd")).toContainText("2 of 5 done");
    expect(errors).toEqual([]);
  });

  test("a rename that is not a plain name is refused", async ({ page }) => {
    await returning(page);
    await swipeUp(page, page.locator(".cap"));
    // the list slides up; hold only once it has stopped
    await page
      .locator(".dr")
      .evaluate((e) => Promise.all(e.getAnimations().map((a) => a.finished)));
    await hold(page, page.locator(".dg .al[data-k=chrome]"));
    await page.locator('.pop [data-m="ren:chrome"]').click();
    await page.keyboard.type("<b>");
    await page.keyboard.press("Enter");
    await expect(page.locator(".dr h2")).toContainText("letters and numbers");
    await page.locator(".sb input").fill("web");
    await page.keyboard.press("Enter");
    await expect(page.locator(".dg .al[data-k=chrome]")).toContainText("web");
  });
});
