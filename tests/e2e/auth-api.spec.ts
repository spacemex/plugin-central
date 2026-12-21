import {test, expect} from "@playwright/test";
import {randomUUID} from "node:crypto";

const origin = "http://127.0.0.1:3100";

test("authentication API is available", async ({request}) => {
    const response = await request.get("/api/auth/ok");

    expect(response.status()).toBe(200);

    expect(await response.json()).toEqual({
        ok: true,
    });
});

test("unauthenticated visitors have no session", async ({request}) => {
    const response = await request.get(
        "/api/auth/get-session"
    );

    expect(response.status()).toBe(200);

    expect(await response.json()).toBeNull();
});

test("authentication can query existing usernames", async ({request}) => {
    const response = await request.post(
        "/api/auth/is-username-available",
        {
            headers: {
                origin,
            },

            data: {
                username: "exampledeveloper",
            },
        }
    );

    expect(response.status()).toBe(200);

    expect(await response.json()).toEqual({
        available: false,
    });
});

test("authentication recognizes available usernames", async ({request}) => {
    const username =
        `test_${randomUUID().replaceAll("-", "").slice(0, 16)}`;

    const response = await request.post(
        "/api/auth/is-username-available",
        {
            headers: {
                origin,
            },

            data: {
                username,
            },
        }
    );

    expect(response.status()).toBe(200);

    expect(await response.json()).toEqual({
        available: true,
    });
});

test("public registration is temporarily disabled", async ({request}) => {
    const suffix = randomUUID()
        .replaceAll("-", "")
        .slice(0, 16);

    const response = await request.post(
        "/api/auth/sign-up/email",
        {
            headers: {
                origin,
            },

            data: {
                name: "Registration Test",
                username: `test_${suffix}`,
                email: `${suffix}@example.invalid`,
                password: "DevelopmentTestPassword123",
            },
        }
    );

    expect(response.status()).toBeGreaterThanOrEqual(400);
    expect(response.status()).toBeLessThan(500);
});

test("unauthenticated users cannot update their profile", async ({request}) => {
    const response = await request.post(
        "/api/auth/update-user",
        {
            headers: {
                origin,
            },

            data: {
                name: "Unauthorized User",
                role: "SUPER_ADMIN",
                isVip: true,
            },
        }
    );

    expect(response.status()).toBe(401);
});
