import {betterAuth} from "better-auth";
import {prismaAdapter} from "better-auth/adapters/prisma";
import {username} from "better-auth/plugins";
import {createAuthMiddleware, APIError, getSessionFromCtx} from "better-auth/api";
import {
    isValidUsername,
    isValidEmail,
    isValidPassword,
    normalizeEmail,
    normalizeUsername,
    USERNAME_MIN_LENGTH,
    USERNAME_MAX_LENGTH,
    PASSWORD_MIN_LENGTH,
    PASSWORD_MAX_LENGTH,
} from "./validation";

import {validateProfile} from "@/lib/users/validation";
import {sendEmail} from "@/lib/email/mailer";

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

    const registrationEnabled = process.env.AUTH_REGISTRATION_ENABLED === "true" && ["localhost", "127.0.0.1"].includes(origin.hostname);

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
            transaction: true,
        }),

        emailAndPassword: {
            enabled: true,
            disableSignUp: !registrationEnabled,
            minPasswordLength: PASSWORD_MIN_LENGTH,
            maxPasswordLength: PASSWORD_MAX_LENGTH,
            autoSignIn: false,
            requireEmailVerification: true,
            revokeSessionsOnPasswordReset: true,
            resetPasswordTokenExpiresIn: 60 * 30,

            sendResetPassword: async ({user, token}) => {
                const link = new URL("/reset-password", origin.origin);

                link.searchParams.set("token", token);

                await sendEmail({
                    to: user.email,
                    subject: "Reset your Plugin Central password",

                    text: [
                        "Plugin Central password recovery",
                        "",
                        "A password reset was requested for your account.",
                        "",
                        "Choose a new password using this link:",
                        "",
                        link.href,
                        "",
                        "This link expires in 30 minutes.",
                        "",
                        "If you did not request a password reset, ignore this email.",
                        "",
                        "Plugin Central",
                    ].join("\n"),
                });
            },
        },
        emailVerification: {
            sendOnSignUp: true,
            sendOnSignIn: false,
            autoSignInAfterVerification: false,
            expiresIn: 60 * 60,

            sendVerificationEmail: async ({user, token}) => {
                const link = new URL("/api/auth/verify-email", origin.origin);

                link.searchParams.set("token", token);
                link.searchParams.set("callbackURL", new URL("/verify-email?complete=1", origin.origin).href);

                await sendEmail({
                    to: user.email,
                    subject: "Verify your Plugin Central email",

                    text: [
                        "Welcome to Plugin Central!",
                        "",
                        "Verify your email address using the link below:",
                        "",
                        link.href,
                        "",
                        "This link expires in 1 hour.",
                        "",
                        "If you did not request this email, you can ignore it.",
                        "",
                        "Plugin Central",
                    ].join("\n"),
                });
            },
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

                "/send-verification-email": {
                    window: 60,
                    max: 3,
                },

                "/request-password-reset": {
                    window: 60,
                    max: 3,
                },

                "/reset-password": {
                    window: 60,
                    max: 5,
                },

                "/update-user": {
                    window: 60,
                    max: 10,
                },

                "/change-password": {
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
        hooks: {
            before: createAuthMiddleware(async (ctx) => {

                if (ctx.path === "/update-user" || ctx.path === "/change-password") {
                    const authentication = await getSessionFromCtx(ctx);

                    if (!authentication) {
                        throw new APIError("UNAUTHORIZED", {
                            message: "Authentication is required.",
                        });
                    }

                    const user = await prisma.user.findUnique({
                        where: {
                            id: authentication.user.id,
                        },
                        select: {
                            username: true,
                            banned: true,
                            emailVerified: true,
                        },
                    });

                    if (!user || user.banned || !user.emailVerified) {
                        throw new APIError("FORBIDDEN", {
                            message: "This account cannot be modified.",
                        });
                    }

                    if (ctx.path === "/update-user") {
                        const displayUsername = ctx.body?.displayUsername;
                        const image = ctx.body?.image;

                        if (
                            !user.username ||
                            typeof displayUsername !== "string" ||
                            typeof image !== "string"
                        ) {
                            throw new APIError("BAD_REQUEST", {
                                message: "Invalid profile information.",
                            });
                        }

                        const errors = validateProfile(
                            user.username,
                            displayUsername,
                            image
                        );

                        if (errors.length > 0) {
                            throw new APIError("BAD_REQUEST", {
                                message: errors.join(" "),
                            });
                        }

                        return {
                            context: {
                                ...ctx,
                                body: {
                                    name: displayUsername,
                                    displayUsername,
                                    image,
                                },
                            },
                        };
                    }

                    const currentPassword = ctx.body?.currentPassword;
                    const newPassword = ctx.body?.newPassword;

                    if (
                        typeof currentPassword !== "string" ||
                        !currentPassword ||
                        currentPassword.length > PASSWORD_MAX_LENGTH ||
                        typeof newPassword !== "string" ||
                        !isValidPassword(newPassword)
                    ) {
                        throw new APIError("BAD_REQUEST", {
                            message: "Invalid password information.",
                        });
                    }

                    if (currentPassword === newPassword) {
                        throw new APIError("BAD_REQUEST", {
                            message: "Choose a different password.",
                        });
                    }

                    return {
                        context: {
                            ...ctx,
                            body: {
                                currentPassword,
                                newPassword,
                                revokeOtherSessions: true,
                            },
                        },
                    };
                }

                if (ctx.path !== "/sign-up/email") {
                    return;
                }

                if (!registrationEnabled) {
                    throw new APIError("FORBIDDEN", {message: "Registration is currently unavailable."});
                }

                const username = ctx.body?.username;
                const email = ctx.body?.email;
                const password = ctx.body?.password;

                if (typeof username !== "string" || !isValidUsername(username)) {
                    throw new APIError("BAD_REQUEST", {message: "Username must contain 3–30 letters, numbers or underscores."});
                }

                if (typeof email !== "string" || !isValidEmail(normalizeEmail(email))) {
                    throw new APIError("BAD_REQUEST", {message: "Enter a valid email address."});
                }

                if (typeof password !== "string" || !isValidPassword(password)) {
                    throw new APIError("BAD_REQUEST", {message: "Password must contain 12–128 characters."});
                }

                return {
                    context: {
                        ...ctx,
                        body: {
                            name: username,
                            username,
                            displayUsername: username,
                            email: normalizeEmail(email),
                            password,
                        },
                    },
                };
            }),
        },

        databaseHooks: {
            session: {
                create: {
                    before: async (session) => {
                        const user = await prisma.user.findUnique({
                            where: {
                                id: session.userId,
                            },
                            select: {
                                banned: true,
                                emailVerified: true,
                            },
                        });

                        if (!user || user.banned) {
                            throw new APIError("FORBIDDEN", {message: "This account cannot sign in."});
                        }

                        if (!user.emailVerified) {
                            throw new APIError("FORBIDDEN", {message: "Email verification is required."});
                        }
                    },
                },
            },
        },
        plugins: [
            username({
                minUsernameLength: USERNAME_MIN_LENGTH,
                maxUsernameLength: USERNAME_MAX_LENGTH,
                usernameNormalization: normalizeUsername,
                usernameValidator: isValidUsername,
                displayUsernameValidator: isValidUsername,
            }),
        ],
        telemetry: {
            enabled: false,
        },
    });
}
