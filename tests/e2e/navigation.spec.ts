import {test, expect} from "@playwright/test";

test("homepage renders successfully", async ({page}) => {
    await page.goto("/");

    await expect(page).toHaveTitle("Plugin Central");

    await expect(
        page.getByRole("heading", {level: 1})
    ).toContainText("Your world.");

    await expect(
        page.getByRole("heading", {name: "Featured projects"})
    ).toBeVisible();
});

test("navigation links open the correct pages", async ({page}) => {
    await page.goto("/");

    const navigation = page.getByRole("navigation", {
        name: "Main navigation",
    });

    await navigation.getByRole("link", {
        name: "Plugins",
        exact: true,
    }).click();

    await expect(page).toHaveURL(/\/plugins$/);

    await expect(
        page.getByRole("heading", {
            name: "Minecraft Plugins",
            exact: true,
        })
    ).toBeVisible();

    await navigation.getByRole("link", {
        name: "Mods",
        exact: true,
    }).click();

    await expect(page).toHaveURL(/\/mods$/);

    await expect(
        page.getByRole("heading", {
            name: "Minecraft Mods",
            exact: true,
        })
    ).toBeVisible();
});

test("homepage search returns matching projects", async ({page}) => {
    await page.goto("/");

    const search = page.getByRole("search", {
        name: "Homepage project search",
    });

    await search.getByRole("searchbox").fill("Paper");

    await search.getByRole("button", {
        name: "Search",
        exact: true,
    }).click();

    await expect(page).toHaveURL(/\/discover\?q=Paper$/);

    await expect(
        page.getByRole("heading", {
            name: "Central Essentials",
            exact: true,
        })
    ).toBeVisible();

    await expect(
        page.getByRole("heading", {
            name: "Advanced Moderation",
            exact: true,
        })
    ).toBeVisible();

    await expect(
        page.getByRole("heading", {
            name: "Enhanced Adventures",
            exact: true,
        })
    ).toHaveCount(0);
});

test("unknown searches display an empty state", async ({page}) => {
    await page.goto("/discover?q=nonexistent-project-xyz");

    await expect(
        page.getByRole("heading", {
            name: "No projects found",
            exact: true,
        })
    ).toBeVisible();
});

test("unknown routes display the custom 404 page", async ({page}) => {
    await page.goto("/nonexistent-page-xyz");

    await expect(
        page.getByRole("heading", {
            name: "Page not found",
            exact: true,
        })
    ).toBeVisible();
});

test("development showcase is unavailable in production", async ({page}) => {
    await page.goto("/dev/ui");

    await expect(
        page.getByRole("heading", {
            name: "Page not found",
            exact: true,
        })
    ).toBeVisible();
});
