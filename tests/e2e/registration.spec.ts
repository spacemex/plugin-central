import "dotenv/config";

import {test, expect} from "@playwright/test";
import {randomUUID} from "node:crypto";
import pg from "pg";

import {getMailLink} from "../fixtures/mailpit";

const {Client} = pg;

const origin = "http://127.0.0.1:3100";

test("registration page renders correctly", async ({page}) => {
    await page.goto("/sign-up");

    await expect(page).toHaveTitle(
        "Create Account | Plugin Central"
    );

    await expect(
        page.getByRole("heading", {
            name: "Create an account",
        })
    ).toBeVisible();

    await expect(
        page.getByRole("button", {
            name: "Create account",
        })
    ).toBeVisible();
});

test("registration rejects mismatched passwords", async ({page}) => {
    await page.goto("/sign-up");

    await page.getByLabel("Username", {exact: true})
        .fill("ExampleTester");

    await page.getByLabel("Email address")
        .fill("tester@example.invalid");

    await page.getByLabel("Password", {exact: true})
        .fill("DevelopmentPassword123");

    await page.getByLabel("Confirm password")
        .fill("DifferentPassword123");

    await page.getByRole("button", {
        name: "Create account",
    }).click();

    await expect(
        page.getByRole("form", {name: "Registration"})
            .getByRole("alert")
    ).toContainText("Passwords do not match.");
});

test("password visibility can be toggled", async ({page}) => {
    await page.goto("/sign-up");

    const password = page.getByLabel(
        "Password",
        {exact: true}
    );

    await expect(password)
        .toHaveAttribute("type", "password");

    await page.getByRole("button", {
        name: "Show passwords",
    }).click();

    await expect(password)
        .toHaveAttribute("type", "text");

    await page.getByRole("button", {
        name: "Hide passwords",
    }).click();

    await expect(password)
        .toHaveAttribute("type", "password");
});

test("registration creates an unprivileged account", async ({request}) => {
    const connectionString = process.env.DATABASE_URL;

    if (!connectionString) {
        throw new Error("DATABASE_URL is required.");
    }

    const url = new URL(connectionString);

    if (!["localhost", "127.0.0.1"].includes(url.hostname)) {
        throw new Error("Tests require a local database.");
    }

    const db = new Client({connectionString});
    await db.connect();

    const suffix = randomUUID()
        .replaceAll("-", "")
        .slice(0, 16);

    const username = `Test_${suffix}`;
    const email = `${suffix}@example.invalid`;
    const password = `TestPassword_${randomUUID()}`;

    let safeDatabase = false;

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

        safeDatabase = true;

        const response = await request.post(
            "/api/auth/sign-up/email",
            {
                headers: {origin},

                data: {
                    name: username,
                    username,
                    email,
                    password,

                    // Attempt privilege escalation.
                    role: "SUPER_ADMIN",
                    isVip: true,
                    emailVerified: true,
                    banned: true,
                },
            }
        );

        expect(response.ok()).toBe(true);

        const users = await db.query(
            `SELECT "id",
                    "username",
                    "role",
                    "isVip",
                    "banned",
                    "emailVerified"
             FROM "users"
             WHERE "email" = $1`,
            [email]
        );

        expect(users.rowCount).toBe(1);

        const user = users.rows[0];

        expect(user.username)
            .toBe(username.toLowerCase());

        expect(user.role).toBe("USER");
        expect(user.isVip).toBe(false);
        expect(user.banned).toBe(false);
        expect(user.emailVerified).toBe(false);

        const accounts = await db.query(
            `SELECT "providerId",
                    "password" IS NOT NULL AS "hasPassword",
                    "password" <> $2       AS "notPlaintext"
             FROM "accounts"
             WHERE "userId" = $1`,
            [user.id, password]
        );

        expect(accounts.rowCount).toBe(1);
        expect(accounts.rows[0].providerId)
            .toBe("credential");

        expect(accounts.rows[0].hasPassword).toBe(true);
        expect(accounts.rows[0].notPlaintext).toBe(true);

        const sessions = await db.query(
            `SELECT COUNT(*) ::int AS count
             FROM "sessions"
             WHERE "userId" = $1`,
            [user.id]
        );

        expect(sessions.rows[0].count).toBe(0);

        const sessionResponse = await request.get(
            "/api/auth/get-session"
        );

        expect(await sessionResponse.json()).toBeNull();

        const verificationLink = await getMailLink(
            email,
            "/api/auth/verify-email"
        );

        const verificationResponse = await request.get(
            verificationLink
        );

        expect(verificationResponse.ok()).toBe(true);

        const verifiedUser = await db.query(
            `SELECT "emailVerified"
             FROM "users"
             WHERE "id" = $1`,
            [user.id]
        );

        expect(verifiedUser.rows[0].emailVerified)
            .toBe(true);

        const afterVerification = await request.get(
            "/api/auth/get-session"
        );

        expect(await afterVerification.json()).toBeNull();

    } finally {
        try {
            if (safeDatabase) {
                await db.query(
                    `DELETE
                     FROM "users"
                     WHERE "email" = $1`,
                    [email]
                );
            }
        } finally {
            await db.end();
        }
    }
});
