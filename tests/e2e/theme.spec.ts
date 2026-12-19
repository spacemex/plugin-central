import {test, expect} from "@playwright/test";

test("light theme persists after refreshing", async ({page}) => {
    await page.goto("/");

    await page.getByRole("button", {
        name: "Light theme",
        exact: true,
    }).click();

    await expect(page.locator("html")).toHaveAttribute(
        "data-theme",
        "light"
    );

    await page.reload();

    await expect(page.locator("html")).toHaveAttribute(
        "data-theme",
        "light"
    );
});

test("dark theme overrides the system preference", async ({page}) => {
    await page.emulateMedia({
        colorScheme: "light",
    });

    await page.goto("/");

    await page.getByRole("button", {
        name: "Dark theme",
        exact: true,
    }).click();

    await expect(page.locator("html")).toHaveAttribute(
        "data-theme",
        "dark"
    );

    await expect(page.locator("body")).toHaveCSS(
        "background-color",
        "rgb(30, 30, 46)"
    );

    await page.reload();

    await expect(page.locator("html")).toHaveAttribute(
        "data-theme",
        "dark"
    );
});

test("system theme follows operating system appearance", async ({page}) => {
    await page.emulateMedia({
        colorScheme: "dark",
    });

    await page.goto("/");

    await page.getByRole("button", {
        name: "System theme",
        exact: true,
    }).click();

    await expect(page.locator("html")).toHaveAttribute(
        "data-theme",
        "dark"
    );

    await page.emulateMedia({
        colorScheme: "light",
    });

    await expect(page.locator("html")).toHaveAttribute(
        "data-theme",
        "light"
    );
});
