// the apps, used the way a person uses them: install, open, use, come back
const { test, expect } = require("@playwright/test");
const path = require("path");

const URL = "file://" + path.resolve(__dirname, "../braun-app.html");

async function start(page, state = { v: 1 }) {
  await page.route(/^https?:/, (r) => r.abort());
  await page.addInitScript(
    ([k, v]) => {
      if (sessionStorage.getItem("seeded")) return;
      sessionStorage.setItem("seeded", "1");
      localStorage.setItem(k, v);
    },
    ["dotflo.v1", JSON.stringify(state)]
  );
  await page.goto(URL);
}
const phone = (page) => page.locator(".p");
const title = (page) => page.locator(".app h2");
const body = (page) => page.locator(".app .ab");
const go = (page, k, arg) => page.evaluate(([a, b]) => T.app(a, b), [k, arg]);
async function search(page, q) {
  await page.locator(".pill").click();
  await page.keyboard.type(q);
  await page.keyboard.press("Enter");
  await expect(phone(page)).toHaveClass(/inapp/);
}
const doit = (page, a) => page.locator(`.app [data-do="${a}"]`);

test.describe("install, open, remove", () => {
  test("an app from the store takes time, then opens and works", async ({
    page,
  }) => {
    await start(page);
    await expect(page.locator(".dg [data-k=reddit]")).toHaveCount(0);
    await search(page, "store");
    await expect(title(page)).toContainText("Store");
    await doit(page, "get:reddit").click();
    await expect(doit(page, "get:reddit")).toHaveCount(0);
    await expect(body(page)).toContainText("%");
    await page.waitForFunction(() => T.INST.has("reddit"), null, {
      timeout: 15000,
    });

    await page.keyboard.press("Escape");
    await search(page, "reddit");
    await expect(title(page)).toContainText("reddit");
    await doit(page, "like:0").click();
    await expect(doit(page, "like:0")).toHaveAttribute("aria-pressed", "true");
    await doit(page, "open:0").first().click();
    await page.locator(".app [name=c]").fill("same here");
    await page.keyboard.press("Enter");
    await expect(body(page)).toContainText("same here");

    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");
    await page.reload();
    await page.locator(".pill").click();
    await page.keyboard.type("redd");
    await expect(page.locator(".dg [data-k=reddit]").first()).toBeVisible();
  });

  test("uninstalling asks first and takes the app off home", async ({
    page,
  }) => {
    await start(page);
    await go(page, "settings");
    await doit(page, "apps").click();
    await doit(page, "rm:youtube").click();
    await page.locator("[data-q=no]").click();
    expect(await page.evaluate(() => T.INST.has("youtube"))).toBe(true);
    await doit(page, "rm:youtube").click();
    await page.locator("[data-q=yes]").click();
    expect(await page.evaluate(() => T.INST.has("youtube"))).toBe(false);
    await page.reload();
    expect(await page.evaluate(() => T.INST.has("youtube"))).toBe(false);
  });

  test("an app on the tray goes when it is uninstalled", async ({ page }) => {
    await start(page);
    await go(page, "info", "gmail");
    await page.locator('.app [data-p="rm:gmail"]').click();
    await page.locator("[data-q=yes]").click();
    await expect(phone(page)).not.toHaveClass(/inapp/);
    await expect(page.locator(".tray [data-a=gmail]")).toHaveCount(0);
    await expect(page.locator(".tray .add")).toHaveCount(1);
  });

  test("without a connection the store cannot install", async ({ page }) => {
    await start(page);
    await go(page, "settings");
    await doit(page, "t:air:1").click();
    await expect(body(page)).toContainText("radios off");
    await page.keyboard.press("Escape");
    await go(page, "store");
    await expect(body(page)).toContainText("no connection");
    await doit(page, "get:tokn").click();
    expect(await page.evaluate(() => T.INST.has("tokn"))).toBe(false);
  });
});

test.describe("tools", () => {
  test("the calculator calculates", async ({ page }) => {
    await start(page);
    await search(page, "calculator");
    for (const k of ["1", "2", "×", "4"]) await doit(page, `k:${k}`).click();
    await expect(title(page)).toContainText("= 48");
    await doit(page, "k:=").click();
    await expect(title(page)).toContainText("48");
    await doit(page, "k:C").click();
    await expect(title(page)).toContainText("tap the keys");
  });

  test("notes are written with the phone's keyboard and kept", async ({
    page,
  }) => {
    await start(page);
    await go(page, "notes");
    await doit(page, "new").click();
    await expect(phone(page)).toHaveClass(/kbo/);
    for (const k of ["m", "i", "l", "k"])
      await page.locator(`.kbd [data-g=${k}]`).click();
    await expect(page.locator(".app textarea")).toHaveValue("milk");
    await doit(page, "back").click();
    await expect(body(page)).toContainText("milk");
    await expect(phone(page)).not.toHaveClass(/kbo/);
    await page.reload();
    await go(page, "notes");
    await expect(body(page)).toContainText("milk");
    await page.locator('.app [data-do^="del:"]').first().click();
    await expect(body(page)).toContainText("nothing written");
  });

  test("an empty note is not kept", async ({ page }) => {
    await start(page);
    await go(page, "notes");
    await doit(page, "new").click();
    await doit(page, "back").click();
    await expect(body(page)).toContainText("nothing written");
  });

  test("events are added to a day and kept", async ({ page }) => {
    await start(page);
    await go(page, "calendar");
    await doit(page, "add").click();
    await page.locator(".app [name=n]").fill("dentist");
    await doit(page, "save").click();
    await expect(body(page)).toContainText("dentist");
    await page.reload();
    await go(page, "calendar");
    await expect(body(page)).toContainText("dentist");
  });

  test("an event needs a name", async ({ page }) => {
    await start(page);
    await go(page, "calendar");
    await doit(page, "add").click();
    await doit(page, "save").click();
    await expect(page.locator(".u-toast")).toContainText("name the event");
  });

  test("stopwatch counts and the timer rings", async ({ page }) => {
    await start(page);
    await go(page, "clock");
    await doit(page, "tab:sw").click();
    await doit(page, "sws").click();
    await page.waitForTimeout(700);
    await doit(page, "sws").click();
    await expect(page.locator(".app .u-big")).not.toHaveText("00:00.00");
    await doit(page, "swr").click();
    await expect(page.locator(".app .u-big")).toHaveText("00:00.00");

    await page.evaluate(() => T.tm(2));
    await expect(page.locator(".st h2")).toContainText("Timer", {
      timeout: 8000,
    });
    await page.locator("[data-q=off]").click();
  });

  test("alarms are added, switched and removed", async ({ page }) => {
    await start(page);
    await go(page, "clock");
    await doit(page, "tab:alarm").click();
    await doit(page, "anew").click();
    await page.locator(".app [name=t]").fill("06:30");
    await doit(page, "asave").click();
    await expect(body(page)).toContainText("06:30");
    await doit(page, "aoff:0").click();
    await expect(title(page)).toContainText("0 on");
    await doit(page, "adel:0").click();
    await expect(body(page)).toContainText("no alarms");
  });

  test("the terminal runs commands", async ({ page }) => {
    await start(page);
    await page.evaluate(() => T.INST.add("termux"));
    await go(page, "termux");
    await page.locator(".app [name=cmd]").fill("echo hi there");
    await page.keyboard.press("Enter");
    await page.locator(".app [name=cmd]").fill("calc 2*3");
    await page.keyboard.press("Enter");
    await expect(page.locator(".u-term")).toContainText("hi there");
    await expect(page.locator(".u-term")).toContainText("6");
  });

  test("the token counter counts as you type", async ({ page }) => {
    await start(page);
    await page.evaluate(() => T.INST.add("tokn"));
    await go(page, "tokn");
    await page.locator(".app textarea").fill("one two three four");
    await expect(page.locator(".u-w")).toHaveText("4");
    await expect(page.locator(".u-c")).toHaveText("18");
    await expect(page.locator(".u-n")).toHaveText("5");
  });
});

test.describe("people", () => {
  test("a new contact can be found, called and removed", async ({ page }) => {
    await start(page);
    await go(page, "contacts");
    await doit(page, "add").click();
    await page.locator(".app [name=n]").fill("zed");
    await page.locator(".app [name=t]").fill("555 0199");
    await doit(page, "save").click();
    await expect(body(page)).toContainText("zed");
    await page.keyboard.press("Escape");
    await search(page, "zed");
    await expect(title(page)).toContainText("zed");
    await expect(title(page)).toContainText("phone");
    await page.keyboard.press("Escape");
    await go(page, "contacts");
    await doit(page, "one:zed").click();
    await doit(page, "rm").click();
    await expect(body(page)).not.toContainText("zed");
  });

  test("a bad contact is refused", async ({ page }) => {
    await start(page);
    await go(page, "contacts");
    await doit(page, "add").click();
    await page.locator(".app [name=n]").fill("<b>x</b>");
    await page.locator(".app [name=t]").fill("555");
    await doit(page, "save").click();
    await expect(page.locator(".u-toast")).toContainText("letters and numbers");
  });

  test("dialing a saved number calls the person and shows in recents", async ({
    page,
  }) => {
    await start(page);
    await go(page, "phone");
    for (const k of "5550101") await doit(page, `key:${k}`).click();
    await expect(title(page)).toContainText("maya");
    await doit(page, "dial").click();
    await expect(title(page)).toContainText("maya");
    await page.locator(".app .end").click();
    await page.evaluate(() => T.mount("phone", "recents"));
    await expect(body(page)).toContainText("maya");
  });

  test("chats answer back and each app has its own threads", async ({
    page,
  }) => {
    await start(page);
    await go(page, "whatsapp");
    await doit(page, "open:mom").click();
    await page.locator(".app [name=msg]").fill("hi mom");
    await page.keyboard.press("Enter");
    await expect(page.locator(".app .th p.me").last()).toHaveText("hi mom");
    await expect(page.locator(".app .th p:not(.me)")).toHaveCount(2, {
      timeout: 5000,
    });
    await doit(page, "back").click();
    await expect(body(page)).toContainText("arjun");
    await page.evaluate(() => T.INST.add("slack"));
    await go(page, "slack");
    await expect(body(page)).toContainText("#general");
    await go(page, "messages");
    await expect(body(page)).toContainText("your code is 4821");
  });

  test("mail is read, answered and listed as sent", async ({ page }) => {
    await start(page);
    await go(page, "gmail");
    await expect(title(page)).toContainText("6 unread");
    await doit(page, "rd:m1").click();
    await doit(page, "reply").click();
    await expect(page.locator(".app [name=to]")).toHaveValue("maya");
    await page.locator(".app textarea").fill("7 is fine");
    await doit(page, "send").click();
    await expect(body(page)).toContainText("re: 7 pm?");
    await doit(page, "tab:in").click();
    await expect(title(page)).toContainText("5 unread");
  });

  test("mail needs a recipient", async ({ page }) => {
    await start(page);
    await page.evaluate(() => T.mount("gmail", "compose"));
    await doit(page, "send").click();
    await expect(page.locator(".u-toast")).toContainText("recipient");
  });
});

test.describe("media and places", () => {
  test("the music app and the home display play the same song", async ({
    page,
  }) => {
    await start(page);
    await expect(page.locator(".cap")).toContainText("self control");
    await go(page, "spotify");
    await doit(page, "nx").click();
    await expect(title(page)).toContainText("night drive");
    await page.keyboard.press("Escape");
    await expect(page.locator(".cap")).toContainText("night drive");
    await go(page, "spotify");
    await doit(page, "pp").click();
    await expect(title(page)).toContainText("paused");
    await expect(page.locator(".row")).toHaveClass(/off/);
  });

  test("the camera asks, shoots, and the photo lands in photos", async ({
    page,
  }) => {
    await start(page);
    await go(page, "camera");
    await expect(body(page)).toContainText("Allow dotflo");
    await doit(page, "cam:no").click();
    await expect(body(page)).toContainText("camera is off");
    await doit(page, "cam:ask").click();
    await doit(page, "cam:yes").click();
    await doit(page, "shot").click();
    await doit(page, "gal").click();
    await expect(title(page)).toContainText("7 items");
    await page.reload();
    await go(page, "photos");
    await expect(title(page)).toContainText("7 items");
    await doit(page, "one:0").click();
    await doit(page, "del").click();
    await expect(title(page)).toContainText("6 items");
  });

  test("maps draws a route to a place", async ({ page }) => {
    await start(page);
    await go(page, "maps");
    await page.locator(".app [name=q]").fill("caf");
    await expect(body(page)).not.toContainText("gym");
    await doit(page, "go:cafe").click();
    await expect(title(page)).toContainText("210 m");
    await expect(body(page)).toContainText("arrive at cafe");
    await doit(page, "back").click();
    await expect(body(page)).toContainText("cafe");
    await expect(body(page)).not.toContainText("gym");
    await page.locator(".app [name=q]").fill("");
    await expect(body(page)).toContainText("gym");
  });

  test("the browser follows links, searches and goes offline", async ({
    page,
  }) => {
    await start(page);
    await go(page, "chrome");
    await page.locator(".app [name=url]").fill("news.example");
    await page.keyboard.press("Enter");
    await expect(page.locator(".u-pg")).toContainText("Three stories");
    await doit(page, "go:news.example/1").click();
    await expect(page.locator(".u-pg")).toContainText("quiet week");
    await doit(page, "pv").click();
    await expect(page.locator(".u-pg")).toContainText("Three stories");
    await doit(page, "hm").click();
    await page.locator(".app [name=q]").fill("weather");
    await page.keyboard.press("Enter");
    await expect(page.locator(".u-pg")).toContainText("27° and clear");
    await page.locator(".app [name=url]").fill("nowhere.example");
    await page.keyboard.press("Enter");
    await expect(page.locator(".u-pg")).toContainText("Can't reach");

    await page.evaluate(() => (T.DATA.set.wifi = false));
    await page.locator(".app [name=url]").fill("news.example");
    await page.keyboard.press("Enter");
    await expect(page.locator(".u-pg")).toContainText("No connection");
  });

  test("do not disturb quiets the message display", async ({ page }) => {
    await start(page);
    await expect(page.locator(".tag")).toContainText("message");
    await go(page, "settings");
    await doit(page, "t:dnd:1").click();
    await page.keyboard.press("Escape");
    await expect(page.locator(".tag")).not.toContainText("message");
  });
});

test.describe("on a phone", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });

  test("the phone fills the screen and nothing scrolls the page", async ({
    page,
  }) => {
    await start(page);
    const b = await phone(page).boundingBox();
    expect(b.x).toBeGreaterThanOrEqual(-1);
    expect(b.y).toBeGreaterThanOrEqual(-1);
    expect(b.x + b.width).toBeLessThanOrEqual(391);
    expect(b.y + b.height).toBeLessThanOrEqual(845);
    expect(Math.max(390 - b.width, 844 - b.height)).toBeLessThan(40);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth
      )
    ).toBe(true);
    expect(await page.locator("aside").isVisible()).toBe(false);
  });

  test("tap, type with the phone's keyboard, and the screen stays put", async ({
    page,
  }) => {
    await start(page);
    await page.locator(".tray [data-a=whatsapp]").tap();
    await page.locator('.app [data-do="open:mom"]').tap();
    await page.locator(".app [name=msg]").tap();
    await expect(phone(page)).toHaveClass(/kbo/);
    expect(
      await page.locator(".app [name=msg]").evaluate((e) => e.inputMode)
    ).toBe("none");
    for (const k of ["o", "k"]) await page.locator(`.kbd [data-g=${k}]`).tap();
    await page.locator('.app [data-do="send"]').tap();
    await expect(page.locator(".app .th p.me").last()).toHaveText("ok");
    expect(await phone(page).evaluate((p) => p.scrollTop)).toBe(0);
    await page.evaluate(() => T.leave());
    await expect(phone(page)).not.toHaveClass(/kbo/);
  });

  test("a swipe up opens the app list and the close key shuts it", async ({
    page,
  }) => {
    await start(page);
    const c = await page.locator(".cap").boundingBox();
    await page.mouse.move(c.x + 20, c.y + 20);
    await page.mouse.down();
    await page.mouse.move(c.x + 20, c.y - 150, { steps: 8 });
    await page.mouse.up();
    await expect(phone(page)).toHaveClass(/open/);
    await page.locator(".cl").tap();
    await expect(phone(page)).not.toHaveClass(/open/);
  });
});
