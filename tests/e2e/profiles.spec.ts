import {randomUUID} from "node:crypto";

import type {
    APIRequestContext,
} from "@playwright/test";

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

    expect(response.status()).toBe(200);
}

test("public profiles display only published projects", async ({
                                                                   page,
                                                               }) => {
    await page.goto("/users/exampledeveloper");

    await expect(
        page.getByRole("heading", {
            name: "ExampleDeveloper",
            exact: true,
        })
    ).toBeVisible();

    const projects = page.getByRole("region", {
        name: "Published projects",
    });

    await expect(projects.getByRole("heading", {
        name: "Central Essentials",
    })).toBeVisible();

    await expect(
        projects.getByText("Private Development Project")
    ).toHaveCount(0);

    await expect(
        page.getByText("creator@example.invalid", {
            exact: true,
        })
    ).toHaveCount(0);
});

test("guests cannot access account settings", async ({
                                                         page,
                                                     }) => {
    await page.goto("/account/settings");

    await expect(page).toHaveURL(/\/sign-in$/);
});

test("users can update their public profile", async ({
                                                         page,
                                                         account,
                                                     }) => {
    await signIn(page.request, account);

    await page.goto("/account/settings");

    const form = page.getByRole("form", {
        name: "Edit profile",
    });

    const displayName = account.username.toUpperCase();

    await form.getByLabel("Display username")
        .fill(displayName);

    await form.getByRole("button", {
        name: "Save profile",
    }).click();

    await expect(
        form.getByRole("status")
    ).toContainText("Profile updated successfully.");

    await page.goto(`/users/${account.username}`);

    await expect(
        page.getByRole("heading", {
            name: displayName,
            exact: true,
        })
    ).toBeVisible();

    await expect(
        page.getByText(account.email, {
            exact: true,
        })
    ).toHaveCount(0);
});

test("profile updates reject invalid identity and image URLs", async ({
                                                                          page,
                                                                          account,
                                                                      }) => {
    await signIn(page.request, account);

    const invalidUsername = await page.request.post(
        "/api/auth/update-user",
        {
            headers: {origin},
            data: {
                displayUsername: "AnotherPlayer",
                image: "",
            },
        }
    );

    expect(invalidUsername.status()).toBe(400);

    const invalidImage = await page.request.post(
        "/api/auth/update-user",
        {
            headers: {origin},
            data: {
                displayUsername: account.username,
                image: "https://localhost/image.png",
            },
        }
    );

    expect(invalidImage.status()).toBe(400);

    const response = await page.request.post(
        "/api/auth/update-user",
        {
            headers: {origin},
            data: {
                displayUsername: account.username,
                image: "",
                username: "unauthorized_username",
                email: "unauthorized@example.invalid",
                role: "SUPER_ADMIN",
                isVip: true,
            },
        }
    );

    // Better Auth may reject protected fields before
    // our allowlist processes the request.
    expect([200, 400, 403]).toContain(response.status());

    await page.goto("/account/settings");

    await expect(
        page.getByLabel("Username", {exact: true})
    ).toHaveValue(account.username);

    await expect(
        page.getByText(account.email, {exact: true})
    ).toBeVisible();

    await expect(
        page.getByText("SUPER ADMIN", {exact: true})
    ).toHaveCount(0);

    await expect(
        page.getByText("VIP", {exact: true})
    ).toHaveCount(0);
});

test("password changes revoke other sessions", async ({
                                                          page,
                                                          browser,
                                                          request,
                                                          account,
                                                      }) => {
    const secondDevice = await browser.newContext();

    try {
        await signIn(page.request, account);
        await signIn(secondDevice.request, account);

        await page.goto("/account/settings");

        const form = page.getByRole("form", {
            name: "Change password",
            exact: true,
        });

        const newPassword =
            `NewPassword_${randomUUID()}`;

        await form.getByLabel("Current password", {
            exact: true,
        }).fill(account.password);

        await form.getByLabel("New password", {
            exact: true,
        }).fill(newPassword);

        await form.getByLabel("Confirm new password", {
            exact: true,
        }).fill(newPassword);

        await form.getByRole("button", {
            name: "Change password",
            exact: true,
        }).click();

        await expect(
            form.getByRole("status")
        ).toContainText("Password changed successfully.");

        await expect.poll(async () => {
            const response = await secondDevice.request.get(
                `${origin}/api/auth/get-session`
            );

            expect(response.ok()).toBe(true);

            return (await response.json()) === null;
        }).toBe(true);

        const currentSession = await page.request.get(
            "/api/auth/get-session"
        );

        expect(currentSession.ok()).toBe(true);
        expect(await currentSession.json()).not.toBeNull();

        // Use username authentication for these checks
        // to stay within the email sign-in rate limit.
        const oldLogin = await request.post(
            "/api/auth/sign-in/username",
            {
                headers: {origin},
                data: {
                    username: account.username,
                    password: account.password,
                },
            }
        );

        expect(oldLogin.status()).toBe(401);

        const newLogin = await request.post(
            "/api/auth/sign-in/username",
            {
                headers: {origin},
                data: {
                    username: account.username,
                    password: newPassword,
                },
            }
        );

        expect(newLogin.ok()).toBe(true);
    } finally {
        await secondDevice.close();
    }
});
