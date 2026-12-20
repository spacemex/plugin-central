import "dotenv/config";

import {test} from "node:test";
import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import pg from "pg";

const {Client} = pg;

test("PostgreSQL enforces project and file constraints", async () => {
    const connectionString = process.env.DATABASE_URL;

    assert.ok(connectionString, "DATABASE_URL is required");

    const client = new Client({
        connectionString,
        connectionTimeoutMillis: 5000,
    });

    await client.connect();

    try {
        await client.query("BEGIN");

        const ownerId = randomUUID();
        const suffix = randomUUID();

        await client.query(
            `INSERT INTO "users"
                 ("id", "name", "email", "updatedAt")
             VALUES ($1, $2, $3, NOW())`,
            [
                ownerId,
                "Integration Test User",
                `schema-test-${suffix}@example.invalid`,
            ]
        );

        async function createProject(
            type: "PLUGIN" | "MOD",
            priceCents: number,
            summary = "Temporary integration test project"
        ) {
            const id = randomUUID();

            await client.query(
                `INSERT INTO "projects"
                 ("id",
                  "ownerId",
                  "name",
                  "slug",
                  "summary",
                  "type",
                  "priceCents",
                  "updatedAt")
                 VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())`,
                [
                    id,
                    ownerId,
                    "Integration Test Project",
                    `test-${id}`,
                    summary,
                    type,
                    priceCents,
                ]
            );

            return id;
        }

        async function expectViolation(
            operation: () => Promise<unknown>,
            code: string,
            constraint?: string
        ) {
            await client.query("SAVEPOINT constraint_test");

            try {
                await assert.rejects(
                    operation,
                    constraint
                        ? {code, constraint}
                        : {code}
                );
            } finally {
                await client.query(
                    "ROLLBACK TO SAVEPOINT constraint_test"
                );

                await client.query(
                    "RELEASE SAVEPOINT constraint_test"
                );
            }
        }

        // Valid projects
        await createProject("PLUGIN", 0);

        const premiumPluginId = await createProject("PLUGIN", 1499);

        await createProject("MOD", 0);

        // Reject paid mods
        await expectViolation(
            () => createProject("MOD", 1499),
            "23514",
            "projects_mods_must_be_free"
        );

        // Reject negative prices
        await expectViolation(
            () => createProject("PLUGIN", -100),
            "23514",
            "projects_price_nonnegative"
        );

        // Reject summaries exceeding 256 characters
        await expectViolation(
            () => createProject("PLUGIN", 0, "x".repeat(257)),
            "22001"
        );

        // A paid plugin cannot be converted into a mod
        await expectViolation(
            () => client.query(
                `UPDATE "projects"
                 SET "type" = 'MOD'
                 WHERE "id" = $1`,
                [premiumPluginId]
            ), "23514", "projects_mods_must_be_free");

        // Create a temporary project release
        const versionId = randomUUID();

        await client.query(
            `INSERT INTO "project_versions"
                 ("id", "projectId", "versionNumber", "updatedAt")
             VALUES ($1, $2, $3, NOW())`, [versionId, premiumPluginId, "1.0.0"]);

        // Reject ready files without scan/storage metadata
        await expectViolation(() => client.query(
            `INSERT INTO "version_files"
             ("id", "versionId", "fileName", "format", "sizeBytes", "sha256", "status", "updatedAt")
             VALUES ($1, $2, $3, 'JAR', 1024, $4, 'READY', NOW())`,
            [randomUUID(), versionId, "test.jar", "a".repeat(64),]
        ), "23514", "version_files_ready_requires_storage");

        console.log("[OK] All project constraint assertions passed.");
    } finally {
        try {
            await client.query("ROLLBACK");
        } finally {
            await client.end();
        }
    }
});
