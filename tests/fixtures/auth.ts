import "dotenv/config";

import {test as base} from "@playwright/test";
import {randomUUID} from "node:crypto";
import {hashPassword} from "better-auth/crypto";
import pg from "pg";

import type {StaffRole} from "@/generated/prisma/enums";

const {Client} = pg;

export {expect} from "@playwright/test";

export interface TestAccount {
    id: string;
    username: string;
    email: string;
    password: string;

    setVerified: (verified: boolean) => Promise<void>;
    setBanned: (banned: boolean) => Promise<void>;
    expireSessions: () => Promise<void>;
    setPrivileges: (
        role: StaffRole,
        isVip?: boolean
    ) => Promise<void>;

    createDraftProject: () => Promise<string>;
}

export const test = base.extend<{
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
        const draftProjectId = `auth-project-${id}`;
        const draftProjectSlug = `auth-project-${suffix}`;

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

                expireSessions: async () => {
                    await db.query(
                        `UPDATE "sessions"
                         SET "expiresAt" = NOW() - INTERVAL '1 minute'
                         WHERE "userId" = $1`,
                        [id]
                    );
                },

                setPrivileges: async (role, isVip = false) => {
                    await db.query(
                        `UPDATE "users"
                         SET "role"      = $2,
                             "isVip"     = $3,
                             "updatedAt" = NOW()
                         WHERE "id" = $1`,
                        [id, role, isVip]
                    );
                },

                createDraftProject: async () => {
                    await db.query(
                        `INSERT INTO "projects"
                         ("id",
                          "ownerId",
                          "name",
                          "slug",
                          "summary",
                          "type",
                          "status",
                          "updatedAt")
                         VALUES ($1, $2, $3, $4, $5, 'PLUGIN', 'DRAFT', NOW()) ON CONFLICT ("id") DO NOTHING`,
                        [
                            draftProjectId,
                            id,
                            "Authorization Test Project",
                            draftProjectSlug,
                            "Temporary project used for ownership tests.",
                        ]
                    );

                    return draftProjectSlug;
                },
            });
        } finally {
            try {
                if (created) {
                    await db.query(
                        `DELETE
                         FROM "projects"
                         WHERE "id" = $1
                           AND "ownerId" = $2`,
                        [draftProjectId, id]
                    );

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
