import {test, expect} from "@playwright/test";

const widths = [
    320,
    390,
    768,
    1024,
    1920,
];

for (const width of widths) {
    test(`homepage fits a ${width}px viewport`, async ({page}) => {
        await page.setViewportSize({
            width,
            height: 900,
        });

        await page.goto("/");

        await expect(
            page.getByRole("heading", {level: 1})
        ).toBeVisible();

        await expect(
            page.getByRole("heading", {
                name: "Central Essentials",
                exact: true,
            })
        ).toBeVisible();

        await page.evaluate(() => document.fonts.ready);

        await expect.poll(async () => {
            return page.evaluate(() => {
                const root = document.documentElement;

                return root.scrollWidth <= root.clientWidth + 1;
            });
        }).toBe(true);
    });
}

test("mobile navigation opens and closes", async ({page}) => {
    await page.setViewportSize({
        width: 390,
        height: 844,
    });

    await page.goto("/");

    const menuButton = page.getByRole("button", {
        name: "Open menu",
    });

    await menuButton.click();

    await expect(
        page.getByRole("navigation", {
            name: "Main navigation",
        })
    ).toBeVisible();

    await page.keyboard.press("Escape");

    await expect(menuButton).toBeFocused();

    await expect(
        page.getByRole("navigation", {
            name: "Main navigation",
        })
    ).toBeHidden();
});

test("keyboard users can skip the navigation", async ({page}) => {
    await page.goto("/");

    await page.keyboard.press("Tab");

    await expect(
        page.getByRole("link", {
            name: "Skip to main content",
        })
    ).toBeFocused();

    await page.keyboard.press("Enter");

    await expect(
        page.locator("#main-content")
    ).toBeFocused();
});
