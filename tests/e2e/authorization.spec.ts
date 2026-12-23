import type {APIRequestContext} from "@playwright/test";

import {
    test,
    expect,
    type TestAccount,
} from "../fixtures/auth";

const origin = "http://127.0.0.1:3100";

async function signIn(
    request: APIRequestContext,
    account: TestAccount
) {
    const response = await request.post(
        `${origin}/api/auth/sign-in/email`,
        {
            headers: {origin},

            data: {
                email: account.email,
                password: account.password,
                rememberMe: true,
            },
        }
    );

    expect(response.ok()).toBe(true);
}

test("guests cannot access protected publishing or staff tools", async ({
                                                                            page,
                                                                            request,
                                                                        }) => {
    await page.goto("/publish");

    await expect(page).toHaveURL(/\/sign-in$/);

    await page.goto("/staff");

    await expect(page).toHaveURL(/\/sign-in$/);

    const response = await request.get(
        "/api/projects/central-essentials/management"
    );

    expect(response.status()).toBe(401);

    // Public browsing must remain available.
    await page.goto("/discover");

    await expect(page).toHaveURL(/\/discover$/);

    await expect(
        page.getByRole("heading", {
            name: "Central Essentials",
            exact: true,
        })
    ).toBeVisible();
});

test("project owners can access their own drafts but not other projects", async ({
                                                                                     page,
                                                                                     account,
                                                                                 }) => {
    const slug = await account.createDraftProject();

    await signIn(page.request, account);

    await page.goto("/publish");

    await expect(
        page.getByRole("heading", {
            name: "Publish a Project",
            exact: true,
        })
    ).toBeVisible();

    const ownProject = await page.request.get(
        `/api/projects/${slug}/management`
    );

    expect(ownProject.status()).toBe(200);

    const result = await ownProject.json();

    expect(result.project.slug).toBe(slug);
    expect(result.project.status).toBe("DRAFT");

    expect(
        ownProject.headers()["cache-control"]
    ).toContain("no-store");

    const otherProject = await page.request.get(
        "/api/projects/private-development-project/management"
    );

    expect(otherProject.status()).toBe(404);

    const missingProject = await page.request.get(
        "/api/projects/nonexistent-test-project/management"
    );

    expect(missingProject.status()).toBe(404);

    expect(await otherProject.json())
        .toEqual(await missingProject.json());
});

test("staff permissions follow the current database role", async ({
                                                                      page,
                                                                      account,
                                                                  }) => {
    await signIn(page.request, account);

    // VIP alone must not provide staff access.
    await account.setPrivileges("USER", true);

    await page.goto("/staff");

    await expect(
        page.getByRole("heading", {
            name: "Page not found",
            exact: true,
        })
    ).toBeVisible();

    // Promote the same temporary account without
    // creating a new authentication session.
    await account.setPrivileges("MOD");

    await page.goto("/staff");

    await expect(
        page.getByRole("heading", {
            name: "Staff workspace",
            exact: true,
        })
    ).toBeVisible();

    await expect(
        page.getByRole("heading", {
            name: "User moderation",
            exact: true,
        })
    ).toBeVisible();

    await expect(
        page.getByRole("heading", {
            name: "Project administration",
            exact: true,
        })
    ).toHaveCount(0);

    const moderatorResponse = await page.request.get(
        "/api/projects/private-development-project/management"
    );

    expect(moderatorResponse.status()).toBe(404);

    // Administrators can manage any project.
    await account.setPrivileges("ADMIN");

    await page.goto("/staff");

    await expect(
        page.getByRole("heading", {
            name: "Project administration",
            exact: true,
        })
    ).toBeVisible();

    const administratorResponse = await page.request.get(
        "/api/projects/private-development-project/management"
    );

    expect(administratorResponse.status()).toBe(200);

    await expect(
        page.getByRole("heading", {
            name: "Platform administration",
            exact: true,
        })
    ).toHaveCount(0);

    // SuperAdmins receive the remaining capabilities.
    await account.setPrivileges("SUPER_ADMIN");

    await page.goto("/staff");

    await expect(
        page.getByRole("heading", {
            name: "Platform administration",
            exact: true,
        })
    ).toBeVisible();

    await expect(
        page.getByRole("heading", {
            name: "Paid file inspection",
            exact: true,
        })
    ).toBeVisible();

    // Demotion must take effect without signing out.
    await account.setPrivileges("USER");

    const demotedResponse = await page.request.get(
        "/api/projects/private-development-project/management"
    );

    expect(demotedResponse.status()).toBe(404);

    await page.goto("/staff");

    await expect(
        page.getByRole("heading", {
            name: "Page not found",
            exact: true,
        })
    ).toBeVisible();
});

test("restricted and expired sessions cannot access management operations", async ({
                                                                                       page,
                                                                                       account,
                                                                                   }) => {
    const slug = await account.createDraftProject();
    const endpoint = `/api/projects/${slug}/management`;

    await signIn(page.request, account);

    expect(
        (await page.request.get(endpoint)).status()
    ).toBe(200);

    // The account already has an authenticated session.
    await account.setBanned(true);

    expect(
        (await page.request.get(endpoint)).status()
    ).toBe(403);

    await page.goto("/publish");

    await expect(page).toHaveURL(/\/sign-in$/);

    // An existing unverified account is restricted too.
    await account.setBanned(false);
    await account.setVerified(false);

    expect(
        (await page.request.get(endpoint)).status()
    ).toBe(403);

    await account.setVerified(true);
    await account.expireSessions();

    expect(
        (await page.request.get(endpoint)).status()
    ).toBe(401);
});
