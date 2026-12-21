import "dotenv/config";

import {test as base, expect} from "@playwright/test";
import {randomUUID} from "node:crypto";
import {hashPassword} from "better-auth/crypto";
import pg from "pg";

const {Client} = pg;

interface TestAccount {
    id: string;
    username: string;
    email: string;
    password: string;

    setVerified: (verified: boolean) => Promise<void>;
    setBanned: (banned: boolean) => Promise<void>;
}

const test = base.extend<{
    account: TestAccount;
}>({
    account: async ({}, runWithAccount) => {
        const connectionString = process.env.DATABASE_URL;
        if (!connectionString) {
            throw new Error("DATABASE_URL is required.");
        }

        const url = new URL(connectionString);

        if (
            !["localhost", "127.0.0.1"]
                .includes(url.hostname)
        ) {
            throw new Error(
                "Authentication tests require a local database."
            );
        }

        const db = new Client({connectionString});

        await db.connect();

        const id = randomUUID();

        const suffix = id
            .replaceAll("-", "")
            .slice(0, 16);

        const username = `login_${suffix}`;
        const email = `${suffix}@example.invalid`;
        const password = `TestPassword_${randomUUID()}`;

        let created = false;

        try {
            const database = await db.query(
                "SELECT current_database() AS name"
            );

            if (
                !["plugin_central", "plugin_central_test"]
                    .includes(database.rows[0].name)
            ) {
                throw new Error(
                    "Use a development or test database."
                );
            }

            const passwordHash = await hashPassword(password);

            await db.query("BEGIN");

            try {
                await db.query(
                    `INSERT INTO "users"
                     ("id", "name", "username",
                      "displayUsername", "email",
                      "emailVerified", "updatedAt")
                     VALUES ($1, $2, $2, $2, $3, TRUE, NOW())`,
                    [id, username, email]
                );

                await db.query(
                    `INSERT INTO "accounts"
                     ("id", "userId", "accountId",
                      "providerId", "password", "updatedAt")
                     VALUES ($1, $2, $2, 'credential', $3, NOW())`,
                    [randomUUID(), id, passwordHash]
                );

                await db.query("COMMIT");

                created = true;
            } catch (error) {
                await db.query("ROLLBACK");
                throw error;
            }

            await runWithAccount({
                id,
                username,
                email,
                password,

                setVerified: async (verified) => {
                    await db.query(
                        `UPDATE "users"
                         SET "emailVerified" = $2,
                             "updatedAt"     = NOW()
                         WHERE "id" = $1`,
                        [id, verified]
                    );
                },

                setBanned: async (banned) => {
                    await db.query(
                        `UPDATE "users"
                         SET "banned"    = $2,
                             "updatedAt" = NOW()
                         WHERE "id" = $1`,
                        [id, banned]
                    );
                },
            });
        } finally {
            try {
                if (created) {
                    await db.query(
                        `DELETE
                         FROM "users"
                         WHERE "id" = $1`,
                        [id]
                    );
                }
            } finally {
                await db.end();
            }
        }
    },
});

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

    await page.getByRole("button", {
        name: "Sign out",
        exact: true,
    }).click();

    await expect(
        page.getByRole("link", {
            name: "Sign in",
            exact: true,
        })
    ).toBeVisible();

    const signedOutResponse = await page.request.get(
        "/api/auth/get-session"
    );

    expect(await signedOutResponse.json()).toBeNull();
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
