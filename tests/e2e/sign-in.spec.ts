import "dotenv/config";
import {test, expect} from "../fixtures/auth";

test("users can sign in by email and sign out", async ({
                                                           page,
                                                           account,
                                                       }) => {
    await page.goto("/sign-in");

    const form = page.getByRole("form", {
        name: "Sign in",
        exact: true,
    });

    await form.getByLabel("Email or username")
        .fill(account.email);

    await form.getByLabel("Password", {exact: true})
        .fill(account.password);

    await form.getByRole("button", {
        name: "Sign in",
        exact: true,
    }).click();

    await expect(page).toHaveURL(
        "http://127.0.0.1:3100/"
    );

    const accountMenu = page.locator(
        'summary[aria-label="Account menu"]:visible'
    );

    await expect(accountMenu).toContainText(
        account.username
    );

    const sessionResponse = await page.request.get(
        "/api/auth/get-session"
    );

    expect(sessionResponse.ok()).toBe(true);

    const session = await sessionResponse.json();

    expect(session.user.id).toBe(account.id);

    await accountMenu.click();

// Start listening before clicking Sign out.
    const signOutResponsePromise = page.waitForResponse(
        (response) =>
            new URL(response.url()).pathname === "/api/auth/sign-out" &&
            response.request().method() === "POST"
    );

    await page.getByRole("button", {
        name: "Sign out",
        exact: true,
    }).click();

    const signOutResponse = await signOutResponsePromise;

    expect(signOutResponse.ok()).toBe(true);

    await expect.poll(async () => {
        const response = await page.request.get(
            "/api/auth/get-session"
        );

        expect(response.ok()).toBe(true);

        return (await response.json()) === null;
    }, {
        message: "Session should be invalidated after sign-out",
        timeout: 5000,
    }).toBe(true);

    await expect(
        page.getByRole("banner").getByRole("link", {
            name: "Sign in",
            exact: true,
        })
    ).toBeVisible();

    await expect(accountMenu).toHaveCount(0);
});

test("username sign-in is case insensitive", async ({
                                                        page,
                                                        account,
                                                    }) => {
    await page.goto("/sign-in");

    const form = page.getByRole("form", {
        name: "Sign in",
        exact: true,
    });

    await form.getByLabel("Email or username")
        .fill(account.username.toUpperCase());

    await form.getByLabel("Password", {exact: true})
        .fill(account.password);

    await form.getByLabel("Remember me").check();

    await form.getByRole("button", {
        name: "Sign in",
        exact: true,
    }).click();

    await expect(page).toHaveURL(
        "http://127.0.0.1:3100/"
    );

    await expect(
        page.locator('summary[aria-label="Account menu"]:visible')
    ).toContainText(account.username);

    await page.reload();

    await expect(
        page.locator('summary[aria-label="Account menu"]:visible')
    ).toContainText(account.username);
});

test("incorrect passwords are rejected", async ({
                                                    page,
                                                    account,
                                                }) => {
    await page.goto("/sign-in");

    const form = page.getByRole("form", {
        name: "Sign in",
        exact: true,
    });

    await form.getByLabel("Email or username")
        .fill(account.email);

    await form.getByLabel("Password", {exact: true})
        .fill("IncorrectPassword123");

    await form.getByRole("button", {
        name: "Sign in",
        exact: true,
    }).click();

    await expect(
        form.getByRole("alert")
    ).toContainText("Unable to sign in.");

    await expect(page).toHaveURL(/\/sign-in$/);

    const session = await page.request.get(
        "/api/auth/get-session"
    );

    expect(await session.json()).toBeNull();
});

test("unverified accounts cannot sign in", async ({
                                                      request,
                                                      account,
                                                  }) => {
    await account.setVerified(false);

    for (const method of ["email", "username"] as const) {
        const response = await request.post(
            `/api/auth/sign-in/${method}`,
            {
                headers: {
                    origin: "http://127.0.0.1:3100",
                },
                data: {
                    [method]:
                        method === "email"
                            ? account.email
                            : account.username,

                    password: account.password,
                },
            }
        );

        expect(response.status()).toBe(403);
    }

    const session = await request.get(
        "/api/auth/get-session"
    );

    expect(await session.json()).toBeNull();
});

test("banned accounts cannot create sessions", async ({
                                                          request,
                                                          account,
                                                      }) => {
    await account.setBanned(true);

    const response = await request.post(
        "/api/auth/sign-in/email",
        {
            headers: {
                origin: "http://127.0.0.1:3100",
            },
            data: {
                email: account.email,
                password: account.password,
            },
        }
    );

    expect(response.status()).toBe(403);

    const session = await request.get(
        "/api/auth/get-session"
    );

    expect(await session.json()).toBeNull();
});
