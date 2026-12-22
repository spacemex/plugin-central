import type {APIRequestContext} from "@playwright/test";

import {
    test,
    expect,
    type TestAccount,
} from "../fixtures/auth";

const origin = "http://127.0.0.1:3100";

async function signIn(
    request: APIRequestContext,
    account: TestAccount,
    method: "email" | "username",
    rememberMe: boolean
) {
    const response = await request.post(
        `${origin}/api/auth/sign-in/${method}`,
        {
            headers: {origin},

            data: {
                [method]: method === "email"
                    ? account.email
                    : account.username,

                password: account.password,
                rememberMe,
            },
        }
    );

    expect(response.ok()).toBe(true);
}

async function getSession(request: APIRequestContext) {
    const response = await request.get(
        `${origin}/api/auth/get-session`
    );

    expect(response.ok()).toBe(true);

    return response.json();
}

test("guests cannot access account security", async ({page}) => {
    await page.goto("/account/security");

    await expect(page).toHaveURL(/\/sign-in$/);

    await expect(
        page.getByRole("form", {
            name: "Sign in",
            exact: true,
        })
    ).toBeVisible();
});

test("users can manage and revoke sessions", async ({
                                                        page,
                                                        browser,
                                                        account,
                                                    }) => {
    const secondDevice = await browser.newContext();
    const thirdDevice = await browser.newContext();

    try {
        // Create three independent sessions.
        await signIn(
            page.request,
            account,
            "email",
            false
        );

        await signIn(
            secondDevice.request,
            account,
            "username",
            true
        );

        await signIn(
            thirdDevice.request,
            account,
            "username",
            true
        );

        const firstSession = await getSession(page.request);

        const secondSession = await getSession(
            secondDevice.request
        );

        expect(firstSession.user.id).toBe(account.id);
        expect(secondSession.user.id).toBe(account.id);

        expect(firstSession.session.id)
            .not.toBe(secondSession.session.id);

        // Check Remember me cookie behavior.
        const sessionCookie = (
            await page.context().cookies()
        ).find((cookie) =>
            cookie.name.endsWith(".session_token")
        );

        const persistentCookie = (
            await secondDevice.cookies()
        ).find((cookie) =>
            cookie.name.endsWith(".session_token")
        );

        expect(sessionCookie).toBeDefined();
        expect(persistentCookie).toBeDefined();

        expect(sessionCookie?.httpOnly).toBe(true);
        expect(persistentCookie?.httpOnly).toBe(true);

        expect(sessionCookie?.expires).toBe(-1);

        expect(persistentCookie?.expires)
            .toBeGreaterThan(Date.now() / 1000);

        // Verify the security page.
        await page.goto("/account/security");

        const rows = page.getByTestId("session-row");

        await expect(rows).toHaveCount(3);

        await expect(
            rows.first().getByText("This device", {
                exact: true,
            })
        ).toBeVisible();

        // Revoke the second device.
        const secondRow = page.locator(
            `[data-session-id="${secondSession.session.id}"]`
        );

        await secondRow.getByRole("button", {
            name: "Revoke session",
            exact: true,
        }).click();

        await expect(rows).toHaveCount(2);

        expect(
            await getSession(secondDevice.request)
        ).toBeNull();

        expect(
            await getSession(thirdDevice.request)
        ).not.toBeNull();

        // Revoke all remaining sessions except this one.
        await page.getByRole("button", {
            name: "Sign out of all other devices",
            exact: true,
        }).click();

        await expect(rows).toHaveCount(1);

        expect(
            await getSession(thirdDevice.request)
        ).toBeNull();

        const remainingSession = await getSession(
            page.request
        );

        expect(remainingSession.session.id)
            .toBe(firstSession.session.id);

        // Authenticated visitors cannot revisit guest pages.
        await page.goto("/sign-in");

        await expect(page).toHaveURL(`${origin}/`);

        await page.goto("/sign-up");

        await expect(page).toHaveURL(`${origin}/`);

        // Expire the remaining temporary session.
        await account.expireSessions();

        await page.goto("/account/security");

        await expect(page).toHaveURL(/\/sign-in$/);

        expect(
            await getSession(page.request)
        ).toBeNull();
    } finally {
        await secondDevice.close();
        await thirdDevice.close();
    }
});

test("banned accounts cannot access protected account pages", async ({
                                                                         page,
                                                                         account,
                                                                     }) => {
    await signIn(
        page.request,
        account,
        "username",
        false
    );

    await page.goto("/account/security");

    await expect(
        page.getByRole("heading", {
            name: "Account security",
            exact: true,
        })
    ).toBeVisible();

    await account.setBanned(true);

    await page.goto("/account/security");

    await expect(page).toHaveURL(/\/sign-in$/);
});
