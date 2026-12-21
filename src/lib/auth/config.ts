import {betterAuth} from "better-auth";
import {prismaAdapter} from "better-auth/adapters/prisma";
import {username} from "better-auth/plugins";

import type {PrismaClient,} from "@/generated/prisma/client";

export function createAuth(prisma: PrismaClient) {
    const secret = process.env.BETTER_AUTH_SECRET;
    const baseURL = process.env.BETTER_AUTH_URL;

    if (!secret || secret.length < 32 || secret === "REPLACE_WITH_GENERATED_SECRET") {
        throw new Error("A valid BETTER_AUTH_SECRET is required.");
    }

    if (!baseURL) {
        throw new Error("BETTER_AUTH_URL is required.");
    }

    const origin = new URL(baseURL);

    if (origin.protocol !== "http:" && origin.protocol !== "https:") {
        throw new Error("BETTER_AUTH_URL must use HTTP or HTTPS.");
    }

    return betterAuth({
        appName: "Plugin Central",
        secret,
        baseURL: origin.origin,
        basePath: "/api/auth",
        trustedOrigins: [
            origin.origin,
        ],
        database: prismaAdapter(prisma, {
            provider: "postgresql",
        }),
        emailAndPassword: {
            enabled: true,
            disableSignUp: true,
            minPasswordLength: 12,
            maxPasswordLength: 128,
            autoSignIn: false,
            requireEmailVerification: true,
            revokeSessionsOnPasswordReset: true,
        },

        session: {
            expiresIn: 60 * 60 * 24 * 7,
            updateAge: 60 * 60 * 24,

            cookieCache: {
                enabled: false,
            },
        },

        user: {
            changeEmail: {
                enabled: false,
            },

            deleteUser: {
                enabled: false,
            },
        },

        rateLimit: {
            enabled: true,

            window: 60,
            max: 100,

            storage: "memory",

            customRules: {
                "/sign-in/email": {
                    window: 60,
                    max: 5,
                },

                "/sign-in/username": {
                    window: 60,
                    max: 5,
                },

                "/sign-up/email": {
                    window: 60,
                    max: 5,
                },
            },
        },

        advanced: {
            cookiePrefix: "plugin-central",
            useSecureCookies: origin.protocol === "https:",
            database: {
                generateId: "uuid",
                validateSchema: true,
            },
        },

        plugins: [
            username({
                minUsernameLength: 3,
                maxUsernameLength: 30,
                usernameNormalization: (value) => value.toLowerCase(),
                usernameValidator: (value) => /^[a-zA-Z0-9_]+$/.test(value),
                displayUsernameValidator: (value) => /^[a-zA-Z0-9_]{3,30}$/.test(value),
            }),
        ],

        telemetry: {
            enabled: false,
        },
    });
}
