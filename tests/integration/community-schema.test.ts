import "dotenv/config";

import {test} from "node:test";
import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import pg from "pg";

const {Client} = pg;

test("PostgreSQL enforces community constraints", async () => {
    const connectionString = process.env.DATABASE_URL;

    assert.ok(connectionString, "DATABASE_URL is required");

    const client = new Client({
        connectionString,
        connectionTimeoutMillis: 5000,
    });

    await client.connect();

    try {
        const result = await client.query(
            "SELECT current_database() AS name"
        );

        assert.ok(
            ["plugin_central", "plugin_central_test"].includes(
                result.rows[0]?.name
            ),
            "Integration tests require a development or test database"
        );

        await client.query("BEGIN");

        const ownerId = randomUUID();
        const userId = randomUUID();
        const projectId = randomUUID();

        // Create temporary users.
        for (const id of [ownerId, userId]) {
            await client.query(
                `INSERT INTO "users"
                     ("id", "name", "email", "updatedAt")
                 VALUES ($1, $2, $3, NOW())`,
                [
                    id,
                    "Community Test User",
                    `${id}@example.invalid`,
                ]
            );
        }

        // Create a temporary project.
        await client.query(
            `INSERT INTO "projects"
             ("id", "ownerId", "name",
              "slug", "summary", "type", "updatedAt")
             VALUES ($1, $2, $3, $4, $5, 'PLUGIN', NOW())`,
            [
                projectId,
                ownerId,
                "Community Test Project",
                `test-${projectId}`,
                "Temporary integration test project",
            ]
        );

        async function expectViolation(
            operation: () => Promise<unknown>,
            code: string,
            constraint?: string
        ) {
            await client.query("SAVEPOINT community_test");

            try {
                await assert.rejects(
                    operation,
                    constraint
                        ? {code, constraint}
                        : {code}
                );
            } finally {
                await client.query(
                    "ROLLBACK TO SAVEPOINT community_test"
                );

                await client.query(
                    "RELEASE SAVEPOINT community_test"
                );
            }
        }

        // Create 26 reusable tags.
        const tagIds: string[] = [];

        for (let i = 1; i <= 26; i++) {
            const tagId = randomUUID();

            await client.query(
                `INSERT INTO "tags"
                     ("id", "name", "slug", "updatedAt")
                 VALUES ($1, $2, $3, NOW())`,
                [tagId, `Tag ${i}`, `test-${tagId}`]
            );

            tagIds.push(tagId);
        }

        async function assignTag(tagId: string, slot: number) {
            return client.query(
                `INSERT INTO "project_tags"
                     ("projectId", "tagId", "slot")
                 VALUES ($1, $2, $3)`,
                [projectId, tagId, slot]
            );
        }

        // Reject duplicate tags and occupied slots.
        await assignTag(tagIds[0], 1);

        await expectViolation(
            () => assignTag(tagIds[0], 2),
            "23505"
        );

        await expectViolation(
            () => assignTag(tagIds[1], 1),
            "23505"
        );

        // Fill all 25 available tag slots.
        for (let i = 1; i < 25; i++) {
            await assignTag(tagIds[i], i + 1);
        }

        const tagCount = await client.query(
            `SELECT COUNT(*) ::int AS count
             FROM "project_tags"
             WHERE "projectId" = $1`,
            [projectId]
        );

        assert.equal(tagCount.rows[0].count, 25);

        // Reject a 26th tag and invalid slot numbers.
        for (const slot of [0, 26]) {
            await expectViolation(
                () => assignTag(tagIds[25], slot),
                "23514",
                "project_tags_slot_range"
            );
        }

        // A user may like the project only once.
        const likeQuery = `
            INSERT INTO "project_likes"
                ("projectId", "userId")
            VALUES ($1, $2)
        `;

        await client.query(likeQuery, [projectId, userId]);

        await expectViolation(
            () => client.query(likeQuery, [projectId, userId]),
            "23505"
        );

        // A user may favorite the project only once.
        const favoriteQuery = `
            INSERT INTO "project_favorites"
                ("projectId", "userId")
            VALUES ($1, $2)
        `;

        await client.query(favoriteQuery, [projectId, userId]);

        await expectViolation(
            () => client.query(
                favoriteQuery,
                [projectId, userId]
            ),
            "23505"
        );

        // Test comment validation.
        async function createComment(content: string) {
            return client.query(
                `INSERT INTO "comments"
                 ("id", "projectId", "authorId",
                  "content", "updatedAt")
                 VALUES ($1, $2, $3, $4, NOW())`,
                [randomUUID(), projectId, userId, content]
            );
        }

        await createComment("Valid test comment");

        await expectViolation(
            () => createComment("   \n\t"),
            "23514",
            "comments_content_not_empty"
        );

        await expectViolation(
            () => createComment("x".repeat(2001)),
            "22001"
        );

        // Create file metadata for testing download points.
        const versionId = randomUUID();
        const fileId = randomUUID();
        const downloadId = randomUUID();

        await client.query(
            `INSERT INTO "project_versions"
                 ("id", "projectId", "versionNumber", "updatedAt")
             VALUES ($1, $2, '1.0.0', NOW())`,
            [versionId, projectId]
        );

        await client.query(
            `INSERT INTO "version_files"
             ("id", "versionId", "fileName",
              "format", "sizeBytes", "sha256", "updatedAt")
             VALUES ($1, $2, 'test.jar', 'JAR', 1024, $3, NOW())`,
            [fileId, versionId, "a".repeat(64)]
        );

        await client.query(
            `INSERT INTO "download_events"
             ("id", "fileId", "downloaderId",
              "creatorId", "adsEnabledAtDownload")
             VALUES ($1, $2, $3, $4, TRUE)`,
            [downloadId, fileId, userId, ownerId]
        );

        const awardQuery = `
            INSERT INTO "download_point_awards"
                ("downloadId", "points")
            VALUES ($1, $2)
        `;

        // Reject zero or negative point awards.
        for (const points of [0, -1]) {
            await expectViolation(
                () => client.query(
                    awardQuery,
                    [downloadId, points]
                ),
                "23514",
                "download_point_awards_positive"
            );
        }

        // An individual download may be credited only once.
        await client.query(awardQuery, [downloadId, 1]);

        await expectViolation(
            () => client.query(awardQuery, [downloadId, 1]),
            "23505"
        );


        // Guest downloads can receive point awards.
        const guestDownloadId = randomUUID();

        await client.query(
            `INSERT INTO "download_events"
             ("id",
              "fileId",
              "downloaderId",
              "creatorId",
              "adsEnabledAtDownload")
             VALUES ($1, $2, NULL, $3, TRUE)`,
            [guestDownloadId, fileId, ownerId]
        );

        await client.query(
            awardQuery,
            [guestDownloadId, 1]
        );

        const guestAward = await client.query(
            `SELECT "points"
             FROM "download_point_awards"
             WHERE "downloadId" = $1`,
            [guestDownloadId]
        );

        assert.equal(guestAward.rows[0].points, 1);

        await expectViolation(
            () => client.query(
                awardQuery,
                [guestDownloadId, 1]
            ),
            "23505"
        );


        console.log(
            "[OK] All community constraint assertions passed."
        );
    } finally {
        try {
            await client.query("ROLLBACK");
        } finally {
            await client.end();
        }
    }
});
