import {test, expect} from "@playwright/test";

test("homepage displays database statistics", async ({page}) => {
    await page.goto("/");

    const featured = page.getByRole("region", {
        name: "Featured projects",
    });

    await expect(
        featured.getByRole("heading", {
            name: "Central Essentials",
            exact: true,
        })
    ).toBeVisible();

    await expect(
        featured.getByText("0 downloads", {
            exact: true,
        })
    ).toHaveCount(4);

    await expect(
        featured.getByText("1 like", {
            exact: true,
        })
    ).toHaveCount(4);
});

test("project discovery excludes draft projects", async ({page}) => {
    await page.goto("/discover");

    await expect(
        page.getByText("4 projects found", {
            exact: true,
        })
    ).toBeVisible();

    await expect(
        page.getByRole("heading", {
            name: "Private Development Project",
        })
    ).toHaveCount(0);

    await page.goto(
        "/discover?q=private-development-project"
    );

    await expect(
        page.getByRole("heading", {
            name: "No projects found",
        })
    ).toBeVisible();
});

test("search is case insensitive", async ({page}) => {
    await page.goto("/discover?q=pApEr");

    await expect(
        page.getByText("2 projects found", {
            exact: true,
        })
    ).toBeVisible();

    await expect(
        page.getByRole("heading", {
            name: "Central Essentials",
        })
    ).toBeVisible();
});

test("search does not treat percent signs as wildcards", async ({page}) => {
    await page.goto("/discover?q=%25");

    await expect(
        page.getByRole("heading", {
            name: "No projects found",
        })
    ).toBeVisible();
});

test("catalog filters can select mods", async ({page}) => {
    await page.goto("/discover");

    const filters = page.getByRole("search", {
        name: "Catalog filters",
    });

    await filters.getByLabel("Project type")
        .selectOption("mod");

    await filters.getByRole("button", {
        name: "Apply filters",
    }).click();

    await expect(page).toHaveURL(/type=mod/);

    await expect(
        page.getByText("2 projects found", {
            exact: true,
        })
    ).toBeVisible();

    await expect(
        page.getByRole("heading", {
            name: "Enhanced Adventures",
        })
    ).toBeVisible();

    await expect(
        page.getByRole("heading", {
            name: "Advanced Moderation",
        })
    ).toHaveCount(0);
});

test("plugins route cannot be changed into mods by URL parameters", async ({page}) => {
    await page.goto("/plugins?type=mod");

    await expect(
        page.getByRole("heading", {
            name: "Central Essentials",
        })
    ).toBeVisible();

    await expect(
        page.getByRole("heading", {
            name: "Enhanced Adventures",
        })
    ).toHaveCount(0);
});

test("projects can be sorted alphabetically", async ({page}) => {
    await page.goto("/discover?sort=name");

    await expect(
        page.getByRole("main").getByRole("heading", {
            level: 3,
        })
    ).toHaveText([
        "Advanced Moderation",
        "Better Landscapes",
        "Central Essentials",
        "Enhanced Adventures",
    ]);
});

test("out of range pages are clamped to available results", async ({page}) => {
    await page.goto("/discover?page=999");

    await expect(
        page.getByText("Page 1 of 1", {
            exact: true,
        })
    ).toBeVisible();

    await expect(
        page.getByRole("heading", {
            name: "Central Essentials",
        })
    ).toBeVisible();
});
