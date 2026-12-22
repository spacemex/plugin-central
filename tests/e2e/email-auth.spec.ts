import type {
    APIRequestContext,
} from "@playwright/test";

import {randomUUID} from "node:crypto";

import {
    test,
    expect,
} from "../fixtures/auth";

import {
    getMailLink,
} from "../fixtures/mailpit";

const origin = "http://127.0.0.1:3100";

async function getSession(
    request: APIRequestContext
) {
    const response = await request.get(
        `${origin}/api/auth/get-session`
    );

    expect(response.ok()).toBe(true);

    return response.json();
}

test("users can resend and verify their email @mail", async ({
                                                                 page,
                                                                 account,
                                                             }) => {
    await account.setVerified(false);

    await page.goto("/verify-email");

    const form = page.getByRole("form", {
        name: "Email verification",
    });

    await form.getByLabel("Email address")
        .fill(account.email);

    await form.getByRole("button", {
        name: "Send verification email",
    }).click();

    await expect(
        page.getByRole("heading", {
            name: "Check your inbox",
        })
    ).toBeVisible();

    const link = await getMailLink(
        account.email,
        "/api/auth/verify-email"
    );

    await page.goto(link);

    await expect(
        page.getByRole("heading", {
            name: "Verify your email",
        })
    ).toBeVisible();

    expect(
        await getSession(page.request)
    ).toBeNull();

    // A verified account should now authenticate.
    const response = await page.request.post(
        "/api/auth/sign-in/username",
        {
            headers: {origin},

            data: {
                username: account.username,
                password: account.password,
            },
        }
    );

    expect(response.ok()).toBe(true);

    const session = await getSession(page.request);

    expect(session.user.emailVerified).toBe(true);
});

test("password reset changes credentials and revokes sessions @mail", async ({
                                                                                 page,
                                                                                 browser,
                                                                                 request,
                                                                                 account,
                                                                             }) => {
    const secondDevice = await browser.newContext();

    try {
        const credentials = {
            email: account.email,
            password: account.password,
            rememberMe: true,
        };

        const firstLogin = await page.request.post(
            `${origin}/api/auth/sign-in/email`,
            {
                headers: {origin},
                data: credentials,
            }
        );

        expect(firstLogin.ok()).toBe(true);

        const secondLogin = await secondDevice.request.post(
            `${origin}/api/auth/sign-in/email`,
            {
                headers: {origin},
                data: credentials,
            }
        );

        expect(secondLogin.ok()).toBe(true);

        expect(
            await getSession(page.request)
        ).not.toBeNull();

        expect(
            await getSession(secondDevice.request)
        ).not.toBeNull();

        await page.goto("/forgot-password");

        const recovery = page.getByRole("form", {
            name: "Password recovery",
        });

        await recovery.getByLabel("Email address")
            .fill(account.email);

        await recovery.getByRole("button", {
            name: "Send reset link",
        }).click();

        await expect(
            page.getByRole("heading", {
                name: "Check your inbox",
            })
        ).toBeVisible();

        const link = await getMailLink(
            account.email,
            "/reset-password"
        );

        await page.goto(link);

        const resetForm = page.getByRole("form", {
            name: "Reset password",
        });

        const newPassword =
            `NewPassword_${randomUUID()}`;

        await resetForm.getByLabel(
            "New password",
            {exact: true}
        ).fill(newPassword);

        await resetForm.getByLabel(
            "Confirm password",
            {exact: true}
        ).fill("DifferentPassword123");

        await resetForm.getByRole("button", {
            name: "Reset password",
        }).click();

        await expect(
            resetForm.getByRole("alert")
        ).toContainText("Passwords do not match.");

        await resetForm.getByLabel(
            "Confirm password",
            {exact: true}
        ).fill(newPassword);

        await resetForm.getByRole("button", {
            name: "Reset password",
        }).click();

        await expect(page).toHaveURL(
            /\/sign-in\?reset=1$/
        );

        // Both previous sessions must be invalid.
        expect(
            await getSession(page.request)
        ).toBeNull();

        expect(
            await getSession(secondDevice.request)
        ).toBeNull();

        // The original password must no longer work.
        const oldLogin = await request.post(
            "/api/auth/sign-in/email",
            {
                headers: {origin},
                data: credentials,
            }
        );

        expect(oldLogin.status()).toBe(401);

        // The new password must authenticate.
        const newLogin = await request.post(
            "/api/auth/sign-in/email",
            {
                headers: {origin},

                data: {
                    ...credentials,
                    password: newPassword,
                },
            }
        );

        expect(newLogin.ok()).toBe(true);

        // A consumed reset token must not be reusable.
        const reusedToken = await request.post(
            "/api/auth/reset-password",
            {
                headers: {origin},

                data: {
                    token: new URL(link)
                        .searchParams.get("token"),

                    newPassword:
                        "AnotherDevelopmentPassword123",
                },
            }
        );

        expect(reusedToken.status())
            .toBeGreaterThanOrEqual(400);

        expect(reusedToken.status())
            .toBeLessThan(500);

        expect(reusedToken.status()).not.toBe(429);

    } finally {
        await secondDevice.close();
    }
});

test("password reset requires a token @mail", async ({
                                                         page,
                                                     }) => {
    await page.goto("/reset-password");

    await expect(
        page.getByRole("main").getByRole("alert")
    ).toContainText(
        "Your password reset link is missing"
    );

    await expect(
        page.getByRole("form", {
            name: "Reset password",
        })
    ).toHaveCount(0);
});
